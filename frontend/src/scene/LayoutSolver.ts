import { MOTIF_RULES } from "./SpatialRules";
import { SeededRandom } from "./SeededRandom";
import { createCrossingPath, jitterPoint, samplePath, sampleZone } from "./PathUtils";
import type { MusicFeatures, MotifType, ResolvedMotifPlacement, SceneBlueprint } from "./types";

export class LayoutSolver {
  resolvePlacement(
    motifType: MotifType,
    blueprint: SceneBlueprint,
    features: MusicFeatures,
    rng: SeededRandom,
  ): ResolvedMotifPlacement {
    const rule = MOTIF_RULES[motifType];
    if (!rule) return this.fallbackPlacement(motifType);

    if (rule.attachMode === "path") return this.resolvePathMotif(motifType, blueprint, features, rng);
    if (rule.attachMode === "verticalFlow") return this.resolveWaterfall(motifType, blueprint, features, rng);
    if (rule.attachMode === "slope") return this.resolveSlopeMotif(motifType, blueprint, features, rng);
    return this.resolveFreeMotif(motifType, blueprint, features, rng);
  }

  private resolvePathMotif(
    motifType: MotifType,
    blueprint: SceneBlueprint,
    features: MusicFeatures,
    rng: SeededRandom,
  ): ResolvedMotifPlacement {
    const rule = MOTIF_RULES[motifType];
    const river = blueprint.anchors.riverPath?.path;
    if (!river) return this.resolveFreeMotif(motifType, blueprint, features, rng);

    const t = motifType === "boat" ? rng.range(0.48, 0.9) : rng.range(0.18, 0.95);
    const position = jitterPoint(samplePath(river, t), rng, motifType === "boat" ? 0.012 : 0.04, 0.018);

    return {
      motifType,
      position,
      path: river,
      layer: rule.layer,
      anchorId: "riverPath",
      zoneId: "waterZone",
      scale: this.scaleFromStrength(features, rng, motifType === "boat" ? 0.72 : 0.55, motifType === "boat" ? 1.15 : 1.25),
      opacity: this.opacityFromEnergy(features, 0.32, motifType === "boat" ? 0.58 : 0.72),
      rotation: rng.range(-0.08, 0.08),
      lifeMs: motifType === "boat" ? rng.int(6500, 9000) : this.lifeForMotif(motifType, rng),
      style: { pathT: t, flowDirection: "downstream" },
    };
  }

  private resolveWaterfall(
    motifType: MotifType,
    blueprint: SceneBlueprint,
    features: MusicFeatures,
    rng: SeededRandom,
  ): ResolvedMotifPlacement {
    const rule = MOTIF_RULES[motifType];
    const source = blueprint.anchors.waterSource?.point ?? blueprint.anchors.cliffEdge?.point ?? { x: 0.6, y: 0.38 };
    const river = blueprint.anchors.riverPath?.path;
    const end = river ? samplePath(river, 0.15) : { x: source.x, y: source.y + 0.25 };

    return {
      motifType,
      position: source,
      path: [source, jitterPoint({ x: (source.x + end.x) / 2, y: (source.y + end.y) / 2 }, rng, 0.025, 0.03), end],
      layer: rule.layer,
      anchorId: "waterSource",
      zoneId: "mountainSlope",
      scale: this.scaleFromStrength(features, rng, 0.85, 1.25),
      opacity: this.opacityFromEnergy(features, 0.38, 0.72),
      lifeMs: rng.int(6000, 11000),
      style: { flowStrength: features.lowEnergy ?? features.avgEnergy ?? 0.5 },
    };
  }

  private resolveSlopeMotif(
    motifType: MotifType,
    blueprint: SceneBlueprint,
    features: MusicFeatures,
    rng: SeededRandom,
  ): ResolvedMotifPlacement {
    const rule = MOTIF_RULES[motifType];
    const zone = blueprint.zones.mountainSlope ?? blueprint.zones[rule.preferredZones[0]];
    const position = zone ? sampleZone(zone, blueprint.anchors, rng) : { x: rng.range(0.25, 0.75), y: rng.range(0.35, 0.75) };

    return {
      motifType,
      position,
      layer: rule.layer,
      zoneId: zone?.id,
      scale: this.scaleFromStrength(features, rng, 0.55, 1.08),
      opacity: this.opacityFromEnergy(features, 0.28, 0.62),
      rotation: rng.range(-0.18, 0.18),
      lifeMs: this.lifeForMotif(motifType, rng),
    };
  }

  private resolveFreeMotif(
    motifType: MotifType,
    blueprint: SceneBlueprint,
    features: MusicFeatures,
    rng: SeededRandom,
  ): ResolvedMotifPlacement {
    const rule = MOTIF_RULES[motifType];
    const zoneId = rule.preferredZones.find((id) => blueprint.zones[id]) ?? rule.preferredZones[0];
    const zone = blueprint.zones[zoneId];
    let position = zone ? sampleZone(zone, blueprint.anchors, rng) : { x: rng.range(0.1, 0.9), y: rng.range(0.1, 0.9) };
    let path = undefined;

    if (motifType === "birdGroup" || motifType === "bird") {
      const y = position.y;
      const start = { x: rng.chance(0.5) ? -0.08 : 1.08, y };
      const end = { x: start.x < 0 ? 1.08 : -0.08, y: y + rng.range(-0.05, 0.05) };
      path = createCrossingPath(start, end, rng, 0.055);
      position = start;
    }

    if (motifType === "moonGlow") {
      position = blueprint.anchors.moon?.point ?? position;
    }

    return {
      motifType,
      position,
      path,
      layer: rule.layer,
      zoneId,
      scale: this.scaleFromStrength(features, rng, 0.68, 1.25),
      opacity: this.opacityFromEnergy(features, 0.25, 0.68),
      rotation: rng.range(-0.15, 0.15),
      lifeMs: this.lifeForMotif(motifType, rng),
    };
  }

  private fallbackPlacement(motifType: MotifType): ResolvedMotifPlacement {
    return {
      motifType,
      position: { x: 0.5, y: 0.5 },
      layer: "accent",
      scale: 1,
      opacity: 0.4,
      lifeMs: 5000,
    };
  }

  private scaleFromStrength(features: MusicFeatures, rng: SeededRandom, min: number, max: number) {
    const strength = features.beatStrength ?? features.avgEnergy ?? 0.5;
    return (min + (max - min) * strength) * rng.range(0.9, 1.1);
  }

  private opacityFromEnergy(features: MusicFeatures, min: number, max: number) {
    const energy = features.avgEnergy ?? 0.5;
    return min + (max - min) * energy;
  }

  private lifeForMotif(motifType: MotifType, rng: SeededRandom) {
    if (motifType === "birdGroup" || motifType === "bird") return rng.int(1200, 2200);
    if (motifType === "cloudMist" || motifType === "heavyCloud") return rng.int(5200, 8600);
    if (motifType === "moonGlow") return rng.int(9000, 15000);
    if (motifType === "waterfall") return rng.int(6000, 11000);
    if (motifType === "rain") return rng.int(900, 1600);
    return rng.int(2200, 7200);
  }
}
