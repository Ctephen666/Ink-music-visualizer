import type { AudioFeatures } from "../types/audio";
import type { VisualConfig } from "../types/visual";
import { FeatureEventManager, type InkFeatureEvent } from "./FeatureEventManager";
import { FeatureVisualStateMapper, type FeatureVisualState } from "./FeatureVisualState";
import { InkTrailBuffer } from "./InkTrailBuffer";
import { getThemePalette, type CanvasSize, type RenderContext, type RenderLayer } from "./RenderContext";
import { drawIrregularInkBlob } from "./effects/brush";
import { clamp01 } from "./effects/easing";
import { hashNoise } from "./effects/noise";
import { CloudFieldLayer } from "./layers/CloudFieldSystem";
import { drawMotifs } from "./layers/MotifLayer";
import { MountainLayer } from "./layers/MountainLayer";
import { PaperLayer } from "./layers/PaperLayer";
import { WaterLayer } from "./layers/WaterLayer";
import { MountainStateManager } from "./managers/MountainStateManager";
import { MotifManager } from "./managers/MotifManager";
import { MotifSpawner } from "./managers/MotifSpawner";
import { ScenePhaseManager } from "./managers/ScenePhaseManager";
import type { SceneBlueprint, SceneType } from "./scene/SceneBlueprint";
import { createMountainSkeleton, smoothMountainSkeleton, type MountainSkeleton } from "./scene/MountainSkeleton";
import { getSceneTemplate, selectSceneType } from "./scene/sceneTemplates";

export interface InkRenderFrame {
  ctx: CanvasRenderingContext2D;
  size: CanvasSize;
  deltaTime: number;
  elapsedTime: number;
  features: AudioFeatures;
  config: VisualConfig;
  isPlaying: boolean;
}

export class InkRenderer {
  private baseLayers: RenderLayer[];
  private trailBuffer: InkTrailBuffer;
  private eventManager = new FeatureEventManager();
  private visualStateMapper = new FeatureVisualStateMapper();
  private motifManager = new MotifManager();
  private motifSpawner = new MotifSpawner();
  private scenePhaseManager = new ScenePhaseManager();
  private mountainStateManager = new MountainStateManager();
  private sceneType: SceneType | null = null;
  private sceneBlueprint: SceneBlueprint | null = null;
  private candidateSceneType: SceneType | null = null;
  private candidateSceneSince = 0;
  private lastSceneSwitchAt = 0;
  private mountainSkeleton: MountainSkeleton | null = null;

  constructor() {
    this.baseLayers = [
      new PaperLayer(),
      new CloudFieldLayer("skyClouds"),
      new MountainLayer(["far"], { drawSkyWash: true, drawGlobalMist: false }),
      new CloudFieldLayer("mountainMist"),
      new MountainLayer(["mid", "accent"], { drawSkyWash: false, drawGlobalMist: false }),
      new WaterLayer(),
      new MountainLayer(["near"], { drawSkyWash: false, drawGlobalMist: false }),
      new CloudFieldLayer("foregroundHaze"),
    ];
    this.trailBuffer = new InkTrailBuffer();
  }

  resize(size: CanvasSize) {
    this.baseLayers.forEach((layer) => layer.resize?.(size));
    this.trailBuffer.resize(size);
  }

  render(frame: InkRenderFrame) {
    const { ctx, size, deltaTime, elapsedTime, features, config, isPlaying } = frame;
    const palette = getThemePalette(config.theme);
    const state = this.visualStateMapper.update(features, config, deltaTime);
    const scenePhase = this.scenePhaseManager.update(state, deltaTime);
    const mountainState = this.mountainStateManager.update(state, scenePhase, deltaTime);
    const sceneBlueprint = this.resolveSceneBlueprint(config, state, elapsedTime);
    const targetMountainSkeleton = createMountainSkeleton(sceneBlueprint, mountainState);
    this.mountainSkeleton = smoothMountainSkeleton(this.mountainSkeleton, targetMountainSkeleton, deltaTime);
    const mountainSkeleton = this.mountainSkeleton;
    const dynamics = {
      inkAlpha: state.inkAlpha,
      mountainLift: state.mountainBreath,
      rippleStrength: state.waterRipple,
      fogAlpha: state.mistAlpha,
      strokeVelocity: state.flowSpeed,
    };

    const context: RenderContext = {
      ctx,
      width: size.width,
      height: size.height,
      dpr: size.dpr,
      deltaTime,
      elapsedTime,
      features: state.smoothedFeatures,
      config,
      dynamics,
      visualState: state,
      scenePhase,
      sceneBlueprint,
      mountainSkeleton,
      mountainState,
      palette,
      isPlaying,
    };

    // 【主画布】每帧完整重绘静态纸张和稳定山体，避免基础山水被残影污染。
    ctx.clearRect(0, 0, size.width, size.height);
    this.baseLayers.forEach((layer) => layer.render(context));
    this.drawStaticThemeDetails(context);

    // 【残影画布】旧的音频墨痕缓慢漂移和衰减，新事件继续写入同一缓冲层。
    const flowX = -deltaTime * (0.006 + state.flowSpeed * 0.018);
    const flowY = deltaTime * (0.0015 + state.flowSpeed * 0.004);
    const decay = Math.pow(0.982 - state.splashProbability * 0.004, deltaTime / 16.67);
    this.trailBuffer.fadeAndFlow(flowX, flowY, decay);

    const events = this.eventManager.update({
      width: size.width,
      height: size.height,
      deltaTime,
      elapsedTime,
      features,
      config,
    });
    this.motifSpawner.spawn({
      width: size.width,
      height: size.height,
      currentTime: elapsedTime,
      visual: state,
      config,
    }, this.motifManager, sceneBlueprint);
    this.motifManager.update(deltaTime, state);
    const motifs = this.motifManager.getAll();

    const trailCtx = this.trailBuffer.getContext();
    drawMotifs(trailCtx, motifs, state, palette);
    this.drawFeatureEvents(trailCtx, context, state, events);

    ctx.save();
    ctx.globalCompositeOperation = config.theme === "pomo_shanhe" ? "multiply" : "source-over";
    ctx.drawImage(this.trailBuffer.getCanvas(), 0, 0, size.width, size.height);
    ctx.restore();
  }

  private resolveSceneBlueprint(config: VisualConfig, state: FeatureVisualState, elapsedTime: number) {
    const nextType = selectSceneType(config.theme, {
      bass: state.bass,
      mid: state.mid,
      treble: state.treble,
      volume: state.volume,
      stillness: state.stillness,
    });

    if (!this.sceneBlueprint || !this.sceneType) {
      this.sceneType = nextType;
      this.sceneBlueprint = getSceneTemplate(nextType);
      this.lastSceneSwitchAt = elapsedTime;
      return this.sceneBlueprint;
    }

    if (this.sceneType === nextType) {
      this.candidateSceneType = null;
      this.candidateSceneSince = elapsedTime;
      return this.sceneBlueprint;
    }

    if (this.candidateSceneType !== nextType) {
      this.candidateSceneType = nextType;
      this.candidateSceneSince = elapsedTime;
      return this.sceneBlueprint;
    }

    const themeLockedScene = config.theme !== "shan_shui_zen";
    const holdTime = themeLockedScene ? 900 : 4200;
    const minSwitchInterval = themeLockedScene ? 1200 : 9500;
    const candidateStable = elapsedTime - this.candidateSceneSince >= holdTime;
    const intervalPassed = elapsedTime - this.lastSceneSwitchAt >= minSwitchInterval;

    if (candidateStable && intervalPassed) {
      this.sceneType = nextType;
      this.sceneBlueprint = getSceneTemplate(nextType);
      this.lastSceneSwitchAt = elapsedTime;
      this.candidateSceneType = null;
    }

    return this.sceneBlueprint;
  }

  private drawFeatureEvents(
    ctx: CanvasRenderingContext2D,
    context: RenderContext,
    state: FeatureVisualState,
    events: InkFeatureEvent[],
  ) {
    events.forEach((event) => {
      if (event.type === "bass_drop") {
        this.drawBassDrop(ctx, context, state, event);
      } else {
        this.drawTrebleRipple(ctx, context, state, event);
      }
    });
  }

  private drawBassDrop(
    ctx: CanvasRenderingContext2D,
    { config, palette }: RenderContext,
    state: FeatureVisualState,
    event: InkFeatureEvent,
  ) {
    const progress = clamp01(event.age / event.life);
    const themeMultiplier =
      config.theme === "pomo_shanhe" ? 0.58 : config.theme === "xianxia_cloud" ? 0.4 : 0.32;
    const radius = (event.radius + progress * (46 + config.diffusionSpeed * 72) * event.strength) * 0.55;
    const alpha =
      (0.035 + state.inkAlpha * 0.12) * event.strength * themeMultiplier * Math.pow(1 - progress, 1.35);

    ctx.save();
    ctx.filter = `blur(${2.5 + config.diffusionSpeed * 3.5}px)`;
    for (let blob = 0; blob < 3; blob += 1) {
      const seed = event.seed + blob * 7.3;
      const offset = radius * 0.18;
      drawIrregularInkBlob(ctx, {
        x: event.x + (hashNoise(seed) - 0.5) * offset,
        y: event.y + (hashNoise(seed + 2.1) - 0.5) * offset,
        radius: radius * (0.68 + hashNoise(seed + 4.4) * 0.36),
        alpha: alpha * (0.9 - blob * 0.14),
        color: "34, 34, 31",
        seed,
        roughness: 0.32 + config.diffusionSpeed * 0.24,
      });
    }
    ctx.filter = "none";

    if (config.theme === "pomo_shanhe" && state.splashProbability > 0.45) {
      ctx.fillStyle = `rgba(34, 34, 31, ${alpha * 0.22})`;
      for (let i = 0; i < 6; i += 1) {
        const angle = hashNoise(event.seed + i * 3.4) * Math.PI * 2;
        const distance = radius * (0.36 + hashNoise(event.seed + i * 5.1) * 0.72);
        ctx.beginPath();
        ctx.ellipse(
          event.x + Math.cos(angle) * distance,
          event.y + Math.sin(angle) * distance * 0.78,
          1.4 + hashNoise(event.seed + i) * 6,
          1 + hashNoise(event.seed + i + 1) * 4,
          angle,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawTrebleRipple(
    ctx: CanvasRenderingContext2D,
    { config, palette }: RenderContext,
    state: FeatureVisualState,
    event: InkFeatureEvent,
  ) {
    const progress = clamp01(event.age / event.life);
    const radius = event.radius + progress * (90 + config.waveAmplitude * 90);
    const alpha = (0.03 + state.waterRipple * 0.06) * event.strength * Math.pow(1 - progress, 1.4);

    ctx.save();
    ctx.lineWidth = 0.55;
    for (let ring = 0; ring < 4; ring += 1) {
      ctx.beginPath();
      const ringRadius = radius + ring * 17;
      ctx.ellipse(event.x, event.y, ringRadius, ringRadius * 0.2, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${palette.accent}, ${alpha * (1 - ring * 0.18)})`;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDynamicMist(
    ctx: CanvasRenderingContext2D,
    { width, height, elapsedTime, config, palette, isPlaying }: RenderContext,
    state: FeatureVisualState,
  ) {
    const speed = (isPlaying ? 1 : 0.32) * state.flowSpeed;
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "blur(12px)";
    ctx.lineCap = "round";

    for (let band = 0; band < 6; band += 1) {
      const y = height * (0.2 + band * 0.105);
      const drift = ((elapsedTime * 0.011 * speed + band * 151) % (width + 300)) - 150;
      const lift = Math.sin(elapsedTime * 0.00045 + band) * (12 + state.smoothedFeatures.volume * 22);
      const alpha = state.mistAlpha * (0.018 + band * 0.003);

      ctx.beginPath();
      ctx.moveTo(drift - 220, y);
      ctx.bezierCurveTo(
        drift + width * 0.16,
        y - 22 - lift,
        drift + width * 0.52,
        y + 22 + lift * 0.65,
        drift + width + 160,
        y + Math.sin(elapsedTime * 0.0007 + band) * 16,
      );
      ctx.strokeStyle = `rgba(232, 229, 220, ${alpha})`;
      ctx.lineWidth = 16 + config.fogDensity * 32;
      ctx.stroke();
    }

    ctx.filter = "none";
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = `rgba(${palette.light}, ${state.mistAlpha * 0.012})`;
    ctx.restore();
  }

  private drawStaticThemeDetails({ ctx, width, height, config }: RenderContext) {
    if (config.mainElements.includes("light")) {
      const gradient = ctx.createRadialGradient(
        width * 0.7,
        height * 0.23,
        10,
        width * 0.7,
        height * 0.23,
        width * 0.25,
      );
      gradient.addColorStop(0, "rgba(245, 243, 236, 0.08)");
      gradient.addColorStop(1, "rgba(245, 243, 236, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  }
}
