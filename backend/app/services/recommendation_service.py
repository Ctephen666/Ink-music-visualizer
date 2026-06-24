from __future__ import annotations

from typing import Any

from ..schemas import SceneRecommendationRequest, SceneRecommendationResponse


def recommend_scene(request: SceneRecommendationRequest) -> SceneRecommendationResponse:
    summary = _summary_dict(request.audio_summary)
    mood = str(summary.get("estimatedMood", "calm"))
    bass = float(summary.get("avgBass", summary.get("avg_bass", 0.32)) or 0.32)
    treble = float(summary.get("avgTreble", summary.get("avg_treble", 0.48)) or 0.48)
    volume = float(summary.get("avgVolume", summary.get("avg_volume", 0.38)) or 0.38)
    prompt = request.user_prompt.lower()

    if "jiangnan" in prompt or "rain" in prompt or mood == "jiangnan":
        theme, scene = "jiangnan_rain", "jiangnan_rain_boat"
    elif "pomo" in prompt or "ink" in prompt and bass > 0.48 or (bass > 0.56 and volume > 0.48):
        theme, scene = "pomo_shanhe", "pomo_mountain_valley"
    elif "cloud" in prompt or "xianxia" in prompt or treble > 0.55 or mood in {"misty", "airy"}:
        theme, scene = "xianxia_cloud", "xianxia_cloud_peak"
    else:
        theme, scene = request.current_theme or "shan_shui_zen", "zen_mountain_lake"

    scene_names = {
        "zen_mountain_lake": "Zen Mountain Lake",
        "xianxia_cloud_peak": "Cloud Peak",
        "jiangnan_rain_boat": "Jiangnan Rain Boat",
        "pomo_mountain_valley": "Heavy Ink Valley",
    }
    motif_map = {
        "zen_mountain_lake": ["farMountain", "cloudMist", "boat", "fishShadow", "localRipple"],
        "xianxia_cloud_peak": ["farMountain", "mainMountain", "cloudMist", "waterfall", "birdGroup", "localRipple"],
        "jiangnan_rain_boat": ["rain", "cloudMist", "boat", "reed", "bridgeDetail", "localRipple"],
        "pomo_mountain_valley": ["mainMountain", "inkSplash", "cloudMist", "waterfall", "pineTree"],
    }
    tags = {
        "zen_mountain_lake": ["calm", "blank", "zen", "mist"],
        "xianxia_cloud_peak": ["airy", "bright", "flowing", "cloud"],
        "jiangnan_rain_boat": ["lyrical", "rain", "soft", "water"],
        "pomo_mountain_valley": ["grand", "dense", "ink", "mountain"],
    }

    return SceneRecommendationResponse(
        recommendedTheme=theme,
        recommendedSceneType=scene,
        sceneName=scene_names.get(scene, scene),
        moodTags=tags.get(scene, ["calm"]),
        recommendedMotifs=motif_map.get(scene, motif_map["zen_mountain_lake"]),
        reason=f"Rule fallback selected {scene} from mood={mood}, bass={bass:.2f}, treble={treble:.2f}, volume={volume:.2f}.",
    )


def _summary_dict(value: Any) -> dict[str, Any]:
    if value is None:
        return {}
    if hasattr(value, "model_dump"):
        return value.model_dump(by_alias=True)
    if isinstance(value, dict):
        return value
    return {}
