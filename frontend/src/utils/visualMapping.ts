import type { AudioFeatures } from "../types/audio";
import type { VisualConfig } from "../types/visual";
import { clamp01 } from "./audioFeatures";

// 【映射层】把音频信号和语义风格参数合成为 Canvas 绘制时使用的动态强度。
export interface VisualDynamics {
  inkAlpha: number;
  mountainLift: number;
  rippleStrength: number;
  fogAlpha: number;
  strokeVelocity: number;
}

export function mapAudioToVisualDynamics(
  features: AudioFeatures,
  config: VisualConfig,
): VisualDynamics {
  return {
    inkAlpha: clamp01(0.14 + config.inkDensity * 0.55 + features.bass * 0.2),
    mountainLift: clamp01(config.mountainAmplitude * (0.45 + features.mid * 1.35)),
    rippleStrength: clamp01(config.waveAmplitude * (0.25 + features.treble * 1.2)),
    fogAlpha: clamp01(config.fogDensity * (0.18 + features.volume * 0.65)),
    strokeVelocity: clamp01(0.15 + config.strokeSpeed * 0.8 + features.volume * 0.2),
  };
}

function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

function frameAmount(deltaTime: number, response: number) {
  const normalizedFrame = Math.max(0, deltaTime) / 16.67;
  return clamp01(1 - Math.pow(1 - response, normalizedFrame));
}

export function smoothVisualDynamics(
  previous: VisualDynamics,
  target: VisualDynamics,
  deltaTime: number,
): VisualDynamics {
  // 【数值平滑】音频频谱每帧波动较大，这里用指数插值让山体、雾气和笔触保持水墨画的慢节奏。
  const slow = frameAmount(deltaTime, 0.055);
  const medium = frameAmount(deltaTime, 0.085);
  const fast = frameAmount(deltaTime, 0.14);

  return {
    inkAlpha: lerp(previous.inkAlpha, target.inkAlpha, medium),
    mountainLift: lerp(previous.mountainLift, target.mountainLift, slow),
    rippleStrength: lerp(previous.rippleStrength, target.rippleStrength, fast),
    fogAlpha: lerp(previous.fogAlpha, target.fogAlpha, slow),
    strokeVelocity: lerp(previous.strokeVelocity, target.strokeVelocity, medium),
  };
}

export function createVisualDynamicsSmoother(initial: VisualDynamics) {
  let current = initial;

  return {
    next(target: VisualDynamics, deltaTime: number) {
      current = smoothVisualDynamics(current, target, deltaTime);
      return current;
    },
    reset(nextValue: VisualDynamics) {
      current = nextValue;
    },
  };
}

export function mergeVisualConfig(
  base: VisualConfig,
  patch: Partial<VisualConfig>,
): VisualConfig {
  return {
    ...base,
    ...patch,
    mainElements: patch.mainElements ?? base.mainElements,
  };
}
