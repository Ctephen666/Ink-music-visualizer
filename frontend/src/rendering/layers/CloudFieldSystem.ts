import type { RenderContext, RenderLayer } from "../RenderContext";
import { clamp01 } from "../effects/easing";
import { hashNoise } from "../effects/noise";
import type { MountainSkeletonLayer } from "../scene/MountainSkeleton";
import type { WorldPoint, WorldRect } from "../scene/SceneBlueprint";

export type CloudLayerKind = "skyClouds" | "mountainMist" | "foregroundHaze";

export interface CloudBlob {
  offsetX: number;
  offsetY: number;
  radiusX: number;
  radiusY: number;
  alpha: number;
  blur: number;
  seed: number;
}

export interface CloudCluster {
  x: number;
  y: number;
  width: number;
  height: number;
  blobs: CloudBlob[];
  blur: number;
  density: number;
  alpha: number;
  driftX: number;
  driftY: number;
  pulseSpeed: number;
  layer: CloudLayerKind;
  seed: number;
}

export interface MistBand {
  anchorMountainId: string;
  yBand: number;
  x: number;
  width: number;
  height: number;
  spread: number;
  density: number;
  alpha: number;
  flowSpeed: number;
  revealStrength: number;
  ridgePath: WorldPoint[];
  footArea: WorldRect;
  blobs: CloudBlob[];
  seed: number;
}

export interface CloudField {
  skyClouds: CloudCluster[];
  mountainMist: MistBand[];
  foregroundHaze: CloudCluster[];
}

const MIST_COLORS = {
  porcelain: "245, 243, 236",
  paperGray: "232, 229, 220",
  paleInk: "210, 208, 200",
  middleInk: "160, 162, 156",
} as const;

const SKY_COLORS = [MIST_COLORS.porcelain, MIST_COLORS.paperGray, MIST_COLORS.paleInk];
const MOUNTAIN_MIST_COLORS = [MIST_COLORS.paperGray, MIST_COLORS.paleInk, MIST_COLORS.middleInk];
const FOREGROUND_HAZE_COLORS = [MIST_COLORS.porcelain, MIST_COLORS.paperGray, MIST_COLORS.paleInk];

export class CloudFieldLayer implements RenderLayer {
  constructor(private kind: CloudLayerKind) {}

  render(context: RenderContext) {
    const field = this.createField(context);

    if (this.kind === "skyClouds") {
      field.skyClouds.forEach((cluster) => this.drawSkyCloudCluster(context, cluster));
      return;
    }

    if (this.kind === "mountainMist") {
      field.mountainMist.forEach((band) => this.drawMountainMistBand(context, band));
      return;
    }

    field.foregroundHaze.forEach((cluster) => this.drawForegroundHaze(context, cluster));
  }

  private createField(context: RenderContext): CloudField {
    return {
      skyClouds: this.createSkyClouds(context),
      mountainMist: this.createMountainMist(context),
      foregroundHaze: this.createForegroundHaze(context),
    };
  }

  private createSkyClouds({ sceneBlueprint, visualState, config }: RenderContext): CloudCluster[] {
    const zones = sceneBlueprint?.anchors.cloudZones ?? [{ x: 0.1, y: 0.16, width: 0.78, height: 0.18 }];
    const volume = visualState?.volume ?? 0;
    const spaciousness = visualState?.spaciousness ?? 0.5;
    const density = 0.38 + volume * 0.2 + config.fogDensity * 0.1;

    return zones.slice(0, 3).map((zone, index) => {
      const skyZone = {
        x: zone.x + zone.width * 0.04,
        y: Math.max(0.08, Math.min(zone.y - zone.height * 0.38, 0.32)),
        width: zone.width * (0.82 + hashNoise(21 + index) * 0.12),
        height: zone.height * (0.56 + hashNoise(27 + index) * 0.18),
      };

      return this.createClusterFromZone(skyZone, {
        layer: "skyClouds",
        seed: 31 + index * 8.7,
        blur: 10 + index * 4,
        density,
        alpha: 0.032 + spaciousness * 0.024,
        driftX: 0.0012 + index * 0.00045,
        driftY: 0.00022,
        pulseSpeed: 0.00013 + index * 0.000018,
        blobCount: 8 + Math.floor(hashNoise(43 + index) * 4),
      });
    });
  }

  private createMountainMist({ mountainSkeleton, visualState, config }: RenderContext): MistBand[] {
    if (!mountainSkeleton) {
      return [];
    }

    const layers: MountainSkeletonLayer[] = [
      mountainSkeleton.layers.farMountain,
      mountainSkeleton.layers.midMountain,
      mountainSkeleton.layers.accentMountain,
      mountainSkeleton.layers.nearMountain,
    ];
    const mid = visualState?.mid ?? 0;
    const volume = visualState?.volume ?? 0;
    const mistAlpha = visualState?.mistAlpha ?? 0;

    return layers
      .filter((layer) => layer.ridgePath.length >= 2)
      .map((layer, index) => {
        const foot = layer.footArea;
        const ridgeMid = this.samplePath(layer.ridgePath, 0.46 + (hashNoise(88 + index) - 0.5) * 0.16);
        const yBand = clamp01(ridgeMid.y * 0.34 + foot.y * 0.66 - foot.height * (0.16 + index * 0.018));

        return {
          anchorMountainId: layer.id,
          yBand,
          x: foot.x + foot.width * 0.5,
          width: foot.width * (0.86 + hashNoise(94 + index) * 0.22),
          height: Math.max(0.035, foot.height * (0.34 + hashNoise(98 + index) * 0.18)),
          spread: 0.72 + layer.mistCover * 0.48,
          density: 0.42 + layer.mistCover * 0.34 + mid * 0.18,
          alpha: (0.04 + mistAlpha * 0.075 + volume * 0.018) * (0.72 + layer.mistCover * 0.46),
          flowSpeed: 0.00042 + index * 0.00009,
          revealStrength: 0.44 + layer.mistCover * 0.34 + config.blankRatio * 0.08,
          ridgePath: layer.ridgePath,
          footArea: foot,
          blobs: this.createBlobs(71 + index * 13.1, 10 + index, "mountainMist"),
          seed: 71 + index * 13.1,
        };
      });
  }

  private createForegroundHaze({ sceneBlueprint, visualState, config }: RenderContext): CloudCluster[] {
    const zones = sceneBlueprint?.anchors.waterZones.length
      ? sceneBlueprint.anchors.waterZones
      : [{ x: 0.12, y: 0.64, width: 0.76, height: 0.22 }];
    const volume = visualState?.volume ?? 0;

    return zones.slice(0, 2).map((zone, index) => {
      const hazeZone = {
        x: Math.max(0.04, zone.x - zone.width * 0.08),
        y: Math.min(0.88, zone.y + zone.height * 0.36),
        width: Math.min(0.92, zone.width * 1.16),
        height: Math.max(0.045, zone.height * 0.26),
      };

      return this.createClusterFromZone(hazeZone, {
        layer: "foregroundHaze",
        seed: 117 + index * 9.3,
        blur: 18 + config.fogDensity * 8,
        density: 0.26 + volume * 0.18,
        alpha: 0.022 + (visualState?.mistAlpha ?? 0) * 0.024,
        driftX: 0.0008,
        driftY: 0.00012,
        pulseSpeed: 0.0001,
        blobCount: 8 + index,
      });
    });
  }

  private createClusterFromZone(
    zone: WorldRect,
    options: {
      layer: CloudLayerKind;
      seed: number;
      blur: number;
      density: number;
      alpha: number;
      driftX: number;
      driftY: number;
      pulseSpeed: number;
      blobCount: number;
    },
  ): CloudCluster {
    return {
      x: zone.x + zone.width * 0.5,
      y: zone.y + zone.height * 0.5,
      width: zone.width,
      height: zone.height,
      blobs: this.createBlobs(options.seed, options.blobCount, options.layer),
      blur: options.blur,
      density: options.density,
      driftX: options.driftX,
      driftY: options.driftY,
      pulseSpeed: options.pulseSpeed,
      alpha: options.alpha,
      layer: options.layer,
      seed: options.seed,
    };
  }

  private createBlobs(seed: number, count: number, layer: CloudLayerKind): CloudBlob[] {
    return Array.from({ length: Math.max(5, Math.min(12, count)) }, (_, index) => {
      const longForm = layer === "mountainMist" || layer === "foregroundHaze";
      return {
        offsetX: (hashNoise(seed + index * 2.31) - 0.5) * (longForm ? 1.16 : 0.92),
        offsetY: (hashNoise(seed + index * 3.17) - 0.5) * (longForm ? 0.7 : 0.88),
        radiusX: (longForm ? 0.2 : 0.16) + hashNoise(seed + index * 5.11) * (longForm ? 0.28 : 0.3),
        radiusY: (longForm ? 0.16 : 0.18) + hashNoise(seed + index * 7.23) * (longForm ? 0.18 : 0.26),
        alpha: 0.38 + hashNoise(seed + index * 11.19) * 0.5,
        blur: (layer === "foregroundHaze" ? 14 : layer === "mountainMist" ? 10 : 8) + hashNoise(seed + index * 17.4) * 12,
        seed: seed + index * 13.7,
      };
    });
  }

  private drawSkyCloudCluster(context: RenderContext, cluster: CloudCluster) {
    const { ctx, width, height, elapsedTime, visualState, config } = context;
    const pulse = this.slowPulse(elapsedTime, cluster.seed, cluster.pulseSpeed);
    const gather = 0.92 + pulse * 0.08 + (visualState?.beatLike ? 0.012 : 0);
    const x = cluster.x * width + Math.sin(elapsedTime * cluster.driftX + cluster.seed) * width * 0.008;
    const y = cluster.y * height + Math.sin(elapsedTime * cluster.driftY + cluster.seed * 0.7) * height * 0.004;
    const alpha = this.layerAlpha(cluster.alpha, cluster.density, pulse, visualState?.volume ?? 0, 0.1);

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    cluster.blobs.forEach((blob, index) => {
      this.drawCloudBlob(context, blob, {
        x,
        y,
        clusterWidth: cluster.width * width * gather,
        clusterHeight: cluster.height * height * (0.92 + pulse * 0.16),
        alpha: alpha * blob.alpha,
        blur: Math.min(22, cluster.blur + blob.blur * 0.34 + config.fogDensity * 3),
        colors: SKY_COLORS,
        colorIndex: index,
        gather,
      });
    });
    ctx.restore();
  }

  private drawMountainMistBand(context: RenderContext, band: MistBand) {
    const { ctx, width, height, elapsedTime, visualState, config } = context;
    const pulse = this.slowPulse(elapsedTime, band.seed, 0.00017);
    const flow = Math.sin(elapsedTime * band.flowSpeed + band.seed) * width * 0.012;
    const bandWidth = band.width * width * band.spread * (0.96 + pulse * 0.08);
    const bandHeight = band.height * height * (0.88 + pulse * 0.18);
    const baseX = band.x * width + flow;
    const baseY = band.yBand * height + Math.sin(elapsedTime * 0.00021 + band.seed) * height * 0.006;
    const audioAlpha = band.alpha * (0.82 + (visualState?.mid ?? 0) * 0.24 + (visualState?.beatLike ? 0.018 : 0));
    const alpha = Math.min(0.14, audioAlpha * band.density * (0.88 + pulse * 0.16));

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    band.blobs.forEach((blob, index) => {
      const ridgePoint = this.samplePath(band.ridgePath, 0.1 + (index / Math.max(1, band.blobs.length - 1)) * 0.8);
      const anchorBiasX = (ridgePoint.x - band.x) * width * band.revealStrength * 0.42;
      const anchorBiasY = (ridgePoint.y - band.yBand) * height * 0.18;

      this.drawCloudBlob(context, blob, {
        x: baseX + anchorBiasX,
        y: baseY + anchorBiasY,
        clusterWidth: bandWidth,
        clusterHeight: bandHeight,
        alpha: alpha * blob.alpha,
        blur: Math.min(26, 10 + blob.blur * 0.5 + config.fogDensity * 5),
        colors: MOUNTAIN_MIST_COLORS,
        colorIndex: index,
        gather: 0.84 + pulse * 0.18,
      });
    });

    this.drawMistVeil(context, band, baseX, baseY, bandWidth, bandHeight, alpha * 0.55);
    ctx.restore();
  }

  private drawForegroundHaze(context: RenderContext, cluster: CloudCluster) {
    const { ctx, width, height, elapsedTime, visualState, config } = context;
    const pulse = this.slowPulse(elapsedTime, cluster.seed, cluster.pulseSpeed);
    const x = cluster.x * width + Math.sin(elapsedTime * cluster.driftX + cluster.seed) * width * 0.006;
    const y = cluster.y * height + Math.sin(elapsedTime * cluster.driftY + cluster.seed * 0.7) * height * 0.003;
    const alpha = Math.min(0.08, this.layerAlpha(cluster.alpha, cluster.density, pulse, visualState?.volume ?? 0, 0.05));

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    cluster.blobs.forEach((blob, index) => {
      this.drawCloudBlob(context, blob, {
        x,
        y,
        clusterWidth: cluster.width * width * (1.02 + pulse * 0.06),
        clusterHeight: cluster.height * height * (0.82 + pulse * 0.1),
        alpha: alpha * blob.alpha * 0.72,
        blur: Math.min(30, cluster.blur + blob.blur * 0.5 + config.fogDensity * 4),
        colors: FOREGROUND_HAZE_COLORS,
        colorIndex: index,
        gather: 0.9 + pulse * 0.1,
      });
    });
    ctx.restore();
  }

  private drawCloudBlob(
    { ctx, elapsedTime }: RenderContext,
    blob: CloudBlob,
    options: {
      x: number;
      y: number;
      clusterWidth: number;
      clusterHeight: number;
      alpha: number;
      blur: number;
      colors: string[];
      colorIndex: number;
      gather: number;
    },
  ) {
    const localPulse = 0.94 + Math.sin(elapsedTime * 0.00022 + blob.seed) * 0.055;
    const blobX = options.x + blob.offsetX * options.clusterWidth * (0.62 + options.gather * 0.18);
    const blobY = options.y + blob.offsetY * options.clusterHeight * 0.68;
    const rx = options.clusterWidth * blob.radiusX * localPulse;
    const ry = options.clusterHeight * blob.radiusY * (1.08 - localPulse * 0.08);
    const color = options.colors[options.colorIndex % options.colors.length];

    ctx.save();
    ctx.filter = `blur(${options.blur}px)`;
    ctx.fillStyle = `rgba(${color}, ${Math.max(0, options.alpha)})`;
    ctx.beginPath();
    ctx.ellipse(blobX, blobY, rx, ry, (hashNoise(blob.seed) - 0.5) * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawMistVeil(
    { ctx, width, height, elapsedTime }: RenderContext,
    band: MistBand,
    x: number,
    y: number,
    bandWidth: number,
    bandHeight: number,
    alpha: number,
  ) {
    const gradient = ctx.createLinearGradient(x - bandWidth * 0.58, y, x + bandWidth * 0.58, y);
    gradient.addColorStop(0, "rgba(232, 229, 220, 0)");
    gradient.addColorStop(0.22, `rgba(232, 229, 220, ${alpha * 0.45})`);
    gradient.addColorStop(0.5, `rgba(210, 208, 200, ${alpha})`);
    gradient.addColorStop(0.78, `rgba(232, 229, 220, ${alpha * 0.38})`);
    gradient.addColorStop(1, "rgba(232, 229, 220, 0)");

    ctx.save();
    ctx.filter = "blur(18px)";
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(
      x + Math.sin(elapsedTime * 0.00018 + band.seed) * width * 0.008,
      y + Math.cos(elapsedTime * 0.00016 + band.seed) * height * 0.004,
      bandWidth * 0.48,
      Math.max(10, bandHeight * 0.42),
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();
  }

  private slowPulse(elapsedTime: number, seed: number, speed: number) {
    return Math.sin(elapsedTime * speed + seed) * 0.5 + 0.5;
  }

  private layerAlpha(baseAlpha: number, density: number, pulse: number, volume: number, volumeBoost: number) {
    return baseAlpha * density * (0.82 + pulse * 0.18) * (0.92 + volume * volumeBoost);
  }

  private samplePath(path: WorldPoint[], t: number): WorldPoint {
    if (path.length <= 1) {
      return path[0] ?? { x: 0.5, y: 0.5 };
    }

    const scaled = clamp01(t) * (path.length - 1);
    const index = Math.floor(scaled);
    const next = Math.min(path.length - 1, index + 1);
    const amount = scaled - index;
    const from = path[index];
    const to = path[next];

    return {
      x: from.x + (to.x - from.x) * amount,
      y: from.y + (to.y - from.y) * amount,
    };
  }
}
