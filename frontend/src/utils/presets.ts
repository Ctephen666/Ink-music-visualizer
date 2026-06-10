import type { VisualConfig, VisualPreset, VisualTheme } from "../types/visual";

// Presets are the stable entry points for themes, Agent responses and UI summaries.
export const STYLE_PRESETS: Record<VisualTheme, VisualPreset> = {
  shan_shui_zen: {
    theme: "shan_shui_zen",
    label: "山水禅意",
    description: "低墨色、高留白、慢雾气，适合空灵安静的段落。",
    inkDensity: 0.35,
    diffusionSpeed: 0.25,
    waveAmplitude: 0.6,
    mountainAmplitude: 0.35,
    fogDensity: 0.75,
    blankRatio: 0.55,
    strokeSpeed: 0.25,
    mainElements: ["mountain", "mist", "water", "boat"],
  },
  jiangnan_rain: {
    theme: "jiangnan_rain",
    label: "江南烟雨",
    description: "淡灰、细雨线、水波柔和，强调朦胧与润泽。",
    inkDensity: 0.42,
    diffusionSpeed: 0.32,
    waveAmplitude: 0.75,
    mountainAmplitude: 0.28,
    fogDensity: 0.82,
    blankRatio: 0.46,
    strokeSpeed: 0.34,
    mainElements: ["rain", "mist", "water", "bridge"],
  },
  pomo_shanhe: {
    theme: "pomo_shanhe",
    label: "泼墨山河",
    description: "墨色更重、扩散更快，低频触发更强烈的墨韵。",
    inkDensity: 0.82,
    diffusionSpeed: 0.78,
    waveAmplitude: 0.65,
    mountainAmplitude: 0.82,
    fogDensity: 0.38,
    blankRatio: 0.24,
    strokeSpeed: 0.72,
    mainElements: ["mountain", "ink_splash", "river", "cliff"],
  },
  xianxia_cloud: {
    theme: "xianxia_cloud",
    label: "仙侠流云",
    description: "高频驱动水纹与云带，画面更轻、更飘逸。",
    inkDensity: 0.5,
    diffusionSpeed: 0.48,
    waveAmplitude: 0.88,
    mountainAmplitude: 0.52,
    fogDensity: 0.68,
    blankRatio: 0.42,
    strokeSpeed: 0.62,
    mainElements: ["cloud", "mist", "water", "light"],
  },
};

export const PRESET_ORDER: VisualTheme[] = [
  "shan_shui_zen",
  "jiangnan_rain",
  "pomo_shanhe",
  "xianxia_cloud",
];

export function getPreset(theme: VisualTheme): VisualConfig {
  const { label: _label, description: _description, ...config } = STYLE_PRESETS[theme];
  return structuredClone(config);
}

export function getPresetLabel(theme: string) {
  return STYLE_PRESETS[theme as VisualTheme]?.label ?? theme;
}
