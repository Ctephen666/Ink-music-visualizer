import type { SceneBlueprint, SceneType } from "./SceneBlueprint";

export function getSceneTemplate(sceneType: SceneType): SceneBlueprint {
  if (sceneType === "jiangnan_rain_boat") return jiangnanRainBoat();
  if (sceneType === "zen_mountain_lake") return zenMountainLake();
  if (sceneType === "xianxia_cloud_peak") return xianxiaCloudPeak();
  if (sceneType === "pomo_mountain_valley") return pomoMountainValley();
  return mountainWaterfallRiver();
}

export function selectSceneType(theme: string, summary: { bass: number; mid: number; treble: number; volume: number; stillness: number }): SceneType {
  if (theme === "jiangnan_rain") return "jiangnan_rain_boat";
  if (theme === "xianxia_cloud") return "xianxia_cloud_peak";
  if (theme === "pomo_shanhe") return "pomo_mountain_valley";
  if (summary.volume < 0.28 && summary.stillness > 0.58) return "zen_mountain_lake";
  if (summary.bass > 0.48 && summary.mid > 0.34) return "mountain_waterfall_river";
  return "zen_mountain_lake";
}

function mountainWaterfallRiver(): SceneBlueprint {
  return {
    sceneType: "mountain_waterfall_river",
    mood: "高山飞瀑，河流入前景",
    composition: {
      horizonY: 0.48,
      riverDirection: "backToFront",
      mountainLayout: "centralPeak",
      blankArea: { x: 0.7, y: 0.08, width: 0.26, height: 0.24 },
    },
    anchors: {
      mountains: [
        { id: "mainPeak", layer: "accentMountain", peak: { x: 0.52, y: 0.18 }, base: { x: 0.5, y: 0.72 }, width: 0.34, strength: 0.9 },
        { id: "leftRidge", layer: "midMountain", peak: { x: 0.22, y: 0.32 }, base: { x: 0.24, y: 0.75 }, width: 0.26, strength: 0.62 },
        { id: "rightRidge", layer: "midMountain", peak: { x: 0.78, y: 0.34 }, base: { x: 0.74, y: 0.74 }, width: 0.28, strength: 0.65 },
      ],
      riverPath: [
        { x: 0.61, y: 0.43 },
        { x: 0.56, y: 0.55 },
        { x: 0.48, y: 0.69 },
        { x: 0.39, y: 0.83 },
        { x: 0.31, y: 0.94 },
      ],
      waterfall: {
        id: "mainWaterfall",
        source: { x: 0.61, y: 0.36 },
        mouth: { x: 0.6, y: 0.48 },
        parentMountainId: "mainPeak",
      },
      forestZones: [
        { x: 0.12, y: 0.58, width: 0.24, height: 0.18 },
        { x: 0.62, y: 0.54, width: 0.22, height: 0.16 },
      ],
      cloudZones: [
        { x: 0.12, y: 0.26, width: 0.72, height: 0.22 },
        { x: 0.24, y: 0.42, width: 0.62, height: 0.16 },
      ],
      boatRoutes: [[{ x: 0.48, y: 0.7 }, { x: 0.4, y: 0.82 }, { x: 0.32, y: 0.91 }]],
      birdRoutes: [[{ x: -0.05, y: 0.24 }, { x: 0.48, y: 0.18 }, { x: 1.06, y: 0.3 }]],
      waterZones: [{ x: 0.28, y: 0.62, width: 0.34, height: 0.34 }],
      shoreZones: [
        { x: 0.08, y: 0.76, width: 0.26, height: 0.2 },
        { x: 0.58, y: 0.74, width: 0.25, height: 0.16 },
      ],
    },
    allowedMotifs: ["waterfall", "cloudMist", "pineTree", "distantForest", "birdGroup", "boat", "fishShadow", "localRipple", "moonGlow"],
  };
}

function jiangnanRainBoat(): SceneBlueprint {
  return {
    sceneType: "jiangnan_rain_boat",
    mood: "江南烟雨，水面宽阔，小舟入画",
    composition: {
      horizonY: 0.56,
      riverDirection: "leftToRight",
      mountainLayout: "lowJiangnan",
      blankArea: { x: 0.56, y: 0.1, width: 0.36, height: 0.22 },
    },
    anchors: {
      mountains: [
        { id: "farLowMountain", layer: "farMountain", peak: { x: 0.36, y: 0.36 }, base: { x: 0.38, y: 0.58 }, width: 0.5, strength: 0.36 },
      ],
      riverPath: [
        { x: 0.04, y: 0.64 },
        { x: 0.26, y: 0.67 },
        { x: 0.52, y: 0.7 },
        { x: 0.76, y: 0.68 },
        { x: 0.98, y: 0.72 },
      ],
      forestZones: [{ x: 0.02, y: 0.5, width: 0.22, height: 0.22 }],
      cloudZones: [
        { x: 0.0, y: 0.26, width: 1, height: 0.24 },
        { x: 0.0, y: 0.42, width: 0.85, height: 0.12 },
      ],
      boatRoutes: [[{ x: 0.16, y: 0.69 }, { x: 0.44, y: 0.7 }, { x: 0.76, y: 0.69 }]],
      birdRoutes: [[{ x: 0.12, y: 0.28 }, { x: 0.52, y: 0.24 }, { x: 0.92, y: 0.3 }]],
      waterZones: [{ x: 0, y: 0.58, width: 1, height: 0.28 }],
      shoreZones: [
        { x: 0, y: 0.78, width: 0.28, height: 0.18 },
        { x: 0.72, y: 0.76, width: 0.28, height: 0.18 },
      ],
    },
    allowedMotifs: ["rain", "reed", "boat", "fishShadow", "localRipple", "treeShadow", "cloudMist", "bridgeDetail", "distantForest"],
  };
}

function zenMountainLake(): SceneBlueprint {
  return {
    sceneType: "zen_mountain_lake",
    mood: "大留白，远山冷雾，孤舟湖面",
    composition: {
      horizonY: 0.54,
      riverDirection: "lake",
      mountainLayout: "layered",
      blankArea: { x: 0.54, y: 0.08, width: 0.38, height: 0.34 },
    },
    anchors: {
      mountains: [
        { id: "farZenMountain", layer: "farMountain", peak: { x: 0.34, y: 0.34 }, base: { x: 0.36, y: 0.58 }, width: 0.42, strength: 0.34 },
        { id: "rightEmptyPeak", layer: "midMountain", peak: { x: 0.72, y: 0.38 }, base: { x: 0.7, y: 0.62 }, width: 0.26, strength: 0.26 },
      ],
      riverPath: [{ x: 0.24, y: 0.7 }, { x: 0.48, y: 0.72 }, { x: 0.72, y: 0.7 }],
      forestZones: [{ x: 0.12, y: 0.54, width: 0.2, height: 0.16 }],
      cloudZones: [
        { x: 0.08, y: 0.3, width: 0.72, height: 0.2 },
        { x: 0.1, y: 0.48, width: 0.8, height: 0.14 },
      ],
      boatRoutes: [[{ x: 0.28, y: 0.74 }, { x: 0.46, y: 0.73 }, { x: 0.62, y: 0.72 }]],
      birdRoutes: [[{ x: 0.2, y: 0.25 }, { x: 0.48, y: 0.22 }, { x: 0.82, y: 0.28 }]],
      waterZones: [{ x: 0.12, y: 0.62, width: 0.76, height: 0.28 }],
      shoreZones: [{ x: 0.05, y: 0.78, width: 0.34, height: 0.16 }],
    },
    allowedMotifs: ["cloudMist", "distantForest", "pineTree", "birdGroup", "boat", "fishShadow", "localRipple", "moonGlow"],
  };
}

function xianxiaCloudPeak(): SceneBlueprint {
  return {
    sceneType: "xianxia_cloud_peak",
    mood: "高峰云海，细瀑流云",
    composition: {
      horizonY: 0.5,
      riverDirection: "backToFront",
      mountainLayout: "cloudPeak",
      blankArea: { x: 0.62, y: 0.06, width: 0.3, height: 0.22 },
    },
    anchors: {
      mountains: [
        { id: "cloudPeak", layer: "accentMountain", peak: { x: 0.5, y: 0.14 }, base: { x: 0.48, y: 0.72 }, width: 0.3, strength: 0.72 },
        { id: "sidePeak", layer: "midMountain", peak: { x: 0.72, y: 0.28 }, base: { x: 0.7, y: 0.68 }, width: 0.24, strength: 0.46 },
      ],
      riverPath: [{ x: 0.54, y: 0.48 }, { x: 0.5, y: 0.64 }, { x: 0.48, y: 0.86 }],
      waterfall: { id: "thinWaterfall", source: { x: 0.54, y: 0.34 }, mouth: { x: 0.54, y: 0.5 }, parentMountainId: "cloudPeak" },
      forestZones: [{ x: 0.18, y: 0.58, width: 0.24, height: 0.16 }],
      cloudZones: [
        { x: 0.05, y: 0.24, width: 0.9, height: 0.22 },
        { x: 0.16, y: 0.44, width: 0.78, height: 0.18 },
      ],
      boatRoutes: [[{ x: 0.42, y: 0.72 }, { x: 0.48, y: 0.82 }, { x: 0.54, y: 0.9 }]],
      birdRoutes: [[{ x: -0.05, y: 0.22 }, { x: 0.46, y: 0.16 }, { x: 1.05, y: 0.26 }]],
      waterZones: [{ x: 0.34, y: 0.58, width: 0.28, height: 0.36 }],
      shoreZones: [{ x: 0.12, y: 0.78, width: 0.24, height: 0.16 }],
    },
    allowedMotifs: ["cloudMist", "birdGroup", "flower", "waterfall", "distantForest", "moonGlow", "brushStroke", "localRipple"],
  };
}

function pomoMountainValley(): SceneBlueprint {
  return {
    sceneType: "pomo_mountain_valley",
    mood: "重山峡谷，云雾群鸟，重墨山势",
    composition: {
      horizonY: 0.52,
      riverDirection: "backToFront",
      mountainLayout: "valley",
      blankArea: { x: 0.7, y: 0.08, width: 0.2, height: 0.18 },
    },
    anchors: {
      mountains: [
        { id: "leftHeavyMountain", layer: "nearMountain", peak: { x: 0.26, y: 0.22 }, base: { x: 0.28, y: 0.8 }, width: 0.32, strength: 0.9 },
        { id: "rightHeavyMountain", layer: "accentMountain", peak: { x: 0.7, y: 0.2 }, base: { x: 0.7, y: 0.8 }, width: 0.34, strength: 0.9 },
      ],
      riverPath: [{ x: 0.5, y: 0.46 }, { x: 0.48, y: 0.64 }, { x: 0.44, y: 0.9 }],
      waterfall: { id: "valleyWaterfall", source: { x: 0.54, y: 0.34 }, mouth: { x: 0.5, y: 0.5 }, parentMountainId: "rightHeavyMountain" },
      forestZones: [
        { x: 0.06, y: 0.54, width: 0.22, height: 0.22 },
        { x: 0.72, y: 0.52, width: 0.2, height: 0.22 },
      ],
      cloudZones: [{ x: 0.08, y: 0.32, width: 0.86, height: 0.2 }],
      boatRoutes: [[{ x: 0.46, y: 0.74 }, { x: 0.44, y: 0.88 }]],
      birdRoutes: [[{ x: -0.06, y: 0.3 }, { x: 0.5, y: 0.2 }, { x: 1.08, y: 0.32 }]],
      waterZones: [{ x: 0.36, y: 0.6, width: 0.24, height: 0.34 }],
      shoreZones: [{ x: 0.02, y: 0.78, width: 0.22, height: 0.16 }],
    },
    allowedMotifs: ["inkSplash", "birdGroup", "sharpMountainAccent", "heavyCloud", "waterfall", "strongBrushStroke", "localRipple", "pineTree"],
  };
}
