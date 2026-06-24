import type { AudioFeatures } from "../types/audio";
import type { VisualConfig } from "../types/visual";
import type { FeatureVisualState } from "./FeatureVisualState";
import type { MountainState } from "./managers/MountainStateManager";
import type { ScenePhase } from "./SceneState";
import type { SceneBlueprint } from "./scene/SceneBlueprint";
import type { MountainSkeleton } from "./scene/MountainSkeleton";
import type { VisualDynamics } from "../utils/visualMapping";

export interface CanvasSize {
  width: number;
  height: number;
  dpr: number;
}

export interface InkPalette {
  dark: string;
  mid: string;
  light: string;
  accent: string;
  paper: string;
}

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number;
  deltaTime: number;
  elapsedTime: number;
  features: AudioFeatures;
  config: VisualConfig;
  dynamics: VisualDynamics;
  visualState?: FeatureVisualState;
  scenePhase?: ScenePhase;
  sceneBlueprint?: SceneBlueprint;
  mountainSkeleton?: MountainSkeleton;
  mountainState?: MountainState;
  palette: InkPalette;
  isPlaying: boolean;
}

export interface RenderLayer {
  resize?: (size: CanvasSize) => void;
  render: (context: RenderContext) => void;
}

export function getThemePalette(theme: VisualConfig["theme"]): InkPalette {
  if (theme === "jiangnan_rain") {
    return {
      dark: "43, 45, 41",
      mid: "82, 84, 76",
      light: "141, 140, 128",
      accent: "92, 94, 86",
      paper: "#e8dfcb",
    };
  }

  if (theme === "xianxia_cloud") {
    return {
      dark: "41, 42, 40",
      mid: "84, 86, 82",
      light: "148, 148, 140",
      accent: "105, 106, 98",
      paper: "#e9e2d0",
    };
  }

  if (theme === "pomo_shanhe") {
    return {
      dark: "16, 18, 16",
      mid: "48, 52, 47",
      light: "96, 98, 88",
      accent: "70, 74, 68",
      paper: "#e4dac2",
    };
  }

  return {
    dark: "30, 31, 29",
    mid: "72, 73, 70",
    light: "160, 162, 156",
    accent: "110, 114, 110",
    paper: "#e7dec9",
  };
}
