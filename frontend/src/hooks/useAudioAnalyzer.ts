import { RefObject, useCallback, useRef, useState } from "react";
import { EMPTY_AUDIO_FEATURES, type AudioFeatures } from "../types/audio";
import { extractAudioFeatures } from "../utils/audioFeatures";
import { useAnimationFrame } from "./useAnimationFrame";

interface UseAudioAnalyzerResult {
  features: AudioFeatures;
  analyserReady: boolean;
  attachAnalyzer: () => Promise<void>;
  resetFeatures: () => void;
}

type WindowWithWebkitAudioContext = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

// 【Hook 职责】将 HTMLAudioElement 接入 Web Audio API，并持续输出归一化音频特征。
export function useAudioAnalyzer(
  audioRef: RefObject<HTMLAudioElement | null>,
): UseAudioAnalyzerResult {
  const [features, setFeatures] = useState<AudioFeatures>(EMPTY_AUDIO_FEATURES);
  const [analyserReady, setAnalyserReady] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const frequencyDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const timeDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const previousVolumeRef = useRef(0);

  // 【初始化流程】首次播放前创建 AudioContext、MediaElementSource 和 AnalyserNode。
  const attachAnalyzer = useCallback(async () => {
    const audioElement = audioRef.current;
    if (!audioElement) {
      throw new Error("音频元素尚未初始化");
    }

    if (!audioContextRef.current) {
      const AudioContextClass =
        window.AudioContext || (window as WindowWithWebkitAudioContext).webkitAudioContext;
      if (!AudioContextClass) {
        throw new Error("当前浏览器不支持 Web Audio API");
      }
      audioContextRef.current = new AudioContextClass();
    }

    const context = audioContextRef.current;

    if (!analyserRef.current) {
      const analyser = context.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.82;

      // 【浏览器限制】同一个 audio 元素只能创建一次 MediaElementAudioSourceNode。
      sourceRef.current = context.createMediaElementSource(audioElement);
      sourceRef.current.connect(analyser);
      analyser.connect(context.destination);

      analyserRef.current = analyser;
      frequencyDataRef.current = new Uint8Array(analyser.frequencyBinCount);
      timeDataRef.current = new Uint8Array(analyser.fftSize);
      setAnalyserReady(true);
    }

    if (context.state === "suspended") {
      await context.resume();
    }
  }, [audioRef]);

  const resetFeatures = useCallback(() => {
    previousVolumeRef.current = 0;
    setFeatures(EMPTY_AUDIO_FEATURES);
  }, []);

  // 【实时分析】每帧读取频谱与时域数据，转换为 volume / bass / mid / treble。
  useAnimationFrame(() => {
    const context = audioContextRef.current;
    const analyser = analyserRef.current;
    const frequencyData = frequencyDataRef.current;
    const timeData = timeDataRef.current;

    if (!context || !analyser || !frequencyData || !timeData) {
      return;
    }

    analyser.getByteFrequencyData(frequencyData);
    analyser.getByteTimeDomainData(timeData);

    const nextFeatures = extractAudioFeatures(
      frequencyData,
      timeData,
      context.sampleRate,
      analyser.fftSize,
      previousVolumeRef.current,
    );
    previousVolumeRef.current = nextFeatures.volume;
    setFeatures(nextFeatures);
  }, analyserReady);

  return {
    features,
    analyserReady,
    attachAnalyzer,
    resetFeatures,
  };
}
