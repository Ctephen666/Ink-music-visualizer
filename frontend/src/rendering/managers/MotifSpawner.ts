import type { VisualConfig } from "../../types/visual";
import type { FeatureVisualState } from "../FeatureVisualState";
import type { SceneMotif, SceneMotifType } from "../motifs/SceneMotif";
import type { SceneBlueprint, SceneType, WorldPoint, WorldRect } from "../scene/SceneBlueprint";
import { getSceneTemplate, selectSceneType } from "../scene/sceneTemplates";
import { pointOnPath, randomPointInZone, rectToCanvas, worldToCanvas } from "../scene/worldToCanvas";
import type { MotifManager } from "./MotifManager";

interface SpawnContext {
  width: number;
  height: number;
  visual: FeatureVisualState;
  config: VisualConfig;
  currentTime: number;
}

interface MotifSpawnSpec {
  anchorId?: string;
  route?: WorldPoint[];
  zone?: WorldRect;
  parentType?: string;
  routeProgress?: number;
  rotation?: number;
}

const MAX_COUNTS: Partial<Record<SceneMotifType, number>> = {
  boat: 1,
  waterfall: 2,
  birdGroup: 5,
  pineTree: 5,
  treeShadow: 4,
  distantForest: 4,
  cloudMist: 6,
  heavyCloud: 4,
  fishShadow: 5,
  localRipple: 14,
  reed: 5,
  rain: 36,
  moonGlow: 1,
  inkSplash: 3,
  bridgeDetail: 2,
};

const COOLDOWNS: Partial<Record<SceneMotifType, number>> = {
  boat: 8500,
  waterfall: 6200,
  birdGroup: 900,
  pineTree: 4200,
  treeShadow: 3600,
  distantForest: 3600,
  cloudMist: 1800,
  heavyCloud: 2400,
  fishShadow: 900,
  localRipple: 340,
  reed: 3300,
  rain: 220,
  moonGlow: 9000,
  inkSplash: 1200,
  bridgeDetail: 5000,
  brushStroke: 1500,
  flower: 900,
};

const LAYERS: Partial<Record<SceneMotifType, number>> = {
  moonGlow: 1,
  distantForest: 2,
  waterfall: 3,
  pineTree: 4,
  treeShadow: 4,
  bridgeDetail: 4,
  cloudMist: 5,
  heavyCloud: 5,
  localRipple: 6,
  waterRipple: 6,
  fishShadow: 6,
  boat: 7,
  reed: 8,
  flower: 8,
  birdGroup: 9,
  bird: 9,
  rain: 10,
  inkSplash: 10,
};

export class MotifSpawner {
  private lastSpawnAt: Partial<Record<SceneMotifType, number>> = {};
  private sceneType: SceneType | null = null;
  private blueprint: SceneBlueprint | null = null;

  spawn(ctx: SpawnContext, manager: MotifManager, blueprintOverride?: SceneBlueprint) {
    const blueprint = blueprintOverride ?? this.getBlueprint(ctx);
    manager.trimToLimit(Math.floor(16 + ctx.visual.sceneDensity * 28));

    this.spawnAmbientStructure(ctx, manager, blueprint);
    this.spawnRealtimeDetails(ctx, manager, blueprint);
  }

  private getBlueprint({ visual, config }: SpawnContext) {
    const nextType = selectSceneType(config.theme, {
      bass: visual.bass,
      mid: visual.mid,
      treble: visual.treble,
      volume: visual.volume,
      stillness: visual.stillness,
    });

    if (!this.blueprint || this.sceneType !== nextType) {
      this.sceneType = nextType;
      this.blueprint = getSceneTemplate(nextType);
    }

    return this.blueprint;
  }

  private spawnAmbientStructure(ctx: SpawnContext, manager: MotifManager, blueprint: SceneBlueprint) {
    if (this.canSpawn("cloudMist", ctx, manager) && this.allowed(blueprint, "cloudMist") && ctx.visual.atmosphere > 0.32) {
      this.addCloud(ctx, manager, blueprint);
    }

    if (this.canSpawn("distantForest", ctx, manager) && this.allowed(blueprint, "distantForest") && ctx.visual.mid > 0.25) {
      this.addForest(ctx, manager, blueprint, "distantForest");
    }

    if (this.canSpawn("pineTree", ctx, manager) && this.allowed(blueprint, "pineTree") && ctx.visual.lyricism > 0.42) {
      this.addForest(ctx, manager, blueprint, "pineTree");
    }

    if (this.canSpawn("treeShadow", ctx, manager) && this.allowed(blueprint, "treeShadow") && ctx.visual.mid > 0.34) {
      this.addForest(ctx, manager, blueprint, "treeShadow");
    }

    if (this.canSpawn("waterfall", ctx, manager) && this.allowed(blueprint, "waterfall") && (ctx.visual.treble > 0.42 || ctx.visual.mid > 0.38)) {
      this.addWaterfall(ctx, manager, blueprint);
    }

    if (this.canSpawn("boat", ctx, manager) && this.allowed(blueprint, "boat") && ctx.visual.lyricism > 0.42 && ctx.visual.volume < 0.72) {
      this.addBoat(ctx, manager, blueprint);
    }

    if (this.canSpawn("moonGlow", ctx, manager) && this.allowed(blueprint, "moonGlow") && ctx.visual.stillness > 0.62) {
      this.addZoneMotif(ctx, manager, blueprint, "moonGlow", blueprint.composition.blankArea, "sky");
    }
  }

  private spawnRealtimeDetails(ctx: SpawnContext, manager: MotifManager, blueprint: SceneBlueprint) {
    if (this.canSpawn("birdGroup", ctx, manager) && this.allowed(blueprint, "birdGroup") && (ctx.visual.treble > 0.42 || ctx.visual.beatLike)) {
      this.addRouteMotif(ctx, manager, blueprint, "birdGroup", this.pick(blueprint.anchors.birdRoutes, ctx), "sky");
    }

    if (this.canSpawn("localRipple", ctx, manager) && this.allowed(blueprint, "localRipple") && (ctx.visual.waterRippleStrength > 0.2 || ctx.visual.beatLike)) {
      this.addWaterMotif(ctx, manager, blueprint, "localRipple");
    }

    if (this.canSpawn("fishShadow", ctx, manager) && this.allowed(blueprint, "fishShadow") && ctx.visual.waterRippleStrength > 0.24) {
      this.addWaterMotif(ctx, manager, blueprint, "fishShadow");
    }

    if (this.canSpawn("reed", ctx, manager) && this.allowed(blueprint, "reed") && ctx.visual.mid > 0.28) {
      this.addShoreMotif(ctx, manager, blueprint, "reed");
    }

    if (this.canSpawn("rain", ctx, manager) && this.allowed(blueprint, "rain") && ctx.visual.treble > 0.36) {
      this.addZoneMotif(ctx, manager, blueprint, "rain", this.pick(blueprint.anchors.cloudZones, ctx), "sky");
    }

    if (this.canSpawn("bridgeDetail", ctx, manager) && this.allowed(blueprint, "bridgeDetail") && ctx.visual.mid > 0.36) {
      this.addShoreMotif(ctx, manager, blueprint, "bridgeDetail");
    }

    if (this.canSpawn("inkSplash", ctx, manager) && this.allowed(blueprint, "inkSplash") && (ctx.visual.bass > 0.76 || ctx.visual.beatLike)) {
      this.addWaterMotif(ctx, manager, blueprint, "inkSplash");
    }
  }

  private addBoat(ctx: SpawnContext, manager: MotifManager, blueprint: SceneBlueprint) {
    const route = this.pick(blueprint.anchors.boatRoutes, ctx);
    this.addRouteMotif(ctx, manager, blueprint, "boat", route, "water", 0.08 + this.random(ctx, 4) * 0.2);
  }

  private addWaterfall(ctx: SpawnContext, manager: MotifManager, blueprint: SceneBlueprint) {
    const waterfall = blueprint.anchors.waterfall;
    if (!waterfall) return;
    const route = [waterfall.source, waterfall.mouth, pointOnPath(blueprint.anchors.riverPath, 0.14)];
    const source = worldToCanvas(waterfall.source, ctx.width, ctx.height);
    manager.add(this.createMotif(ctx, "waterfall", source, {
      anchorId: waterfall.id,
      route,
      parentType: "waterfall",
      routeProgress: 0,
    }, 0.2 + ctx.visual.treble * 0.34));
    this.markSpawn("waterfall", ctx.currentTime);
  }

  private addCloud(ctx: SpawnContext, manager: MotifManager, blueprint: SceneBlueprint) {
    const zone = this.pick(blueprint.anchors.cloudZones, ctx);
    this.addZoneMotif(ctx, manager, blueprint, blueprint.allowedMotifs.includes("heavyCloud") ? "heavyCloud" : "cloudMist", zone, "cloud");
  }

  private addForest(ctx: SpawnContext, manager: MotifManager, blueprint: SceneBlueprint, type: SceneMotifType) {
    const zones = blueprint.anchors.forestZones.length ? blueprint.anchors.forestZones : blueprint.anchors.shoreZones;
    const zone = this.pick(zones, ctx);
    this.addZoneMotif(ctx, manager, blueprint, type, zone, "mountain");
  }

  private addWaterMotif(ctx: SpawnContext, manager: MotifManager, blueprint: SceneBlueprint, type: SceneMotifType) {
    const zone = this.pick(blueprint.anchors.waterZones, ctx);
    this.addZoneMotif(ctx, manager, blueprint, type, zone, "water");
  }

  private addShoreMotif(ctx: SpawnContext, manager: MotifManager, blueprint: SceneBlueprint, type: SceneMotifType) {
    const zone = this.pick(blueprint.anchors.shoreZones, ctx);
    this.addZoneMotif(ctx, manager, blueprint, type, zone, "shore");
  }

  private addRouteMotif(
    ctx: SpawnContext,
    manager: MotifManager,
    blueprint: SceneBlueprint,
    type: SceneMotifType,
    route: WorldPoint[],
    parentType: string,
    routeProgress = 0,
  ) {
    const start = worldToCanvas(pointOnPath(route, routeProgress), ctx.width, ctx.height);
    manager.add(this.createMotif(ctx, type, start, { route, routeProgress, parentType, anchorId: `${blueprint.sceneType}:${parentType}` }));
    this.markSpawn(type, ctx.currentTime);
  }

  private addZoneMotif(
    ctx: SpawnContext,
    manager: MotifManager,
    blueprint: SceneBlueprint,
    type: SceneMotifType,
    zone: WorldRect,
    parentType: string,
  ) {
    const point = randomPointInZone(zone, () => this.random(ctx, type.length));
    manager.add(this.createMotif(ctx, type, worldToCanvas(point, ctx.width, ctx.height), {
      zone,
      parentType,
      anchorId: `${blueprint.sceneType}:${parentType}`,
    }));
    this.markSpawn(type, ctx.currentTime);
  }

  private createMotif(
    ctx: SpawnContext,
    type: SceneMotifType,
    position: { x: number; y: number },
    spec: MotifSpawnSpec,
    strengthOverride?: number,
  ): SceneMotif {
    const route = spec.route?.map((point) => worldToCanvas(point, ctx.width, ctx.height));
    const zone = spec.zone ? rectToCanvas(spec.zone, ctx.width, ctx.height) : undefined;
    const strength = strengthOverride ?? this.strengthFor(type, ctx.visual);
    const life = this.lifeFor(type, ctx);

    return {
      id: `${type}_${Math.round(ctx.currentTime)}_${Math.round(position.x)}_${Math.round(position.y)}`,
      type,
      x: position.x,
      y: position.y,
      scale: this.scaleFor(type, ctx),
      rotation: spec.rotation ?? (this.random(ctx, 11) - 0.5) * 0.18,
      age: 0,
      life,
      fadeIn: Math.min(1300, life * 0.22),
      fadeOut: Math.min(1800, life * 0.28),
      alpha: 0,
      strength,
      driftX: this.driftXFor(type, ctx),
      driftY: this.driftYFor(type, ctx),
      layer: LAYERS[type] ?? 6,
      seed: ctx.currentTime * 0.01 + position.x * 0.17 + position.y * 0.23,
      anchorId: spec.anchorId,
      route: type === "waterfall" ? undefined : route,
      routeProgress: type === "waterfall" ? undefined : spec.routeProgress,
      zone,
      parentType: spec.parentType,
      payload: {
        anchorId: spec.anchorId,
        parentType: spec.parentType,
        pathPixels: route,
      },
    };
  }

  private allowed(blueprint: SceneBlueprint, type: SceneMotifType) {
    return blueprint.allowedMotifs.includes(type);
  }

  private canSpawn(type: SceneMotifType, ctx: SpawnContext, manager: MotifManager) {
    if (manager.countByType(type) >= (MAX_COUNTS[type] ?? 8)) return false;
    const last = this.lastSpawnAt[type] ?? -Infinity;
    return ctx.currentTime - last >= (COOLDOWNS[type] ?? 1200);
  }

  private markSpawn(type: SceneMotifType, time: number) {
    this.lastSpawnAt[type] = time;
  }

  private pick<T>(items: T[], ctx: SpawnContext): T {
    return items[Math.floor(this.random(ctx, items.length * 13) * items.length)] ?? items[0];
  }

  private random(ctx: SpawnContext, salt: number) {
    const value = Math.sin((ctx.currentTime * 0.001 + salt + this.seedFromTheme(ctx.config.theme)) * 999.17) * 43758.5453;
    return value - Math.floor(value);
  }

  private seedFromTheme(theme: VisualConfig["theme"]) {
    return theme.split("").reduce((seed, char) => seed + char.charCodeAt(0) * 0.013, 17);
  }

  private strengthFor(type: SceneMotifType, visual: FeatureVisualState) {
    if (type === "boat") return 0.28 + visual.lyricism * 0.28;
    if (type === "waterfall") return 0.2 + visual.treble * 0.35;
    if (type === "birdGroup") return 0.22 + visual.lightness * 0.3;
    if (type === "cloudMist" || type === "heavyCloud") return 0.16 + visual.atmosphere * 0.28;
    if (type === "localRipple" || type === "fishShadow") return 0.12 + visual.waterRippleStrength * 0.25;
    if (type === "inkSplash") return 0.08 + visual.tension * 0.18;
    return 0.16 + visual.sceneDensity * 0.28;
  }

  private scaleFor(type: SceneMotifType, ctx: SpawnContext) {
    const r = this.random(ctx, type.length * 29);
    if (type === "cloudMist" || type === "heavyCloud") return 1 + r * 0.9;
    if (type === "boat") return 0.72 + r * 0.38;
    if (type === "birdGroup") return 0.55 + r * 0.55;
    if (type === "waterfall") return 0.75 + r * 0.45;
    return 0.7 + r * 0.6;
  }

  private lifeFor(type: SceneMotifType, ctx: SpawnContext) {
    if (type === "boat") return 6500 + this.random(ctx, 31) * 2500;
    if (type === "cloudMist" || type === "heavyCloud") return 5200 + this.random(ctx, 32) * 3400;
    if (type === "waterfall") return 5500 + this.random(ctx, 33) * 4200;
    if (type === "birdGroup") return 1200 + this.random(ctx, 34) * 1000;
    if (type === "rain") return 900 + this.random(ctx, 35) * 700;
    return 2200 + this.random(ctx, 36) * 5200;
  }

  private driftXFor(type: SceneMotifType, ctx: SpawnContext) {
    if (type === "cloudMist" || type === "heavyCloud") return 0.008 + this.random(ctx, 41) * 0.012;
    if (type === "fishShadow") return (this.random(ctx, 42) - 0.5) * 0.014;
    return 0;
  }

  private driftYFor(type: SceneMotifType, ctx: SpawnContext) {
    if (type === "rain") return 0.07;
    if (type === "fishShadow") return (this.random(ctx, 43) - 0.5) * 0.006;
    return 0;
  }
}
