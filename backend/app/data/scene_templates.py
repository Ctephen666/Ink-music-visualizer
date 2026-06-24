from __future__ import annotations

from copy import deepcopy
from typing import Any


SCENE_NAMES = {
    "zen_mountain_lake": "Zen Mountain Lake",
    "xianxia_cloud_peak": "Cloud Peak",
    "jiangnan_rain_boat": "Jiangnan Rain Boat",
    "pomo_mountain_valley": "Heavy Ink Valley",
    "mountain_waterfall_river": "Mountain Waterfall River",
}


def get_scene_template(scene_type: str) -> dict[str, Any]:
    templates = {
        "xianxia_cloud_peak": _xianxia_cloud_peak(),
        "jiangnan_rain_boat": _jiangnan_rain_boat(),
        "pomo_mountain_valley": _pomo_mountain_valley(),
        "mountain_waterfall_river": _mountain_waterfall_river(),
        "zen_mountain_lake": _zen_mountain_lake(),
    }
    return deepcopy(templates.get(scene_type, templates["zen_mountain_lake"]))


def _base(scene_type: str, scene_name: str, horizon: float, layout: str) -> dict[str, Any]:
    return {
        "sceneType": scene_type,
        "sceneName": scene_name,
        "composition": {
            "horizonY": horizon,
            "mountainLayout": layout,
            "riverDirection": "lake",
            "blankArea": {"x": 0.58, "y": 0.08, "width": 0.34, "height": 0.3},
        },
        "anchors": {
            "mountainZones": [{"x": 0.08, "y": 0.25, "width": 0.78, "height": 0.36}],
            "forestZones": [{"x": 0.12, "y": 0.56, "width": 0.22, "height": 0.16}],
            "waterfall": None,
            "riverPath": [{"x": 0.24, "y": 0.7}, {"x": 0.5, "y": 0.72}, {"x": 0.76, "y": 0.7}],
            "waterZones": [{"x": 0.12, "y": 0.62, "width": 0.76, "height": 0.28}],
            "shoreZones": [{"x": 0.06, "y": 0.78, "width": 0.34, "height": 0.16}],
            "cloudZones": [{"x": 0.08, "y": 0.28, "width": 0.76, "height": 0.18}],
            "boatRoutes": [[{"x": 0.28, "y": 0.74}, {"x": 0.48, "y": 0.73}, {"x": 0.66, "y": 0.72}]],
            "birdRoutes": [[{"x": 0.18, "y": 0.25}, {"x": 0.48, "y": 0.2}, {"x": 0.82, "y": 0.28}]],
        },
        "requiredMotifs": ["farMountain", "cloudMist", "water", "boat"],
        "allowedMotifs": ["farMountain", "mainMountain", "cloudMist", "river", "boat", "birdGroup", "fishShadow", "localRipple"],
        "mood": {"stillness": 0.66, "grandeur": 0.36, "mistiness": 0.72, "brightness": 0.48},
    }


def _zen_mountain_lake() -> dict[str, Any]:
    return _base("zen_mountain_lake", "Zen Mountain Lake", 0.54, "layered")


def _xianxia_cloud_peak() -> dict[str, Any]:
    data = _base("xianxia_cloud_peak", "Cloud Peak", 0.5, "cloudPeak")
    data["anchors"]["waterfall"] = {
        "id": "thinWaterfall",
        "source": {"x": 0.54, "y": 0.34},
        "mouth": {"x": 0.54, "y": 0.52},
        "parentMountainId": "cloudPeak",
    }
    data["requiredMotifs"] = ["farMountain", "mainMountain", "cloudMist", "waterfall", "birdGroup"]
    data["mood"] = {"stillness": 0.54, "grandeur": 0.46, "mistiness": 0.82, "brightness": 0.68}
    return data


def _jiangnan_rain_boat() -> dict[str, Any]:
    data = _base("jiangnan_rain_boat", "Jiangnan Rain Boat", 0.56, "lowJiangnan")
    data["requiredMotifs"] = ["rain", "cloudMist", "boat", "reed", "bridgeDetail"]
    data["allowedMotifs"] = ["rain", "reed", "boat", "fishShadow", "localRipple", "treeShadow", "cloudMist", "bridgeDetail"]
    data["mood"] = {"stillness": 0.6, "grandeur": 0.22, "mistiness": 0.76, "brightness": 0.44}
    return data


def _pomo_mountain_valley() -> dict[str, Any]:
    data = _base("pomo_mountain_valley", "Heavy Ink Valley", 0.52, "valley")
    data["composition"]["riverDirection"] = "backToFront"
    data["requiredMotifs"] = ["mainMountain", "inkSplash", "cloudMist", "waterfall"]
    data["allowedMotifs"] = ["inkSplash", "birdGroup", "sharpMountainAccent", "heavyCloud", "waterfall", "strongBrushStroke", "localRipple", "pineTree"]
    data["mood"] = {"stillness": 0.28, "grandeur": 0.78, "mistiness": 0.5, "brightness": 0.34}
    return data


def _mountain_waterfall_river() -> dict[str, Any]:
    data = _base("mountain_waterfall_river", "Mountain Waterfall River", 0.48, "centralPeak")
    data["composition"]["riverDirection"] = "backToFront"
    data["anchors"]["waterfall"] = {
        "id": "mainWaterfall",
        "source": {"x": 0.61, "y": 0.36},
        "mouth": {"x": 0.58, "y": 0.52},
        "parentMountainId": "mainPeak",
    }
    data["requiredMotifs"] = ["mainMountain", "waterfall", "river", "cloudMist", "pineTree"]
    data["mood"] = {"stillness": 0.42, "grandeur": 0.66, "mistiness": 0.58, "brightness": 0.5}
    return data
