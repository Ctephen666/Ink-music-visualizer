import type { FeatureVisualState } from "./FeatureVisualState";

export type ScenePhase = "calm" | "growing" | "active" | "release" | "fade";

export interface SceneState {
  theme: string;
  phase: ScenePhase;
  currentTime: number;
  deltaTime: number;
  visual: FeatureVisualState;
  motifCountLimit: number;
  motifDensityFactor: number;
  extraMountainReveal: number;
  fogCover: number;
}
