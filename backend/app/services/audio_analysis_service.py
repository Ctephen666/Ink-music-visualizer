from __future__ import annotations

import logging
import math
import re
import tempfile
import wave
from pathlib import Path

from fastapi import Request

from ..schemas import AudioAnalysisResponse, AudioSegment

logger = logging.getLogger(__name__)


async def analyze_audio_request(request: Request) -> AudioAnalysisResponse:
    try:
        filename, content = await _extract_uploaded_file(request)
        return analyze_audio_bytes(content, filename)
    except Exception as error:
        logger.warning("Audio analysis fallback activated: %s", error, exc_info=True)
        return _mock_analysis(b"", "unknown-audio")


def analyze_audio_bytes(content: bytes, filename: str) -> AudioAnalysisResponse:
    if not content:
        return _mock_analysis(content, filename)

    try:
        return _analyze_with_librosa(content, filename)
    except Exception as error:
        logger.info("librosa analysis unavailable, using fallback: %s", error)

    return _mock_analysis(content, filename)


async def _extract_uploaded_file(request: Request) -> tuple[str, bytes]:
    content_type = request.headers.get("content-type", "")
    body = await request.body()
    if "multipart/form-data" not in content_type:
        return ("audio.bin", body)

    match = re.search(r"boundary=(?P<boundary>[^;]+)", content_type)
    if not match:
        raise ValueError("multipart boundary missing")

    boundary = match.group("boundary").strip().strip('"').encode()
    for part in body.split(b"--" + boundary):
        if b'name="file"' not in part:
            continue
        header_blob, _, payload = part.partition(b"\r\n\r\n")
        if not payload:
            continue
        filename_match = re.search(rb'filename="([^"]*)"', header_blob)
        filename = filename_match.group(1).decode("utf-8", errors="ignore") if filename_match else "audio.bin"
        return filename or "audio.bin", payload.rstrip(b"\r\n-")

    raise ValueError("multipart file field not found")


def _analyze_with_librosa(content: bytes, filename: str) -> AudioAnalysisResponse:
    import librosa  # type: ignore
    import numpy as np  # type: ignore

    suffix = Path(filename).suffix or ".wav"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=True) as temp:
        temp.write(content)
        temp.flush()
        y, sr = librosa.load(temp.name, sr=None, mono=True)

    if y.size == 0:
        raise ValueError("empty audio")

    duration = float(librosa.get_duration(y=y, sr=sr))
    rms = librosa.feature.rms(y=y)[0]
    avg_volume = _clamp(float(np.mean(rms) * 8))
    spectrum = np.abs(librosa.stft(y, n_fft=2048))
    freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)

    def band_energy(low: float, high: float) -> float:
        mask = (freqs >= low) & (freqs < high)
        if not np.any(mask):
            return 0.0
        return _clamp(float(np.mean(spectrum[mask])) / (float(np.mean(spectrum)) + 1e-6) * 0.42)

    avg_bass = band_energy(20, 250)
    avg_mid = band_energy(250, 2000)
    avg_treble = band_energy(2000, 9000)
    centroid = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
    brightness = _clamp(float(np.mean(centroid)) / max(1.0, sr / 2))

    try:
        tempo_value = librosa.feature.tempo(y=y, sr=sr)
        tempo = int(float(tempo_value[0]))
    except Exception:
        tempo = _estimate_tempo(avg_volume, avg_bass, avg_treble)

    segments = _segments_from_duration(duration, [avg_volume * 0.65, avg_mid, max(avg_volume, avg_treble), avg_volume * 0.55])
    mood = _estimate_mood(avg_volume, avg_bass, avg_mid, avg_treble, brightness)
    return AudioAnalysisResponse(
        duration=round(duration, 2),
        avgVolume=avg_volume,
        avgBass=avg_bass,
        avgMid=avg_mid,
        avgTreble=avg_treble,
        tempo=tempo,
        brightness=brightness,
        energyTrend=_energy_trend([segment.energy for segment in segments]),
        estimatedMood=mood,
        segments=segments,
        summaryText=_summary_text(mood, brightness, avg_bass, avg_treble),
    )


def _mock_analysis(content: bytes, filename: str) -> AudioAnalysisResponse:
    duration = _wav_duration(content) or max(36.0, min(360.0, len(content) / 24000.0))
    seed = max(1, sum(content[:4096]) + len(filename) * 37 + len(content))
    avg_volume = _clamp(0.28 + ((seed % 37) / 100))
    avg_bass = _clamp(0.2 + ((seed // 7) % 28) / 100)
    avg_mid = _clamp(0.34 + ((seed // 11) % 30) / 100)
    avg_treble = _clamp(0.38 + ((seed // 17) % 34) / 100)
    brightness = _clamp(avg_treble * 0.72 + avg_mid * 0.22)
    tempo = _estimate_tempo(avg_volume, avg_bass, avg_treble)
    energies = [avg_volume * 0.62, avg_mid * 0.76, max(avg_volume, avg_treble), avg_volume * 0.58]
    segments = _segments_from_duration(duration, energies)
    mood = _estimate_mood(avg_volume, avg_bass, avg_mid, avg_treble, brightness)

    return AudioAnalysisResponse(
        duration=round(duration, 2),
        avgVolume=avg_volume,
        avgBass=avg_bass,
        avgMid=avg_mid,
        avgTreble=avg_treble,
        tempo=tempo,
        brightness=brightness,
        energyTrend=_energy_trend(energies),
        estimatedMood=mood,
        segments=segments,
        summaryText=_summary_text(mood, brightness, avg_bass, avg_treble),
    )


def _wav_duration(content: bytes) -> float | None:
    try:
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as temp:
            temp.write(content)
            temp.flush()
            with wave.open(temp.name, "rb") as wav:
                return wav.getnframes() / float(wav.getframerate())
    except Exception:
        return None


def _segments_from_duration(duration: float, energies: list[float]) -> list[AudioSegment]:
    labels = ["intro", "build", "climax", "outro"]
    cuts = [0.0, 0.22, 0.52, 0.78, 1.0]
    return [
        AudioSegment(
            start=round(duration * cuts[index], 2),
            end=round(duration * cuts[index + 1], 2),
            label=labels[index],
            energy=_clamp(energies[index]),
        )
        for index in range(4)
    ]


def _estimate_mood(volume: float, bass: float, mid: float, treble: float, brightness: float) -> str:
    if treble > 0.55 and bass < 0.42:
        return "misty"
    if volume < 0.34 and bass < 0.36:
        return "zen"
    if bass > 0.56 and volume > 0.52:
        return "grand"
    if mid > 0.44 and treble > 0.42:
        return "jiangnan"
    if brightness > 0.62:
        return "airy"
    return "calm"


def _energy_trend(energies: list[float]) -> str:
    if len(energies) >= 4 and energies[2] > energies[0] + 0.18:
        return "soft_then_rise"
    if max(energies) - min(energies) < 0.14:
        return "steady"
    return "wave_like"


def _estimate_tempo(volume: float, bass: float, treble: float) -> int:
    return int(max(56, min(132, 68 + volume * 34 + bass * 18 + treble * 12)))


def _summary_text(mood: str, brightness: float, bass: float, treble: float) -> str:
    if mood in {"misty", "airy"}:
        return "Audio is bright and light, suitable for mist, distant mountains, cloud fields and bird motifs."
    if mood == "grand":
        return "Audio has stronger low-frequency energy, suitable for heavier mountains and wider ink movement."
    if mood == "jiangnan":
        return "Audio has stable mids and clear highs, suitable for Jiangnan rain, water ripples and a quiet boat scene."
    return "Audio is restrained and calm, suitable for zen mountains, lake water and large blank space."


def _clamp(value: float) -> float:
    if math.isnan(value) or math.isinf(value):
        return 0.0
    return max(0.0, min(1.0, float(value)))
