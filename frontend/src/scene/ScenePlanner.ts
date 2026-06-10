import { createSceneBlueprint } from "./SceneTemplates";
import type { MusicFeatures, SceneBlueprint, SceneTemplateId } from "./types";

export class ScenePlanner {
  plan(initialFeatures: MusicFeatures): SceneBlueprint {
    return createSceneBlueprint(this.chooseTemplate(initialFeatures));
  }

  private chooseTemplate(features: MusicFeatures): SceneTemplateId {
    const avg = features.avgEnergy ?? 0.36;
    const low = features.lowEnergy ?? 0.3;
    const high = features.highEnergy ?? 0.28;
    const flux = features.flux ?? 0.25;
    const dynamicRange = features.dynamicRange ?? 0.35;
    const centroid = features.spectralCentroid ?? 0.42;
    const tempo = features.tempo ?? 80;

    if (avg > 0.54 && low > 0.48 && dynamicRange > 0.42) {
      return "highMountainWaterfall";
    }
    if (tempo < 75 && avg < 0.42 && centroid < 0.42) {
      return "moonlitEmptyMountain";
    }
    if (high > 0.34 && flux > 0.38 && avg < 0.58) {
      return "mistyJiangnan";
    }
    return "highMountainWaterfall";
  }
}
