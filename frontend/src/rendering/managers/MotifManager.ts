import type { FeatureVisualState } from "../FeatureVisualState";
import type { SceneMotif, SceneMotifType } from "../motifs/SceneMotif";
import { clamp01 } from "../utils/easing";

export class MotifManager {
  private motifs: SceneMotif[] = [];

  add(motif: SceneMotif) {
    this.motifs.push(motif);
  }

  update(deltaTime: number, visualState: FeatureVisualState) {
    // 【生命周期】所有意象统一经历渐显、停留、渐隐，位置随 flowSpeed 轻微漂移。
    this.motifs = this.motifs.map((motif) => {
      const age = motif.age + deltaTime;
      const fadeInAlpha = age < motif.fadeIn ? clamp01(age / Math.max(1, motif.fadeIn)) : 1;
      const fadeOutStart = motif.life - motif.fadeOut;
      const fadeOutAlpha =
        age > fadeOutStart ? clamp01(1 - (age - fadeOutStart) / Math.max(1, motif.fadeOut)) : 1;
      const path = motif.route?.length
        ? motif.route
        : Array.isArray(motif.payload?.pathPixels)
        ? (motif.payload.pathPixels as Array<{ x: number; y: number }>)
        : null;
      const nextRouteProgress = motif.route
        ? clamp01((motif.routeProgress ?? 0) + (deltaTime / Math.max(1, motif.life)) * (0.45 + visualState.flowSpeed))
        : motif.routeProgress;
      const pathPoint = path?.length ? this.samplePath(path, motif.route ? nextRouteProgress ?? 0 : clamp01(age / Math.max(1, motif.life))) : null;
      const zonePoint = motif.zone ? this.constrainToZone(motif, visualState, deltaTime) : null;
      const fixedGrowth =
        motif.parentType === "mountain" ||
        motif.parentType === "shore" ||
        motif.parentType === "waterfall";

      return {
        ...motif,
        age,
        routeProgress: nextRouteProgress,
        x: pathPoint
          ? pathPoint.x
          : zonePoint
            ? zonePoint.x
            : fixedGrowth
              ? motif.x + Math.sin(age * 0.0015 + motif.seed) * 0.15
              : motif.x + motif.driftX * deltaTime * (0.45 + visualState.flowSpeed),
        y: pathPoint
          ? pathPoint.y
          : zonePoint
            ? zonePoint.y
            : fixedGrowth
              ? motif.y
              : motif.y + motif.driftY * deltaTime * (0.45 + visualState.flowSpeed),
        alpha: motif.strength * fadeInAlpha * fadeOutAlpha,
      };
    });
    this.removeExpired();
  }

  removeExpired() {
    this.motifs = this.motifs.filter((motif) => motif.age < motif.life && motif.alpha >= 0);
  }

  getAll() {
    return [...this.motifs].sort((a, b) => a.layer - b.layer);
  }

  getByLayer(layer: number) {
    return this.motifs.filter((motif) => motif.layer === layer);
  }

  countByType(type: SceneMotifType) {
    return this.motifs.filter((motif) => motif.type === type).length;
  }

  getTypeCounts() {
    return this.motifs.reduce<Partial<Record<SceneMotifType, number>>>((counts, motif) => {
      counts[motif.type] = (counts[motif.type] ?? 0) + 1;
      return counts;
    }, {});
  }

  trimToLimit(limit: number) {
    if (this.motifs.length <= limit) {
      return;
    }

    this.motifs = [...this.motifs]
      .sort((a, b) => b.alpha - a.alpha)
      .slice(0, limit)
      .sort((a, b) => a.layer - b.layer);
  }

  private samplePath(path: Array<{ x: number; y: number }>, t: number) {
    if (path.length === 1) return path[0];
    const scaled = t * (path.length - 1);
    const index = Math.floor(scaled);
    const nextIndex = Math.min(path.length - 1, index + 1);
    const localT = scaled - index;
    const from = path[index];
    const to = path[nextIndex];
    return {
      x: from.x + (to.x - from.x) * localT,
      y: from.y + (to.y - from.y) * localT,
    };
  }

  private constrainToZone(motif: SceneMotif, visualState: FeatureVisualState, deltaTime: number) {
    if (!motif.zone) return null;
    const driftScale =
      motif.parentType === "cloud"
        ? 0.55 + visualState.flowSpeed
        : motif.parentType === "water"
          ? 0.18 + visualState.waterRippleStrength
          : 0.08;
    const nextX = motif.x + motif.driftX * deltaTime * driftScale;
    const nextY = motif.y + motif.driftY * deltaTime * driftScale;
    return {
      x: Math.min(motif.zone.x + motif.zone.width, Math.max(motif.zone.x, nextX)),
      y: Math.min(motif.zone.y + motif.zone.height, Math.max(motif.zone.y, nextY)),
    };
  }
}
