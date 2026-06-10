import type { AudioFeatures } from "../types/audio";
import type { VisualConfig } from "../types/visual";
import { hashNoise } from "./effects/noise";

export type InkFeatureEventType = "bass_drop" | "treble_ripple";

export interface InkFeatureEvent {
  type: InkFeatureEventType;
  age: number;
  life: number;
  strength: number;
  x: number;
  y: number;
  radius: number;
  driftX: number;
  driftY: number;
  seed: number;
}

export interface FeatureEventFrame {
  width: number;
  height: number;
  deltaTime: number;
  elapsedTime: number;
  features: AudioFeatures;
  config: VisualConfig;
}

export class FeatureEventManager {
  private events: InkFeatureEvent[] = [];
  private previousFeatures: AudioFeatures | null = null;
  private lastBassDrop = 0;
  private lastTrebleRipple = 0;

  update(frame: FeatureEventFrame) {
    this.spawnFromFeatures(frame);
    this.events = this.events
      .map((event) => ({
        ...event,
        age: event.age + frame.deltaTime,
        x: event.x + event.driftX * frame.deltaTime,
        y: event.y + event.driftY * frame.deltaTime,
      }))
      .filter((event) => event.age < event.life);

    this.previousFeatures = frame.features;
    return this.events;
  }

  private spawnFromFeatures({ width, height, elapsedTime, features, config }: FeatureEventFrame) {
    const previous = this.previousFeatures;
    const bassRise = previous ? features.bass - previous.bass : 0;
    const trebleRise = previous ? features.treble - previous.treble : 0;
    const activeBassDrops = this.events.filter((event) => event.type === "bass_drop").length;
    const themeWeakener =
      config.theme === "shan_shui_zen" ? 0.48 : config.theme === "jiangnan_rain" ? 0.42 : 0.72;

    // 【低频点墨】只在明显低频或节拍处生成弱墨迹，并限制数量，避免大黑团成为主视觉。
    if (
      activeBassDrops < 2 &&
      (features.beatLike || (features.bass > 0.75 && bassRise > 0.025)) &&
      hashNoise(elapsedTime * 0.009 + features.bass * 19) < themeWeakener &&
      elapsedTime - this.lastBassDrop > 950
    ) {
      const seed = elapsedTime * 0.017 + features.bass * 77;
      const side = hashNoise(seed + 21) > 0.5 ? 1 : -1;
      const edgeX = side > 0 ? width * (0.72 + hashNoise(seed + 3) * 0.18) : width * (0.1 + hashNoise(seed + 3) * 0.18);
      const footX = width * (0.22 + hashNoise(seed + 4) * 0.56);
      const useEdge = hashNoise(seed + 5) > 0.45;
      this.events.push({
        type: "bass_drop",
        age: 0,
        life: 1800 + config.diffusionSpeed * 1200 + features.bass * 520,
        strength: Math.min(0.62, 0.22 + features.bass * 0.34 + (features.beatLike ? 0.08 : 0)),
        x: useEdge ? edgeX : footX,
        y: height * (0.52 + hashNoise(seed + 4.2) * 0.28),
        radius: 6 + features.bass * 9 + (features.beatLike ? 3 : 0),
        driftX: (hashNoise(seed + 9) - 0.5) * 0.012,
        driftY: 0.002 + hashNoise(seed + 12) * 0.007,
        seed,
      });
      this.lastBassDrop = elapsedTime;
    }

    if (features.treble > 0.3 && trebleRise > 0.028 && elapsedTime - this.lastTrebleRipple > 170) {
      const seed = elapsedTime * 0.021 + features.treble * 93;
      this.events.push({
        type: "treble_ripple",
        age: 0,
        life: 1500 + config.waveAmplitude * 1200,
        strength: Math.min(1, 0.24 + features.treble * 0.76),
        x: width * (0.16 + hashNoise(seed + 1.1) * 0.68),
        y: height * (0.68 + hashNoise(seed + 8.5) * 0.22),
        radius: 20 + features.treble * 34,
        driftX: (hashNoise(seed + 2.7) - 0.5) * 0.018,
        driftY: (hashNoise(seed + 3.3) - 0.5) * 0.004,
        seed,
      });
      this.lastTrebleRipple = elapsedTime;
    }
  }
}
