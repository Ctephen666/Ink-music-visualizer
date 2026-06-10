import type { SceneBlueprint, SceneTemplateId } from "./types";

export function createSceneBlueprint(templateId: SceneTemplateId): SceneBlueprint {
  if (templateId === "mistyJiangnan") return mistyJiangnan();
  if (templateId === "moonlitEmptyMountain") return moonlitEmptyMountain();
  return highMountainWaterfall();
}

function highMountainWaterfall(): SceneBlueprint {
  return {
    id: "scene_high_mountain_waterfall",
    templateId: "highMountainWaterfall",
    mood: "majestic, flowing, ethereal",
    timeOfDay: "dusk",
    weather: "misty",
    anchors: {
      mainPeak: { id: "mainPeak", type: "point", point: { x: 0.52, y: 0.2 } },
      cliffEdge: { id: "cliffEdge", type: "point", point: { x: 0.6, y: 0.35 } },
      waterSource: { id: "waterSource", type: "point", point: { x: 0.61, y: 0.39 } },
      riverPath: {
        id: "riverPath",
        type: "path",
        path: [
          { x: 0.61, y: 0.43 },
          { x: 0.56, y: 0.55 },
          { x: 0.5, y: 0.68 },
          { x: 0.42, y: 0.82 },
          { x: 0.35, y: 0.94 },
        ],
      },
    },
    zones: {
      skyBand: { id: "skyBand", type: "band", xMin: 0, xMax: 1, yMin: 0.04, yMax: 0.28 },
      mistBand: { id: "mistBand", type: "band", xMin: 0.08, xMax: 0.95, yMin: 0.24, yMax: 0.5 },
      mountainWaist: { id: "mountainWaist", type: "band", xMin: 0.18, xMax: 0.88, yMin: 0.34, yMax: 0.62 },
      mountainSlope: {
        id: "mountainSlope",
        type: "polygon",
        points: [
          { x: 0.24, y: 0.72 },
          { x: 0.52, y: 0.2 },
          { x: 0.8, y: 0.74 },
          { x: 0.68, y: 0.86 },
          { x: 0.34, y: 0.82 },
        ],
      },
      farMountain: { id: "farMountain", type: "band", xMin: 0.05, xMax: 0.95, yMin: 0.28, yMax: 0.5 },
      waterZone: { id: "waterZone", type: "pathBuffer", pathAnchorId: "riverPath", buffer: 0.08 },
      shoreZone: { id: "shoreZone", type: "band", xMin: 0.18, xMax: 0.72, yMin: 0.72, yMax: 0.95 },
      foregroundBank: { id: "foregroundBank", type: "band", xMin: 0, xMax: 1, yMin: 0.82, yMax: 1 },
      fullCanvas: { id: "fullCanvas", type: "rect", xMin: 0, xMax: 1, yMin: 0, yMax: 1 },
    },
    motifWeights: {
      waterfall: 0.95,
      cloudMist: 0.85,
      pineTree: 0.75,
      birdGroup: 0.6,
      boat: 0.42,
      localRipple: 0.7,
      waterRipple: 0.62,
      fishShadow: 0.32,
      reed: 0.28,
      distantForest: 0.65,
    },
    timelineHints: [
      { id: "mist_intro", time: 0, type: "spawn", motifType: "cloudMist", strength: 0.55 },
      { id: "waterfall_grow", time: 8, type: "enhance", motifType: "waterfall", strength: 0.75 },
      { id: "birds_cross", time: 16, type: "spawn", motifType: "birdGroup", strength: 0.65 },
      { id: "boat_enter", time: 28, type: "spawn", motifType: "boat", strength: 0.45 },
    ],
  };
}

function mistyJiangnan(): SceneBlueprint {
  return {
    id: "scene_misty_jiangnan",
    templateId: "mistyJiangnan",
    mood: "soft, rainy, flowing",
    timeOfDay: "dawn",
    weather: "rainy",
    anchors: {
      riverPath: {
        id: "riverPath",
        type: "path",
        path: [
          { x: 0.04, y: 0.62 },
          { x: 0.25, y: 0.66 },
          { x: 0.5, y: 0.7 },
          { x: 0.75, y: 0.68 },
          { x: 0.98, y: 0.72 },
        ],
      },
      bridgeArc: { id: "bridgeArc", type: "point", point: { x: 0.52, y: 0.62 } },
    },
    zones: {
      skyBand: { id: "skyBand", type: "band", xMin: 0, xMax: 1, yMin: 0.05, yMax: 0.3 },
      mistBand: { id: "mistBand", type: "band", xMin: 0, xMax: 1, yMin: 0.25, yMax: 0.55 },
      mountainWaist: { id: "mountainWaist", type: "band", xMin: 0, xMax: 1, yMin: 0.32, yMax: 0.56 },
      farMountain: { id: "farMountain", type: "band", xMin: 0, xMax: 1, yMin: 0.3, yMax: 0.58 },
      mountainSlope: { id: "mountainSlope", type: "band", xMin: 0.05, xMax: 0.95, yMin: 0.42, yMax: 0.68 },
      waterZone: { id: "waterZone", type: "band", xMin: 0, xMax: 1, yMin: 0.58, yMax: 0.86 },
      shoreZone: { id: "shoreZone", type: "band", xMin: 0, xMax: 1, yMin: 0.76, yMax: 0.96 },
      foregroundBank: { id: "foregroundBank", type: "band", xMin: 0, xMax: 1, yMin: 0.84, yMax: 1 },
      fullCanvas: { id: "fullCanvas", type: "rect", xMin: 0, xMax: 1, yMin: 0, yMax: 1 },
    },
    motifWeights: {
      cloudMist: 0.95,
      rain: 0.78,
      boat: 0.72,
      reed: 0.78,
      bridgeDetail: 0.55,
      localRipple: 0.85,
      waterRipple: 0.72,
      birdGroup: 0.24,
      distantForest: 0.58,
      fishShadow: 0.55,
      treeShadow: 0.65,
    },
    timelineHints: [
      { id: "rain_start", time: 0, type: "spawn", motifType: "rain", strength: 0.5 },
      { id: "mist_expand", time: 8, type: "flow", motifType: "cloudMist", strength: 0.78 },
      { id: "boat_soft_enter", time: 20, type: "spawn", motifType: "boat", strength: 0.62 },
    ],
  };
}

function moonlitEmptyMountain(): SceneBlueprint {
  return {
    id: "scene_moonlit_empty_mountain",
    templateId: "moonlitEmptyMountain",
    mood: "quiet, spacious, moonlit",
    timeOfDay: "night",
    weather: "moonlit",
    anchors: {
      mainPeak: { id: "mainPeak", type: "point", point: { x: 0.48, y: 0.3 } },
      moon: { id: "moon", type: "point", point: { x: 0.76, y: 0.16 } },
      riverPath: {
        id: "riverPath",
        type: "path",
        path: [
          { x: 0.38, y: 0.58 },
          { x: 0.46, y: 0.7 },
          { x: 0.55, y: 0.86 },
        ],
      },
    },
    zones: {
      skyBand: { id: "skyBand", type: "band", xMin: 0, xMax: 1, yMin: 0.02, yMax: 0.3 },
      mistBand: { id: "mistBand", type: "band", xMin: 0.1, xMax: 0.95, yMin: 0.3, yMax: 0.58 },
      mountainWaist: { id: "mountainWaist", type: "band", xMin: 0.18, xMax: 0.82, yMin: 0.34, yMax: 0.58 },
      mountainSlope: {
        id: "mountainSlope",
        type: "polygon",
        points: [
          { x: 0.2, y: 0.72 },
          { x: 0.48, y: 0.3 },
          { x: 0.72, y: 0.74 },
        ],
      },
      farMountain: { id: "farMountain", type: "band", xMin: 0.1, xMax: 0.9, yMin: 0.34, yMax: 0.58 },
      waterZone: { id: "waterZone", type: "band", xMin: 0.25, xMax: 0.75, yMin: 0.62, yMax: 0.95 },
      shoreZone: { id: "shoreZone", type: "band", xMin: 0.18, xMax: 0.8, yMin: 0.72, yMax: 0.95 },
      foregroundBank: { id: "foregroundBank", type: "band", xMin: 0, xMax: 1, yMin: 0.84, yMax: 1 },
      fullCanvas: { id: "fullCanvas", type: "rect", xMin: 0, xMax: 1, yMin: 0, yMax: 1 },
    },
    motifWeights: {
      moonGlow: 0.95,
      cloudMist: 0.8,
      localRipple: 0.76,
      waterRipple: 0.64,
      boat: 0.25,
      birdGroup: 0.14,
      pineTree: 0.35,
      fishShadow: 0.2,
      distantForest: 0.5,
    },
    timelineHints: [
      { id: "moon_intro", time: 0, type: "spawn", motifType: "moonGlow", strength: 0.8 },
      { id: "mist_slow", time: 12, type: "flow", motifType: "cloudMist", strength: 0.5 },
      { id: "ripple_quiet", time: 20, type: "spawn", motifType: "localRipple", strength: 0.5 },
    ],
  };
}
