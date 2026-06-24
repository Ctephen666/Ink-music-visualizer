from __future__ import annotations

from ..data.scene_templates import get_scene_template
from ..schemas import SceneBlueprint, SceneBlueprintRequest, SceneBlueprintResponse


def generate_scene_blueprint(request: SceneBlueprintRequest) -> SceneBlueprintResponse:
    scene_type = request.recommended_scene_type or _scene_from_theme(request.current_theme)
    template = get_scene_template(scene_type)
    blueprint = SceneBlueprint(**template)
    return SceneBlueprintResponse(
        sceneBlueprint=blueprint,
        explanation=f"Generated a normalized scene blueprint from template {blueprint.scene_type}; all anchors stay in 0-1 scene coordinates.",
    )


def _scene_from_theme(theme: str) -> str:
    if theme == "jiangnan_rain":
        return "jiangnan_rain_boat"
    if theme == "xianxia_cloud":
        return "xianxia_cloud_peak"
    if theme == "pomo_shanhe":
        return "pomo_mountain_valley"
    return "zen_mountain_lake"
