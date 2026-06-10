import type { RenderContext, RenderLayer } from "../RenderContext";
import { hashNoise } from "../effects/noise";
import type { WorldRect } from "../scene/SceneBlueprint";

export type CloudLayerKind = "skyClouds" | "mountainMist" | "foregroundHaze";

export interface CloudBlob {
  offsetX: number;
  offsetY: number;
  radiusX: number;
  radiusY: number;
  alpha: number;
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
  driftX: number;
  driftY: number;
  alpha: number;
  layer: CloudLayerKind;
  seed: number;
}

export interface MistBand {
  x: number;
  y: number;
  width: number;
  height: number;
  alpha: number;
  depth: number;
  seed: number;
}

export interface CloudField {
  skyClouds: CloudCluster[];
  mountainMist: CloudCluster[];
  foregroundHaze: CloudCluster[];
}

export class CloudFieldLayer implements RenderLayer {
  constructor(private kind: CloudLayerKind) {}

  render(context: RenderContext) {
    const field = this.createField(context);
    field[this.kind].forEach((cluster) => this.drawCluster(context, cluster));
  }

  private createField(context: RenderContext): CloudField {
    return {
      skyClouds: this.createSkyClouds(context),
      mountainMist: this.createMountainMist(context),
      foregroundHaze: this.createForegroundHaze(context),
    };
  }

  private createSkyClouds({ sceneBlueprint, visualState }: RenderContext): CloudCluster[] {
    const zones = sceneBlueprint?.anchors.cloudZones ?? [{ x: 0.1, y: 0.2, width: 0.78, height: 0.2 }];
    const density = 0.45 + (visualState?.volume ?? 0) * 0.32;

    return zones.slice(0, 3).map((zone, index) =>
      this.createClusterFromZone(zone, {
        layer: "skyClouds",
        seed: 31 + index * 8.7,
        blur: 18 + index * 4,
        density,
        alpha: 0.024 + (visualState?.spaciousness ?? 0.5) * 0.018,
        driftX: 0.004 + index * 0.0015,
        driftY: 0.0008,
        blobCount: 9 + index * 2,
      }),
    );
  }

  private createMountainMist({ mountainSkeleton, visualState }: RenderContext): CloudCluster[] {
    if (!mountainSkeleton) {
      return [];
    }

    const layers = [
      mountainSkeleton.layers.farMountain,
      mountainSkeleton.layers.midMountain,
      mountainSkeleton.layers.accentMountain,
      mountainSkeleton.layers.nearMountain,
    ];

    return layers.map((layer, index) => {
      const zone = {
        x: layer.footArea.x,
        y: Math.max(0.18, layer.footArea.y - layer.footArea.height * 0.2),
        width: layer.footArea.width,
        height: layer.footArea.height * 0.52,
      };
      return this.createClusterFromZone(zone, {
        layer: "mountainMist",
        seed: 71 + index * 13.1,
        blur: 15 + index * 2,
        density: 0.52 + layer.mistCover * 0.4,
        alpha: (0.026 + (visualState?.mistAlpha ?? 0) * 0.05) * (0.65 + layer.mistCover),
        driftX: 0.0025 + index * 0.001,
        driftY: -0.0006,
        blobCount: 10 + index * 2,
      });
    });
  }

  private createForegroundHaze({ sceneBlueprint, visualState }: RenderContext): CloudCluster[] {
    const zones = sceneBlueprint?.anchors.waterZones.length
      ? sceneBlueprint.anchors.waterZones
      : [{ x: 0.12, y: 0.64, width: 0.76, height: 0.22 }];

    return zones.slice(0, 2).map((zone, index) => {
      const hazeZone = {
        x: zone.x,
        y: Math.min(0.9, zone.y + zone.height * 0.44),
        width: zone.width,
        height: zone.height * 0.35,
      };
      return this.createClusterFromZone(hazeZone, {
        layer: "foregroundHaze",
        seed: 117 + index * 9.3,
        blur: 20,
        density: 0.35 + (visualState?.volume ?? 0) * 0.25,
        alpha: 0.016 + (visualState?.mistAlpha ?? 0) * 0.024,
        driftX: 0.002,
        driftY: 0.0004,
        blobCount: 8,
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
      blobCount: number;
    },
  ): CloudCluster {
    const blobs = Array.from({ length: options.blobCount }, (_, index) => ({
      offsetX: (hashNoise(options.seed + index * 2.31) - 0.5) * 0.9,
      offsetY: (hashNoise(options.seed + index * 3.17) - 0.5) * 0.85,
      radiusX: 0.18 + hashNoise(options.seed + index * 5.11) * 0.34,
      radiusY: 0.18 + hashNoise(options.seed + index * 7.23) * 0.3,
      alpha: 0.42 + hashNoise(options.seed + index * 11.19) * 0.58,
      seed: options.seed + index * 13.7,
    }));

    return {
      x: zone.x + zone.width * 0.5,
      y: zone.y + zone.height * 0.5,
      width: zone.width,
      height: zone.height,
      blobs,
      blur: options.blur,
      density: options.density,
      driftX: options.driftX,
      driftY: options.driftY,
      alpha: options.alpha,
      layer: options.layer,
      seed: options.seed,
    };
  }

  private drawCluster({ ctx, width, height, elapsedTime, palette, visualState, config }: RenderContext, cluster: CloudCluster) {
    const breathe = Math.sin(elapsedTime * 0.00022 + cluster.seed) * 0.5 + 0.5;
    const gather = 0.9 + breathe * 0.1 + (visualState?.volume ?? 0) * 0.04;
    const driftX = Math.sin(elapsedTime * cluster.driftX * 0.01 + cluster.seed) * width * 0.018;
    const driftY = Math.sin(elapsedTime * cluster.driftY * 0.018 + cluster.seed * 0.7) * height * 0.01;
    const x = cluster.x * width + driftX;
    const y = cluster.y * height + driftY;
    const clusterWidth = cluster.width * width * gather;
    const clusterHeight = cluster.height * height * (0.9 + breathe * 0.16);
    const density = cluster.density * (0.75 + (visualState?.mistAlpha ?? 0) * 0.42);
    const alpha =
      cluster.alpha *
      density *
      (cluster.layer === "foregroundHaze" ? 0.72 : 1) *
      (0.75 + Math.sin(elapsedTime * 0.00018 + cluster.seed) * 0.12);

    // Course note: natural cloud form comes from many stable blobs, not a single moving ellipse.
    ctx.save();
    ctx.globalCompositeOperation = cluster.layer === "mountainMist" ? "source-over" : "screen";
    ctx.filter = `blur(${cluster.blur + config.fogDensity * 6}px)`;

    cluster.blobs.forEach((blob, index) => {
      const localPulse = 0.92 + Math.sin(elapsedTime * 0.00028 + blob.seed) * 0.06;
      const blobX = x + blob.offsetX * clusterWidth * (0.65 + breathe * 0.18);
      const blobY = y + blob.offsetY * clusterHeight * 0.62;
      const rx = clusterWidth * blob.radiusX * localPulse;
      const ry = clusterHeight * blob.radiusY * (1.08 - breathe * 0.12);
      const color = index % 3 === 0 ? "250, 248, 236" : palette.light;

      ctx.fillStyle = `rgba(${color}, ${alpha * blob.alpha})`;
      ctx.beginPath();
      ctx.ellipse(blobX, blobY, rx, ry, (hashNoise(blob.seed) - 0.5) * 0.12, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }
}
