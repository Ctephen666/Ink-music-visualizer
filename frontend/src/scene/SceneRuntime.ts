import { LayoutSolver } from "./LayoutSolver";
import { SceneDirector } from "./SceneDirector";
import { SeededRandom } from "./SeededRandom";
import type { MotifType, MusicFeatures, ResolvedMotifPlacement, SceneBlueprint, SceneRuntimeState } from "./types";

export class SceneRuntime {
  readonly state: SceneRuntimeState;
  private rng: SeededRandom;
  private director = new SceneDirector();
  private layout = new LayoutSolver();

  constructor(blueprint: SceneBlueprint, seed = 1234) {
    this.state = {
      blueprint,
      activeCounts: {},
      lastSpawnAt: {},
      elapsedMs: 0,
    };
    this.rng = new SeededRandom(seed);
  }

  update(features: MusicFeatures, nowMs: number): ResolvedMotifPlacement[] {
    this.state.elapsedMs = nowMs;
    const requests = this.director.update(this.state, features, nowMs);
    const placements: ResolvedMotifPlacement[] = [];

    requests.forEach((request) => {
      const placement = this.layout.resolvePlacement(request.motifType, this.state.blueprint, features, this.rng);
      placement.opacity *= request.strength;
      placement.style = {
        ...(placement.style ?? {}),
        reason: request.reason,
        payload: request.payload,
      };
      placements.push(placement);
      this.state.activeCounts[request.motifType] = (this.state.activeCounts[request.motifType] ?? 0) + 1;
      this.state.lastSpawnAt[request.motifType] = nowMs;
    });

    return placements;
  }

  syncActiveCounts(counts: Partial<Record<MotifType, number>>) {
    this.state.activeCounts = counts;
  }
}
