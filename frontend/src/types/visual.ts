export type VisualTheme =
  | "shan_shui_zen"
  | "jiangnan_rain"
  | "pomo_shanhe"
  | "xianxia_cloud";

export interface VisualConfig {
  theme: VisualTheme;
  inkDensity: number;
  diffusionSpeed: number;
  waveAmplitude: number;
  mountainAmplitude: number;
  fogDensity: number;
  blankRatio: number;
  strokeSpeed: number;
  mainElements: string[];
  explanation?: string;
}

export interface VisualPresetMeta {
  label: string;
  description: string;
}

export type VisualPreset = VisualConfig & VisualPresetMeta;
