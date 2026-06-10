import type { FeatureVisualState } from "../FeatureVisualState";
import type { ScenePhase } from "../SceneState";

export class ScenePhaseManager {
  private phase: ScenePhase = "calm";
  private previousEnergy = 0;
  private lowEnergyTime = 0;
  private activeMemory = 0;

  update(visual: FeatureVisualState, deltaTime: number): ScenePhase {
    const energy = visual.motionIntensity;
    const isRising = energy - this.previousEnergy > 0.025;
    const isDropping = this.previousEnergy - energy > 0.025;

    if (visual.beatLike || energy > 0.62) {
      this.activeMemory = 1200;
    } else {
      this.activeMemory = Math.max(0, this.activeMemory - deltaTime);
    }

    if (energy < 0.18 && !visual.beatLike) {
      this.lowEnergyTime += deltaTime;
    } else {
      this.lowEnergyTime = 0;
    }

    if (this.lowEnergyTime > 2600) {
      this.phase = "fade";
    } else if (energy < 0.25 && !visual.beatLike) {
      this.phase = "calm";
    } else if (isRising && energy < 0.56) {
      this.phase = "growing";
    } else if (energy >= 0.56 || visual.beatLike || this.activeMemory > 0) {
      this.phase = "active";
    } else if (isDropping) {
      this.phase = "release";
    }

    this.previousEnergy = energy;
    return this.phase;
  }

  getPhase() {
    return this.phase;
  }
}
