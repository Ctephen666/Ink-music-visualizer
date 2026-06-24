from __future__ import annotations

from typing import Any

from ..data.motif_registry import MOTIF_REGISTRY
from ..schemas import DisabledMotif, MotifMatchRequest, MotifMatchResponse, MotifPlan


def match_motifs(request: MotifMatchRequest) -> MotifMatchResponse:
    blueprint = _blueprint_dict(request.scene_blueprint)
    anchors = blueprint.get("anchors", {})
    required = set(blueprint.get("requiredMotifs", blueprint.get("required_motifs", [])))
    allowed = set(blueprint.get("allowedMotifs", blueprint.get("allowed_motifs", [])))
    if not allowed:
        allowed = {definition.type for definition in MOTIF_REGISTRY}

    plans: list[MotifPlan] = []
    disabled: list[DisabledMotif] = []

    for definition in MOTIF_REGISTRY:
        available = _matched_anchors(anchors, definition.required_anchors)
        explicitly_allowed = definition.type in allowed or definition.type in required
        enabled = explicitly_allowed and len(available) == len(definition.required_anchors)

        if enabled:
            plans.append(
                MotifPlan(
                    type=definition.type,
                    displayName=definition.display_name,
                    enabled=True,
                    layer=definition.layer,
                    requiredAnchors=definition.required_anchors,
                    matchedAnchors=available,
                    triggerFeatures=definition.trigger_features,
                    reason=f"Enabled because anchors {', '.join(available)} are present.",
                )
            )
        else:
            missing = [anchor for anchor in definition.required_anchors if anchor not in available]
            disabled.append(
                DisabledMotif(
                    type=definition.type,
                    reason="Not allowed by current scene." if not explicitly_allowed else f"Missing anchors: {', '.join(missing)}",
                )
            )

    return MotifMatchResponse(motifPlan=plans, disabledMotifs=disabled)


def _blueprint_dict(value: Any) -> dict[str, Any]:
    if hasattr(value, "model_dump"):
        return value.model_dump(by_alias=True)
    if isinstance(value, dict):
        return value
    return {}


def _matched_anchors(anchors: dict[str, Any], required: list[str]) -> list[str]:
    matched: list[str] = []
    for name in required:
        value = anchors.get(name)
        if value is None:
            continue
        if isinstance(value, list) and len(value) == 0:
            continue
        if isinstance(value, dict) and len(value) == 0:
            continue
        matched.append(name)
    return matched
