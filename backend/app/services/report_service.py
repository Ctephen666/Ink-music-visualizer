from __future__ import annotations

from typing import Any

from ..schemas import ReportRequest, ReportResponse


def generate_report(request: ReportRequest) -> ReportResponse:
    audio = _dump(request.audio_summary)
    scene = _dump(request.scene_blueprint)
    visual = _dump(request.visual_config)
    motifs = request.motif_plan or []

    mood = audio.get("estimatedMood", "calm")
    scene_type = scene.get("sceneType", scene.get("scene_type", "zen_mountain_lake"))
    theme = visual.get("theme", "shan_shui_zen")

    return ReportResponse(
        title="Ink Music Visualizer Report",
        summary=f"This project converts a {mood} music profile into a {scene_type} ink landscape with Agent-guided visual parameters.",
        audioAnalysisText=(
            f"Audio duration is about {audio.get('duration', 'unknown')} seconds. "
            f"Average volume={audio.get('avgVolume', audio.get('avg_volume', 0))}, "
            f"bass={audio.get('avgBass', audio.get('avg_bass', 0))}, "
            f"mid={audio.get('avgMid', audio.get('avg_mid', 0))}, "
            f"treble={audio.get('avgTreble', audio.get('avg_treble', 0))}."
        ),
        sceneDesignText=f"The generated scene blueprint uses {scene_type}, normalized anchors, mountain-water-cloud zones and motif constraints.",
        mappingText=f"VisualConfig theme={theme}, fog={visual.get('fogDensity', visual.get('fog_density', 0))}, ink={visual.get('inkDensity', visual.get('ink_density', 0))}.",
        agentRoleText="The Agent acts as a visual director: it interprets natural language and converts audio features into controlled VisualConfig changes.",
        innovationText=f"The workflow combines audio analysis, rule fallback, scene blueprinting and motif matching. Enabled motif count: {len(motifs)}.",
    )


def _dump(value: Any) -> dict[str, Any]:
    if value is None:
        return {}
    if hasattr(value, "model_dump"):
        return value.model_dump(by_alias=True)
    if isinstance(value, dict):
        return value
    return {}
