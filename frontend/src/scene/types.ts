export type SceneTemplateId =
  | "highMountainWaterfall"
  | "mistyJiangnan"
  | "moonlitEmptyMountain";

export type MotifType =
  | "bird"
  | "birdGroup"
  | "boat"
  | "bridgeDetail"
  | "brushStroke"
  | "cloud"
  | "cloudMist"
  | "distantForest"
  | "fishShadow"
  | "flower"
  | "inkSplash"
  | "localRipple"
  | "moonGlow"
  | "pineTree"
  | "rain"
  | "reed"
  | "treeShadow"
  | "waterfall"
  | "waterRipple"
  | "sharpMountainAccent"
  | "heavyCloud"
  | "strongBrushStroke";

export type SceneLayer =
  | "farBackground"
  | "mountain"
  | "mist"
  | "water"
  | "shore"
  | "foreground"
  | "sky"
  | "accent";

export type AttachMode = "free" | "path" | "slope" | "surface" | "verticalFlow" | "cluster";

export interface Point {
  x: number;
  y: number;
}

export interface PathPoint extends Point {
  t?: number;
}

export type Path = PathPoint[];

export interface Zone {
  id: string;
  type: "rect" | "polygon" | "band" | "pathBuffer";
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  points?: Point[];
  pathAnchorId?: string;
  buffer?: number;
}

export interface Anchor {
  id: string;
  type: "point" | "path" | "zone" | "slope" | "band";
  point?: Point;
  path?: Path;
  zoneId?: string;
  meta?: Record<string, unknown>;
}

export interface MusicFeatures {
  time: number;
  beat?: boolean;
  beatStrength?: number;
  avgEnergy?: number;
  lowEnergy?: number;
  midEnergy?: number;
  highEnergy?: number;
  spectralCentroid?: number;
  flux?: number;
  dynamicRange?: number;
  tempo?: number;
  sustainedEnergy?: number;
  quietness?: number;
}

export interface MotifRule {
  type: MotifType;
  preferredZones: string[];
  requiredAnchors?: string[];
  attachMode: AttachMode;
  layer: SceneLayer;
  maxDensity?: number;
  cooldownMs?: number;
  minEnergy?: number;
  maxEnergy?: number;
}

export interface SceneEvent {
  id: string;
  time: number;
  type: "spawn" | "enhance" | "fade" | "flow" | "clear";
  motifType?: MotifType;
  strength?: number;
  payload?: Record<string, unknown>;
}

export interface SceneBlueprint {
  id: string;
  templateId: SceneTemplateId;
  mood: string;
  timeOfDay?: "dawn" | "day" | "dusk" | "night";
  weather?: "clear" | "misty" | "rainy" | "moonlit";
  anchors: Record<string, Anchor>;
  zones: Record<string, Zone>;
  motifWeights: Partial<Record<MotifType, number>>;
  timelineHints: SceneEvent[];
}

export interface SpawnRequest {
  motifType: MotifType;
  reason: string;
  strength: number;
  time: number;
  preferredLayer?: SceneLayer;
  payload?: Record<string, unknown>;
}

export interface ResolvedMotifPlacement {
  motifType: MotifType;
  position: Point;
  layer: SceneLayer;
  zoneId?: string;
  anchorId?: string;
  path?: Path;
  scale: number;
  opacity: number;
  rotation?: number;
  lifeMs: number;
  style?: Record<string, unknown>;
}

export interface SceneRuntimeState {
  blueprint: SceneBlueprint;
  activeCounts: Partial<Record<MotifType, number>>;
  lastSpawnAt: Partial<Record<MotifType, number>>;
  elapsedMs: number;
}
