import type { AudioFeatures } from "../types/audio";
import type { VisualConfig } from "../types/visual";
import { clamp01 } from "../utils/audioFeatures";
import { frameLerpFactor, lerp } from "./effects/easing";

export interface FeatureVisualState {
  volume: number;
  bass: number;
  mid: number;
  treble: number;
  beatLike: boolean;
  stillness: number;
  heaviness: number;
  lightness: number;
  spaciousness: number;
  motionIntensity: number;
  atmosphere: number;
  tension: number;
  lyricism: number;
  inkAlpha: number;
  mountainBreath: number;
  waterRipple: number;
  waterRippleStrength: number;
  mistAlpha: number;
  strokeWidth: number;
  inkDensity: number;
  sceneDensity: number;
  flowSpeed: number;
  splashProbability: number;
  smoothedFeatures: AudioFeatures;
}

export class FeatureVisualStateMapper {
  private previousState: FeatureVisualState | null = null;
  private smoothedFeatures: AudioFeatures = {
    volume: 0,
    bass: 0,
    mid: 0,
    treble: 0,
    beatLike: false,
  };

  update(features: AudioFeatures, config: VisualConfig, deltaTime: number): FeatureVisualState {
    const slow = frameLerpFactor(deltaTime, 0.065);
    const medium = frameLerpFactor(deltaTime, 0.11);
    const fast = frameLerpFactor(deltaTime, 0.18);

    // 【特征平滑】保留 beatLike 的瞬时触发，同时对连续数值做插值，避免水墨层随频谱抖动。
    this.smoothedFeatures = {
      volume: lerp(this.smoothedFeatures.volume, features.volume, slow),
      bass: lerp(this.smoothedFeatures.bass, features.bass, medium),
      mid: lerp(this.smoothedFeatures.mid, features.mid, slow),
      treble: lerp(this.smoothedFeatures.treble, features.treble, fast),
      beatLike: features.beatLike,
    };

    const f = this.smoothedFeatures;
    const energy = clamp01(f.volume * 0.35 + f.bass * 0.25 + f.mid * 0.25 + f.treble * 0.15);
    const raw: FeatureVisualState = {
      volume: f.volume,
      bass: f.bass,
      mid: f.mid,
      treble: f.treble,
      beatLike: features.beatLike,
      stillness: clamp01(1 - f.volume * 0.68 - f.bass * 0.32),
      heaviness: clamp01(f.bass * 0.7 + f.mid * 0.3),
      lightness: clamp01(f.treble * 0.75 + (1 - f.bass) * 0.25),
      spaciousness: clamp01((1 - f.volume) * 0.62 + config.blankRatio * 0.38),
      motionIntensity: clamp01(energy * 0.72 + (features.beatLike ? 0.28 : 0)),
      atmosphere: clamp01(f.volume * 0.4 + f.mid * 0.3 + f.treble * 0.3),
      tension: clamp01(f.bass * 0.5 + f.volume * 0.3 + (features.beatLike ? 0.2 : 0)),
      lyricism: clamp01(f.mid * 0.35 + f.treble * 0.35 + (1 - f.volume) * 0.3),
      inkAlpha: clamp01(0.16 + config.inkDensity * 0.5 + f.bass * 0.24),
      mountainBreath: clamp01(config.mountainAmplitude * (0.5 + f.mid * 0.72)),
      waterRipple: clamp01(config.waveAmplitude * (0.18 + f.treble * 0.9)),
      waterRippleStrength: clamp01(config.waveAmplitude * f.treble),
      mistAlpha: clamp01(config.fogDensity * (0.12 + f.volume * 0.56)),
      strokeWidth: 1.2 + config.inkDensity * 3.8 + f.treble * 1.6,
      inkDensity: clamp01(config.inkDensity * (0.42 + f.volume * 0.58)),
      sceneDensity: clamp01(0.14 + energy * 0.68),
      flowSpeed: clamp01(0.12 + config.strokeSpeed * 0.58 + f.volume * 0.3),
      splashProbability: clamp01((f.bass - 0.42) * 1.8 + (features.beatLike ? 0.55 : 0)),
      smoothedFeatures: f,
    };

    this.previousState = raw;
    return raw;
  }
}

const defaultMapper = new FeatureVisualStateMapper();

export function mapFeaturesToVisualState(features: AudioFeatures, config: VisualConfig) {
  return defaultMapper.update(features, config, 16.67);
}
