import type { SceneMotifType } from "../motifs/SceneMotif";

export type SceneType =
  | "mountain_waterfall_river"
  | "jiangnan_rain_boat"
  | "zen_mountain_lake"
  | "xianxia_cloud_peak"
  | "pomo_mountain_valley";

export interface WorldPoint {
  x: number;
  y: number;
}

export interface WorldRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type MountainAnchorLayer = "farMountain" | "midMountain" | "nearMountain" | "accentMountain";

export interface MountainAnchor {
  id: string;
  peak: WorldPoint;
  base: WorldPoint;
  width: number;
  strength: number;
  layer?: MountainAnchorLayer;
  ridgePath?: WorldPoint[];
  footArea?: WorldRect;
}

export interface WaterfallAnchor {
  id: string;
  source: WorldPoint;
  mouth: WorldPoint;
  parentMountainId: string;
}

export interface SceneComposition {
  horizonY: number;
  riverDirection: "leftToRight" | "rightToLeft" | "backToFront" | "lake";
  mountainLayout: "layered" | "centralPeak" | "lowJiangnan" | "cloudPeak" | "valley";
  blankArea: WorldRect;
}

export interface SceneAnchors {
  mountains: MountainAnchor[];
  riverPath: WorldPoint[];
  waterfall?: WaterfallAnchor;
  forestZones: WorldRect[];
  cloudZones: WorldRect[];
  boatRoutes: WorldPoint[][];
  birdRoutes: WorldPoint[][];
  waterZones: WorldRect[];
  shoreZones: WorldRect[];
}

export interface SceneBlueprint {
  sceneType: SceneType;
  composition: SceneComposition;
  anchors: SceneAnchors;
  allowedMotifs: SceneMotifType[];
  mood: string;
}
