import type { FeatureVisualState } from "../FeatureVisualState";
import type { ScenePhase } from "../SceneState";
import { clamp01, lerp } from "../utils/easing";

export interface MountainLayerState {
  alpha: number;
  breath: number;
  mistCover: number;
  inkWeight: number;
  offsetY: number;
  edgeFlow: number;
}

export interface MountainState {
  far: MountainLayerState;
  mid: MountainLayerState;
  near: MountainLayerState;
  accent: MountainLayerState;
}

const initialLayerState = (
  alpha: number,
  breath: number,
  mistCover: number,
  inkWeight: number,
): MountainLayerState => ({
  alpha,
  breath,
  mistCover,
  inkWeight,
  offsetY: 0,
  edgeFlow: 0,
});

function clampRange(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function frameAmount(deltaTime: number, response: number) {
  const normalizedFrame = Math.max(0, deltaTime) / 16.67;
  return clamp01(1 - Math.pow(1 - response, normalizedFrame));
}

function phaseWeight(phase: ScenePhase) {
  return {
    calm: phase === "calm" ? 1 : 0,
    growing: phase === "growing" ? 1 : 0,
    active: phase === "active" ? 1 : 0,
    release: phase === "release" ? 1 : 0,
    fade: phase === "fade" ? 1 : 0,
  };
}

function lerpLayer(
  previous: MountainLayerState,
  target: MountainLayerState,
  amount: number,
): MountainLayerState {
  return {
    alpha: lerp(previous.alpha, target.alpha, amount),
    breath: lerp(previous.breath, target.breath, amount),
    mistCover: lerp(previous.mistCover, target.mistCover, amount),
    inkWeight: lerp(previous.inkWeight, target.inkWeight, amount),
    offsetY: lerp(previous.offsetY, target.offsetY, amount),
    edgeFlow: lerp(previous.edgeFlow, target.edgeFlow, amount),
  };
}

export class MountainStateManager {
  private state: MountainState = {
    far: initialLayerState(0.2, 2, 0.48, 0.2),
    mid: initialLayerState(0.34, 3.2, 0.42, 0.3),
    near: initialLayerState(0.2, 3, 0.62, 0.28),
    accent: initialLayerState(0, 3, 0.75, 0.22),
  };

  update(visual: FeatureVisualState, phase: ScenePhase, deltaTime = 16.67) {
    const p = phaseWeight(phase);
    const energy = visual.motionIntensity;
    const nearEnergy = clamp01(visual.bass * 0.58 + visual.volume * 0.32 + (visual.beatLike ? 0.1 : 0));
    const accentReveal = clamp01(
      p.growing * 0.35 + p.active * 0.9 + p.release * 0.28 + visual.mid * 0.24 + visual.bass * 0.12 - p.fade * 0.75,
    );

    const target: MountainState = {
      far: {
        alpha: clampRange(0.1 + visual.spaciousness * 0.11 + visual.stillness * 0.04 - p.active * 0.02, 0.1, 0.28),
        breath: clampRange(2 + visual.volume * 0.5, 2, 3),
        mistCover: clampRange(0.38 + visual.atmosphere * 0.18 + p.fade * 0.12, 0.2, 0.75),
        inkWeight: clampRange(0.18 + visual.inkDensity * 0.08, 0.18, 0.28),
        offsetY: clampRange(p.fade * 1.2 - p.active * 0.4, -1.2, 1.6),
        edgeFlow: clampRange(0.25 + visual.treble * 0.35, 0, 0.9),
      },
      mid: {
        alpha: clampRange(0.22 + visual.mid * 0.19 + p.growing * 0.08 + p.active * 0.07 - p.fade * 0.08, 0.22, 0.48),
        breath: clampRange(2.4 + visual.mid * 4.4 + p.growing * 0.5 + p.active * 0.7, 2, 8),
        mistCover: clampRange(0.34 + visual.atmosphere * 0.18 + p.fade * 0.16 - p.active * 0.08, 0.2, 0.75),
        inkWeight: clampRange(0.24 + visual.mid * 0.18 + visual.inkDensity * 0.11, 0.18, 0.48),
        offsetY: clampRange(-visual.mid * 2.2 - p.active * 1.2 + p.fade * 1.3, -4, 2),
        edgeFlow: clampRange(0.45 + visual.treble * 0.65 + visual.mid * 0.45, 0, 2),
      },
      near: {
        alpha: clampRange(0.18 + nearEnergy * 0.2 + p.growing * 0.06 + p.active * 0.12 - p.fade * 0.14, 0.18, 0.5),
        breath: clampRange(2.8 + visual.bass * 3.4 + visual.volume * 1.5 + p.active * 0.7, 2, 8),
        mistCover: clampRange(0.66 - nearEnergy * 0.22 + p.fade * 0.14 - p.active * 0.1, 0.2, 0.75),
        inkWeight: clampRange(0.2 + visual.heaviness * 0.3 + p.active * 0.05, 0.18, 0.55),
        offsetY: clampRange(-nearEnergy * 3.2 - p.active * 1.4 + p.fade * 2.2, -5, 3),
        edgeFlow: clampRange(0.7 + visual.bass * 1.25 + visual.treble * 0.55, 0, 3),
      },
      accent: {
        alpha: clampRange(accentReveal * 0.35, 0, 0.35),
        breath: clampRange(2.5 + visual.mid * 3.8 + p.active * 1.2, 2, 8),
        mistCover: clampRange(0.72 - accentReveal * 0.34 + p.fade * 0.18, 0.2, 0.75),
        inkWeight: clampRange(0.2 + visual.mid * 0.16 + visual.bass * 0.13 + p.active * 0.04, 0.18, 0.55),
        offsetY: clampRange(-accentReveal * 4 + p.fade * 2, -5, 3),
        edgeFlow: clampRange(0.6 + visual.treble * 1.15 + accentReveal * 0.9, 0, 3),
      },
    };

    // Course note: all mountain values are eased per frame, so the contour never reacts to raw audio spikes.
    const slow = frameAmount(deltaTime, 0.035);
    const medium = frameAmount(deltaTime, 0.05);

    this.state = {
      far: lerpLayer(this.state.far, target.far, slow),
      mid: lerpLayer(this.state.mid, target.mid, medium),
      near: lerpLayer(this.state.near, target.near, medium),
      accent: lerpLayer(this.state.accent, target.accent, slow),
    };

    return this.state;
  }

  getState() {
    return this.state;
  }
}
