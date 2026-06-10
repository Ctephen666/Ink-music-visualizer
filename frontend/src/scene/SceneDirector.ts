import { MOTIF_RULES } from "./SpatialRules";
import type { MotifType, MusicFeatures, SceneRuntimeState, SpawnRequest } from "./types";

export class SceneDirector {
  update(state: SceneRuntimeState, features: MusicFeatures, nowMs: number): SpawnRequest[] {
    const requests: SpawnRequest[] = [];
    this.trySpawnFromTimeline(state, features, nowMs, requests);
    this.trySpawnFromRealtimeFeatures(state, features, requests);
    return requests.filter((request) => this.canSpawn(state, request.motifType, nowMs));
  }

  private trySpawnFromTimeline(
    state: SceneRuntimeState,
    features: MusicFeatures,
    nowMs: number,
    out: SpawnRequest[],
  ) {
    const seconds = nowMs / 1000;
    state.blueprint.timelineHints.forEach((hint) => {
      if (!hint.motifType) return;
      const last = state.lastSpawnAt[hint.motifType] ?? -Infinity;
      if (Math.abs(seconds - hint.time) < 0.25 && nowMs - last > 3000) {
        out.push({
          motifType: hint.motifType,
          reason: `timeline:${hint.id}`,
          strength: hint.strength ?? 0.5,
          time: features.time,
          payload: hint.payload,
        });
      }
    });
  }

  private trySpawnFromRealtimeFeatures(
    state: SceneRuntimeState,
    features: MusicFeatures,
    out: SpawnRequest[],
  ) {
    const beatStrength = features.beatStrength ?? 0;
    const low = features.lowEnergy ?? 0;
    const mid = features.midEnergy ?? 0;
    const high = features.highEnergy ?? 0;
    const flux = features.flux ?? 0;
    const sustained = features.sustainedEnergy ?? 0;
    const quietness = features.quietness ?? 0;

    if (features.beat && beatStrength > 0.5) {
      out.push(this.req("localRipple", "beat ripple on river", beatStrength, features));
      if (beatStrength > 0.76) out.push(this.req("birdGroup", "strong beat bird crossing", beatStrength, features));
    }

    if (low > 0.68) {
      out.push(this.req("waterfall", "low energy waterfall strengthen", low, features));
      if (state.blueprint.templateId === "highMountainWaterfall") {
        out.push(this.req("pineTree", "mountain ink deepen", low, features));
      }
    }

    if (mid > 0.38) {
      out.push(this.req("distantForest", "mid energy forest reveal", mid, features));
      out.push(this.req("treeShadow", "mid energy shore shadow", mid, features));
    }

    if (high > 0.5) {
      out.push(this.req("fishShadow", "high frequency fish shadow", high, features));
      out.push(this.req("localRipple", "high frequency local ripple", high, features));
      if (state.blueprint.templateId === "mistyJiangnan") out.push(this.req("rain", "jiangnan high frequency rain", high, features));
    }

    if (flux > 0.52) {
      out.push(this.req("cloudMist", "spectral flux mist flow", flux, features));
      out.push(this.req("birdGroup", "flux bird crossing", flux, features));
    }

    if (sustained > 0.62) {
      out.push(this.req("cloudMist", "sustained mist expansion", sustained, features));
      if (state.blueprint.templateId === "moonlitEmptyMountain") out.push(this.req("moonGlow", "sustained moon glow", sustained, features));
    }

    if (quietness > 0.72) {
      out.push(this.req("localRipple", "quiet water ripple", quietness, features));
      if (state.blueprint.templateId !== "highMountainWaterfall") out.push(this.req("boat", "quiet river boat", quietness, features));
    }
  }

  private req(motifType: MotifType, reason: string, strength: number, features: MusicFeatures): SpawnRequest {
    return { motifType, reason, strength, time: features.time };
  }

  private canSpawn(state: SceneRuntimeState, motifType: MotifType, nowMs: number) {
    const rule = MOTIF_RULES[motifType];
    if (!rule) return false;

    const active = state.activeCounts[motifType] ?? 0;
    const last = state.lastSpawnAt[motifType] ?? -Infinity;
    const cooldown = rule.cooldownMs ?? 1000;
    const maxDensity = rule.maxDensity ?? 999;
    const weight = state.blueprint.motifWeights[motifType] ?? 0.3;

    return active < maxDensity && nowMs - last >= cooldown && weight > 0.15;
  }
}
