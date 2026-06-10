export type SceneMotifType =
  | "boat"
  | "bird"
  | "rain"
  | "flower"
  | "cloud"
  | "moonGlow"
  | "inkSplash"
  | "treeShadow"
  | "waterRipple"
  | "brushStroke"
  | "bridgeDetail"
  | "pineTree"
  | "birdGroup"
  | "fishShadow"
  | "reed"
  | "distantForest"
  | "waterfall"
  | "cloudMist"
  | "localRipple"
  | "sharpMountainAccent"
  | "heavyCloud"
  | "strongBrushStroke";

export interface SceneMotif {
  id: string;
  type: SceneMotifType;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  age: number;
  life: number;
  alpha: number;
  fadeIn: number;
  fadeOut: number;
  driftX: number;
  driftY: number;
  strength: number;
  layer: number;
  seed: number;
  anchorId?: string;
  route?: Array<{ x: number; y: number }>;
  routeProgress?: number;
  zone?: { x: number; y: number; width: number; height: number };
  parentType?: string;
  payload?: Record<string, unknown>;
}

export type SceneMotifDraft = Omit<SceneMotif, "id" | "age" | "alpha"> & {
  id?: string;
  age?: number;
  alpha?: number;
};
