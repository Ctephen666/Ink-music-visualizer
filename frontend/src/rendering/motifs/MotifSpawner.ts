import type { AudioFeatures } from "../../types/audio";
import type { VisualConfig, VisualTheme } from "../../types/visual";
import { hashNoise } from "../effects/noise";
import type { SceneMotifDraft, SceneMotifType } from "./SceneMotif";

interface MotifSpawnFrame {
  width: number;
  height: number;
  elapsedTime: number;
  features: AudioFeatures;
  config: VisualConfig;
  currentCount: number;
}

const MAX_MOTIFS = 34;

const THEME_POOLS: Record<VisualTheme, SceneMotifType[]> = {
  shan_shui_zen: ["boat", "cloud", "moonGlow", "bird", "waterRipple"],
  jiangnan_rain: ["boat", "rain", "waterRipple", "treeShadow", "brushStroke"],
  pomo_shanhe: ["inkSplash", "bird", "cloud", "waterRipple", "brushStroke"],
  xianxia_cloud: ["cloud", "flower", "bird", "moonGlow", "brushStroke"],
};

export class MotifSpawner {
  private previousFeatures: AudioFeatures | null = null;
  private lastSpawnByType = new Map<SceneMotifType, number>();

  spawn(frame: MotifSpawnFrame): SceneMotifDraft[] {
    const { width, height, elapsedTime, features, config, currentCount } = frame;
    const pool = THEME_POOLS[config.theme];
    const previous = this.previousFeatures;
    const bassRise = previous ? features.bass - previous.bass : 0;
    const trebleRise = previous ? features.treble - previous.treble : 0;
    const midRise = previous ? features.mid - previous.mid : 0;
    const density = 0.22 + features.volume * 0.78;
    const slots = Math.max(0, MAX_MOTIFS - currentCount);
    const drafts: SceneMotifDraft[] = [];

    if (slots <= 0) {
      this.previousFeatures = features;
      return drafts;
    }

    // 【低频意象】低频和类节拍更适合触发重墨、船行水痕等较厚重元素。
    if ((features.beatLike || bassRise > 0.035) && this.canSpawn("waterRipple", elapsedTime, 500 / density)) {
      drafts.push(this.createMotif("waterRipple", width, height, elapsedTime, features.bass, 3));
    }

    if (pool.includes("inkSplash") && (features.beatLike || features.bass > 0.62) && this.canSpawn("inkSplash", elapsedTime, 780 / density)) {
      drafts.push(this.createMotif("inkSplash", width, height, elapsedTime + 11, features.bass, 5));
    }

    if (pool.includes("boat") && features.volume > 0.12 && this.canSpawn("boat", elapsedTime, 6200 / density)) {
      drafts.push(this.createMotif("boat", width, height, elapsedTime + 23, 0.42 + features.volume * 0.45, 4));
    }

    // 【高频意象】高频增强时生成鸟、雨丝、花瓣和细水纹，数量受主题池和密度限制。
    if (trebleRise > 0.026 || features.treble > 0.52) {
      if (pool.includes("bird") && this.canSpawn("bird", elapsedTime, 1800 / density)) {
        drafts.push(this.createMotif("bird", width, height, elapsedTime + 37, features.treble, 2));
      }
      if (pool.includes("rain") && this.canSpawn("rain", elapsedTime, 360 / density)) {
        drafts.push(this.createMotif("rain", width, height, elapsedTime + 41, features.treble, 6));
      }
      if (pool.includes("flower") && this.canSpawn("flower", elapsedTime, 1350 / density)) {
        drafts.push(this.createMotif("flower", width, height, elapsedTime + 43, features.treble, 6));
      }
      if (pool.includes("waterRipple") && this.canSpawn("waterRipple", elapsedTime, 420 / density)) {
        drafts.push(this.createMotif("waterRipple", width, height, elapsedTime + 47, features.treble, 3));
      }
    }

    // 【中频意象】中频对应山体与笔触，可生成淡云或笔线，增强山水层次。
    if ((midRise > 0.018 || features.mid > 0.42) && pool.includes("cloud") && this.canSpawn("cloud", elapsedTime, 2100 / density)) {
      drafts.push(this.createMotif("cloud", width, height, elapsedTime + 59, features.mid, 1));
    }

    if (pool.includes("brushStroke") && features.mid > 0.45 && this.canSpawn("brushStroke", elapsedTime, 1800 / density)) {
      drafts.push(this.createMotif("brushStroke", width, height, elapsedTime + 61, features.mid, 5));
    }

    this.previousFeatures = features;
    return drafts.slice(0, Math.max(0, slots));
  }

  private canSpawn(type: SceneMotifType, elapsedTime: number, interval: number) {
    const lastSpawn = this.lastSpawnByType.get(type) ?? -Infinity;
    if (elapsedTime - lastSpawn < interval) {
      return false;
    }
    this.lastSpawnByType.set(type, elapsedTime);
    return true;
  }

  private createMotif(
    type: SceneMotifType,
    width: number,
    height: number,
    seed: number,
    strength: number,
    layer: number,
  ): SceneMotifDraft {
    const n = (offset: number) => hashNoise(seed * 0.017 + offset);
    const base = {
      type,
      rotation: (n(2) - 0.5) * 0.28,
      age: 0,
      alpha: 0,
      strength: Math.min(1, 0.28 + strength * 0.72),
      layer,
      seed,
    };

    if (type === "boat") {
      return {
        ...base,
        x: width * (0.14 + n(4) * 0.24),
        y: height * (0.72 + n(5) * 0.08),
        scale: 0.8 + n(6) * 0.45,
        life: 7200 + n(7) * 2600,
        fadeIn: 1600,
        fadeOut: 2100,
        driftX: 0.006 + n(8) * 0.014,
        driftY: (n(9) - 0.5) * 0.002,
      };
    }

    if (type === "bird") {
      return {
        ...base,
        x: width * (0.12 + n(4) * 0.72),
        y: height * (0.16 + n(5) * 0.28),
        scale: 0.6 + n(6) * 0.7,
        life: 2600 + n(7) * 1600,
        fadeIn: 520,
        fadeOut: 900,
        driftX: 0.018 + n(8) * 0.032,
        driftY: (n(9) - 0.52) * 0.012,
      };
    }

    if (type === "rain") {
      return {
        ...base,
        x: width * n(4),
        y: height * (0.05 + n(5) * 0.62),
        scale: 0.7 + n(6) * 0.8,
        life: 1700 + n(7) * 900,
        fadeIn: 300,
        fadeOut: 520,
        driftX: -0.006 - n(8) * 0.012,
        driftY: 0.035 + n(9) * 0.024,
      };
    }

    if (type === "cloud") {
      return {
        ...base,
        x: width * (0.08 + n(4) * 0.68),
        y: height * (0.18 + n(5) * 0.34),
        scale: 0.9 + n(6) * 1.25,
        life: 5200 + n(7) * 3600,
        fadeIn: 1400,
        fadeOut: 2200,
        driftX: -0.004 + n(8) * 0.014,
        driftY: (n(9) - 0.5) * 0.004,
      };
    }

    return {
      ...base,
      x: width * (0.12 + n(4) * 0.76),
      y: height * (0.2 + n(5) * 0.55),
      scale: 0.7 + n(6) * 0.9,
      life: 2200 + n(7) * 1800,
      fadeIn: 520,
      fadeOut: 900,
      driftX: (n(8) - 0.5) * 0.014,
      driftY: (n(9) - 0.5) * 0.014,
    };
  }
}
