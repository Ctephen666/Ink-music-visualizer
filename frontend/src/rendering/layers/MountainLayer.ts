import type { RenderContext, RenderLayer } from "../RenderContext";
import type { MountainLayerState, MountainState } from "../managers/MountainStateManager";
import { hashNoise, signedFbm1D } from "../effects/noise";
import type { WorldPoint, WorldRect } from "../scene/SceneBlueprint";
import type { MountainSkeleton } from "../scene/MountainSkeleton";

type RidgeDepth = "far" | "mid" | "near" | "accent";

interface MountainRidge {
  id: string;
  depth: RidgeDepth;
  span: [number, number];
  baseY: number;
  height: number;
  seed: number;
  peaks: number;
  detail: number;
  ridgePath?: WorldPoint[];
  footArea?: WorldRect;
}

interface RidgePoint {
  x: number;
  y: number;
  u: number;
}

const RIDGES: MountainRidge[] = [
  { id: "far-left", depth: "far", span: [0.03, 0.48], baseY: 0.37, height: 0.13, seed: 2.1, peaks: 7, detail: 0.5 },
  { id: "far-right", depth: "far", span: [0.38, 0.96], baseY: 0.4, height: 0.15, seed: 5.8, peaks: 8, detail: 0.52 },

  { id: "mid-left", depth: "mid", span: [0, 0.58], baseY: 0.58, height: 0.26, seed: 12.4, peaks: 10, detail: 0.9 },
  { id: "mid-right", depth: "mid", span: [0.36, 0.99], baseY: 0.6, height: 0.24, seed: 18.1, peaks: 10, detail: 0.86 },

  { id: "accent-left", depth: "accent", span: [0.12, 0.38], baseY: 0.52, height: 0.26, seed: 42.4, peaks: 7, detail: 0.72 },
  { id: "accent-right", depth: "accent", span: [0.58, 0.9], baseY: 0.56, height: 0.28, seed: 45.6, peaks: 8, detail: 0.78 },

  { id: "near-left", depth: "near", span: [0, 0.42], baseY: 0.79, height: 0.34, seed: 24.8, peaks: 11, detail: 1 },
  { id: "near-center", depth: "near", span: [0.22, 0.72], baseY: 0.76, height: 0.36, seed: 28.2, peaks: 12, detail: 1 },
  { id: "near-right", depth: "near", span: [0.58, 0.96], baseY: 0.8, height: 0.3, seed: 31.6, peaks: 9, detail: 0.92 },
];

const FALLBACK_STATE: MountainState = {
  far: { alpha: 0.2, breath: 2, mistCover: 0.48, inkWeight: 0.2, offsetY: 0, edgeFlow: 0.4 },
  mid: { alpha: 0.34, breath: 3.2, mistCover: 0.42, inkWeight: 0.3, offsetY: 0, edgeFlow: 0.8 },
  near: { alpha: 0.22, breath: 3, mistCover: 0.62, inkWeight: 0.28, offsetY: 0, edgeFlow: 1 },
  accent: { alpha: 0, breath: 3, mistCover: 0.75, inkWeight: 0.22, offsetY: 0, edgeFlow: 0.8 },
};

export class MountainLayer implements RenderLayer {
  private depthFilter: Set<RidgeDepth> | null;
  private drawSkyWash: boolean;
  private drawGlobalMist: boolean;

  constructor(depths?: RidgeDepth[], options: { drawSkyWash?: boolean; drawGlobalMist?: boolean } = {}) {
    this.depthFilter = depths?.length ? new Set(depths) : null;
    this.drawSkyWash = options.drawSkyWash ?? true;
    this.drawGlobalMist = options.drawGlobalMist ?? true;
  }

  render(context: RenderContext) {
    const mountainState = context.mountainState ?? FALLBACK_STATE;
    const ridges = this.getRidges(context.mountainSkeleton);

    if (this.drawSkyWash) {
      this.drawDistantSkyWash(context);
    }

    ridges.forEach((ridge) => {
      if (this.depthFilter && !this.depthFilter.has(ridge.depth)) {
        return;
      }

      const layerState = this.layerStateForDepth(mountainState, ridge.depth);
      if (layerState.alpha <= 0.006) {
        return;
      }

      const points = this.createRidgePoints(context, ridge, layerState);
      this.drawUnderWash(context, ridge, points, layerState);
      this.drawMainRidgeLine(context, ridge, points, layerState);
      this.drawContourStrokes(context, ridge, points, layerState);
      this.drawCunStrokes(context, ridge, points, layerState);
      this.drawPineAndRockMarks(context, ridge, points, layerState);
      this.drawRidgeMist(context, ridge, points, layerState);
    });

    if (this.drawGlobalMist) {
      this.drawMountainMist(context, mountainState);
    }
  }

  private getRidges(skeleton?: MountainSkeleton): MountainRidge[] {
    if (!skeleton) {
      return RIDGES;
    }

    const layerMap: Array<[RidgeDepth, keyof MountainSkeleton["layers"], number, number]> = [
      ["far", "farMountain", 0.52, 7],
      ["mid", "midMountain", 0.9, 10],
      ["accent", "accentMountain", 0.75, 8],
      ["near", "nearMountain", 1, 11],
    ];

    return layerMap.map(([depth, key, detail, peaks]) => {
      const layer = skeleton.layers[key];
      const minX = Math.min(...layer.ridgePath.map((point) => point.x));
      const maxX = Math.max(...layer.ridgePath.map((point) => point.x));
      const minY = Math.min(...layer.ridgePath.map((point) => point.y));
      const baseY = layer.footArea.y + layer.footArea.height * 0.34;

      return {
        id: layer.id,
        depth,
        span: [minX, maxX] as [number, number],
        baseY,
        height: Math.max(0.08, baseY - minY),
        seed: 10 + layer.anchorIds.join("").split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) * 0.013,
        peaks,
        detail,
        ridgePath: layer.ridgePath,
        footArea: layer.footArea,
      };
    });
  }

  private createRidgePoints(
    { width, height, elapsedTime }: RenderContext,
    ridge: MountainRidge,
    layerState: MountainLayerState,
  ): RidgePoint[] {
    const points: RidgePoint[] = [];
    const count = ridge.depth === "far" ? 48 : ridge.depth === "accent" ? 56 : ridge.depth === "mid" ? 64 : 78;
    const [left, right] = ridge.span;
    const breathSpeed = ridge.depth === "far" ? 0.00018 : ridge.depth === "near" ? 0.00026 : 0.00022;
    const breathPulse = Math.sin(elapsedTime * breathSpeed + ridge.seed * 0.73) * layerState.breath;

    for (let index = 0; index <= count; index += 1) {
      const u = index / count;
      const skeletonPoint = ridge.ridgePath?.length ? this.pointOnWorldPath(ridge.ridgePath, u) : null;
      const stableX = skeletonPoint?.x ?? left + (right - left) * u;
      const envelope = Math.pow(Math.sin(u * Math.PI), 0.55);
      const peakPulse = Math.pow(
        (Math.sin((u * ridge.peaks + hashNoise(ridge.seed) * 0.5) * Math.PI) + 1) * 0.5,
        2.15,
      );
      const longNoise = signedFbm1D(u * ridge.peaks * 0.58, ridge.seed, 5) * 0.18;
      const rockNoise = signedFbm1D(u * ridge.peaks * 1.85, ridge.seed + 4.7, 3) * 0.08;
      const lift = 0.18 + envelope * (0.48 + peakPulse * 0.35 + longNoise + rockNoise);

      // Course note: the base ridge is deterministic; only this slow edgeFlow term moves over time.
      const edgePhase = elapsedTime * 0.00012;
      const edgeY = signedFbm1D(u * ridge.peaks * 2.35 + edgePhase, ridge.seed + 31.7, 2) * layerState.edgeFlow;
      const edgeX =
        signedFbm1D(u * ridge.peaks * 1.7 + elapsedTime * 0.00008, ridge.seed + 52.3, 2) *
        layerState.edgeFlow *
        0.35;

      points.push({
        x: width * stableX + edgeX,
        y:
          height * (skeletonPoint?.y ?? ridge.baseY - ridge.height * lift) +
          layerState.offsetY -
          breathPulse * (0.25 + envelope * 0.75) +
          edgeY,
        u,
      });
    }

    return points;
  }

  private drawUnderWash(
    { ctx, height, palette, config }: RenderContext,
    ridge: MountainRidge,
    points: RidgePoint[],
    layerState: MountainLayerState,
  ) {
    const color = this.colorForDepth(palette, ridge.depth);
    const alpha = this.visibleAlpha(layerState);
    const bottomY =
      height * (ridge.footArea ? ridge.footArea.y + ridge.footArea.height * 0.72 : ridge.baseY + (ridge.depth === "near" ? 0.085 : 0.055)) +
      layerState.offsetY * 0.35;

    // Thin wash keeps mountain volume without returning to flat filled slabs.
    ctx.save();
    ctx.beginPath();
    this.traceSmoothPath(ctx, points);
    ctx.lineTo(points[points.length - 1].x, bottomY);
    ctx.bezierCurveTo(
      points[Math.floor(points.length * 0.68)].x,
      bottomY + height * 0.015,
      points[Math.floor(points.length * 0.28)].x,
      bottomY + height * 0.018,
      points[0].x,
      bottomY,
    );
    ctx.closePath();

    const wash = ctx.createLinearGradient(0, points[Math.floor(points.length * 0.45)].y, 0, bottomY);
    wash.addColorStop(0, `rgba(${color}, ${alpha * (0.05 + config.inkDensity * 0.018)})`);
    wash.addColorStop(0.52, `rgba(${color}, ${alpha * 0.032})`);
    wash.addColorStop(1, `rgba(${color}, 0.004)`);
    ctx.fillStyle = wash;
    ctx.fill();
    ctx.restore();
  }

  private drawMainRidgeLine(
    { ctx, palette }: RenderContext,
    ridge: MountainRidge,
    points: RidgePoint[],
    layerState: MountainLayerState,
  ) {
    const color = this.colorForDepth(palette, ridge.depth);
    const alpha = this.visibleAlpha(layerState);
    const baseWidth =
      ridge.depth === "far" ? 0.62 : ridge.depth === "accent" ? 0.82 : ridge.depth === "mid" ? 0.95 : 1.18;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = baseWidth + layerState.inkWeight * (ridge.depth === "near" ? 0.58 : 0.34);
    ctx.strokeStyle = `rgba(${color}, ${this.ridgeLineAlpha(ridge.depth, alpha)})`;
    this.strokeBrokenSmoothPath(ctx, points, ridge.seed, ridge.depth === "far" ? 0.58 : ridge.depth === "accent" ? 0.66 : 0.78);
    ctx.restore();
  }

  private drawContourStrokes(
    { ctx, palette, visualState, height, elapsedTime }: RenderContext,
    ridge: MountainRidge,
    points: RidgePoint[],
    layerState: MountainLayerState,
  ) {
    const color = this.colorForDepth(palette, ridge.depth);
    const alpha = this.visibleAlpha(layerState);
    const bands = ridge.depth === "far" ? 3 : ridge.depth === "accent" ? 4 : ridge.depth === "mid" ? 5 : 7;
    const trebleDetail = visualState?.treble ?? 0;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = ridge.depth === "near" ? 0.68 + layerState.inkWeight * 0.18 : 0.5 + layerState.inkWeight * 0.1;

    for (let band = 1; band <= bands; band += 1) {
      const offset = height * ridge.height * (0.08 + band * 0.07);
      const bandPoints = points.map((point) => ({
        x:
          point.x +
          signedFbm1D(point.u * 8 + band + elapsedTime * 0.00008, ridge.seed + 8.3, 2) *
            (3 + layerState.edgeFlow * 0.45),
        y:
          point.y +
          offset +
          signedFbm1D(point.u * 11 + band + elapsedTime * 0.0001, ridge.seed + 13.9, 2) *
            (2 + layerState.edgeFlow * 0.4),
        u: point.u,
      }));

      for (let segment = 0; segment < ridge.peaks; segment += 1) {
        if (hashNoise(ridge.seed + band * 17 + segment * 5.3) < 0.2) {
          continue;
        }

        const start = Math.floor((segment / ridge.peaks) * (bandPoints.length - 1));
        const end = Math.min(
          bandPoints.length - 1,
          start + Math.floor((bandPoints.length / ridge.peaks) * (0.55 + hashNoise(ridge.seed + segment) * 0.6)),
        );
        const segmentPoints = bandPoints.slice(start, Math.max(start + 3, end));
        if (segmentPoints.length < 3) {
          continue;
        }

        const depthScale = ridge.depth === "far" ? 0.48 : ridge.depth === "accent" ? 0.68 : 1;
        const strokeAlpha = (0.016 + alpha * 0.13 + trebleDetail * 0.012) * (1 - band / (bands + 2)) * depthScale;
        ctx.strokeStyle = `rgba(${color}, ${strokeAlpha})`;
        this.strokeSmoothPath(ctx, segmentPoints);
      }
    }

    ctx.restore();
  }

  private drawCunStrokes(
    { ctx, width, height, palette, visualState, features, elapsedTime }: RenderContext,
    ridge: MountainRidge,
    points: RidgePoint[],
    layerState: MountainLayerState,
  ) {
    const color = this.colorForDepth(palette, ridge.depth);
    const alpha = this.visibleAlpha(layerState);
    const count = Math.floor(
      (ridge.depth === "far" ? 14 : ridge.depth === "accent" ? 28 : ridge.depth === "mid" ? 42 : 68) * ridge.detail,
    );
    const detailBoost = 1 + (visualState?.treble ?? 0) * 0.24;
    const bottomY =
      height * (ridge.footArea ? ridge.footArea.y + ridge.footArea.height * 0.66 : ridge.baseY + (ridge.depth === "near" ? 0.07 : 0.045)) +
      layerState.offsetY * 0.35;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (let index = 0; index < count; index += 1) {
      const seed = ridge.seed * 43 + index * 2.71;
      const u = 0.035 + hashNoise(seed) * 0.93;
      const point = this.pointAt(points, u);
      const localDepth = Math.max(12, bottomY - point.y);
      const flow = Math.sin(elapsedTime * 0.00022 + seed) * layerState.edgeFlow * 0.28;
      const startY = point.y + localDepth * (0.14 + hashNoise(seed + 1.7) * 0.42) + flow;
      const length = localDepth * (0.12 + hashNoise(seed + 3.9) * 0.24) * detailBoost;
      const lean = (hashNoise(seed + 6.2) - 0.5) * width * (ridge.span[1] - ridge.span[0]) * 0.045;
      const x = point.x + (hashNoise(seed + 8.5) - 0.5) * width * (ridge.span[1] - ridge.span[0]) * 0.025;
      const endY = Math.min(bottomY, startY + length);
      const depthBoost = ridge.depth === "near" ? features.bass * 0.03 : ridge.depth === "accent" ? features.mid * 0.02 : 0;
      const strokeAlpha = (0.018 + alpha * 0.13 + depthBoost) * (ridge.depth === "far" ? 0.45 : 1);

      ctx.lineWidth =
        ridge.depth === "near"
          ? 0.46 + layerState.inkWeight * 0.82 + hashNoise(seed + 11.4) * 0.28
          : 0.38 + layerState.inkWeight * 0.32 + hashNoise(seed + 11.4) * 0.2;
      ctx.strokeStyle = `rgba(${color}, ${strokeAlpha})`;
      ctx.beginPath();
      ctx.moveTo(x, startY);
      ctx.bezierCurveTo(
        x + lean * 0.22,
        startY + length * 0.28,
        x - lean * 0.16,
        startY + length * 0.62,
        x + lean,
        endY,
      );
      ctx.stroke();

      if (ridge.depth !== "far" && hashNoise(seed + 15.2) > 0.68) {
        this.drawShortSideTexture(ctx, x, startY + length * 0.45, lean, color, strokeAlpha * 0.62, seed);
      }
    }

    ctx.restore();
  }

  private drawShortSideTexture(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    lean: number,
    color: string,
    alpha: number,
    seed: number,
  ) {
    const side = hashNoise(seed + 21.1) > 0.5 ? 1 : -1;
    ctx.save();
    ctx.lineWidth *= 0.72;
    ctx.strokeStyle = `rgba(${color}, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + side * (6 + Math.abs(lean) * 0.12), y - 4, x + side * (13 + hashNoise(seed) * 16), y + 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawPineAndRockMarks(
    { ctx, height, palette, visualState, elapsedTime }: RenderContext,
    ridge: MountainRidge,
    points: RidgePoint[],
    layerState: MountainLayerState,
  ) {
    if (ridge.depth === "far" || ridge.depth === "accent") {
      return;
    }

    const color = ridge.depth === "near" ? palette.dark : palette.mid;
    const alpha = this.visibleAlpha(layerState);
    const count = ridge.depth === "near" ? 16 : 10;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = ridge.depth === "near" ? 0.68 : 0.52;
    ctx.strokeStyle = `rgba(${color}, ${0.03 + alpha * 0.18})`;

    for (let index = 0; index < count; index += 1) {
      const seed = ridge.seed * 73 + index * 4.19;
      if (hashNoise(seed) < 0.26) {
        continue;
      }

      const u = 0.08 + hashNoise(seed + 1.3) * 0.84;
      const point = this.pointAt(points, u);
      const trunk = height * (0.018 + hashNoise(seed + 3.8) * 0.022) * (ridge.depth === "near" ? 1.1 : 0.75);
      const baseY = point.y + height * ridge.height * (0.1 + hashNoise(seed + 5.1) * 0.18);
      const sway = Math.sin(elapsedTime * 0.00018 + seed + (visualState?.volume ?? 0) * 2) * 1.2;

      ctx.beginPath();
      ctx.moveTo(point.x, baseY);
      ctx.lineTo(point.x + sway, baseY - trunk);
      ctx.stroke();

      for (let branch = 0; branch < 3; branch += 1) {
        const by = baseY - trunk * (0.25 + branch * 0.22);
        const spread = trunk * (0.18 + branch * 0.08);
        ctx.beginPath();
        ctx.moveTo(point.x + sway * 0.4, by);
        ctx.lineTo(point.x - spread, by + trunk * 0.11);
        ctx.moveTo(point.x + sway * 0.4, by);
        ctx.lineTo(point.x + spread, by + trunk * 0.1);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private drawRidgeMist(
    { ctx, height }: RenderContext,
    ridge: MountainRidge,
    points: RidgePoint[],
    layerState: MountainLayerState,
  ) {
    const p0 = points[Math.floor(points.length * 0.16)];
    const p1 = points[Math.floor(points.length * 0.84)];
    const mistY =
      height * (ridge.footArea ? ridge.footArea.y + ridge.footArea.height * 0.12 : ridge.baseY - ridge.height * (ridge.depth === "near" ? 0.08 : 0.12)) +
      layerState.offsetY * 0.25;
    const alpha = layerState.mistCover * (ridge.depth === "accent" ? 0.055 : 0.045);

    ctx.save();
    ctx.filter = "blur(11px)";
    ctx.fillStyle = `rgba(250, 248, 236, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse((p0.x + p1.x) / 2, mistY, Math.abs(p1.x - p0.x) * 0.48, height * 0.027, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawMountainMist({ ctx, width, height, elapsedTime, visualState }: RenderContext, mountainState: MountainState) {
    const bands = [
      { y: 0.32, state: mountainState.far, scale: 0.84 },
      { y: 0.46, state: mountainState.mid, scale: 1 },
      { y: 0.6, state: mountainState.accent, scale: 0.95 },
      { y: 0.7, state: mountainState.near, scale: 1.12 },
    ];

    ctx.save();
    ctx.filter = "blur(14px)";
    ctx.globalCompositeOperation = "source-over";

    bands.forEach((band, index) => {
      const y = height * band.y + Math.sin(elapsedTime * 0.00028 + index) * 5;
      const drift = ((elapsedTime * (0.0038 + band.state.edgeFlow * 0.00035) + index * 170) % (width + 260)) - 130;
      const alpha = (0.028 + (visualState?.atmosphere ?? 0.3) * 0.042) * band.state.mistCover * band.scale;
      const gradient = ctx.createLinearGradient(drift - 180, y, drift + width * 0.48, y);
      gradient.addColorStop(0, "rgba(250, 248, 236, 0)");
      gradient.addColorStop(0.46, `rgba(250, 248, 236, ${alpha})`);
      gradient.addColorStop(1, "rgba(250, 248, 236, 0)");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(
        drift + width * (0.2 + index * 0.04),
        y,
        width * (0.18 + index * 0.022),
        18 + index * 5,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    });

    ctx.restore();
  }

  private drawDistantSkyWash({ ctx, width, height, palette, visualState }: RenderContext) {
    ctx.save();
    ctx.filter = "blur(16px)";
    const alpha = 0.022 + (visualState?.spaciousness ?? 0.5) * 0.024;
    ctx.fillStyle = `rgba(${palette.light}, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(width * 0.54, height * 0.29, width * 0.42, height * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private layerStateForDepth(state: MountainState, depth: RidgeDepth) {
    if (depth === "far") {
      return state.far;
    }

    if (depth === "mid") {
      return state.mid;
    }

    if (depth === "accent") {
      return state.accent;
    }

    return state.near;
  }

  private visibleAlpha(layerState: MountainLayerState) {
    return layerState.alpha * (1 - layerState.mistCover * 0.22);
  }

  private ridgeLineAlpha(depth: RidgeDepth, alpha: number) {
    if (depth === "far") {
      return 0.055 + alpha * 0.22;
    }

    if (depth === "accent") {
      return alpha * 0.48;
    }

    if (depth === "mid") {
      return 0.075 + alpha * 0.34;
    }

    return 0.08 + alpha * 0.38;
  }

  private colorForDepth(palette: RenderContext["palette"], depth: RidgeDepth) {
    if (depth === "far") {
      return palette.light;
    }

    if (depth === "near") {
      return palette.dark;
    }

    return palette.mid;
  }

  private pointAt(points: RidgePoint[], t: number) {
    const clamped = Math.max(0, Math.min(1, t));
    const exact = clamped * (points.length - 1);
    const index = Math.floor(exact);
    const next = Math.min(points.length - 1, index + 1);
    const amount = exact - index;
    const a = points[index];
    const b = points[next];

    return {
      x: a.x + (b.x - a.x) * amount,
      y: a.y + (b.y - a.y) * amount,
      u: clamped,
    };
  }

  private pointOnWorldPath(path: WorldPoint[], t: number) {
    if (path.length === 1) {
      return path[0];
    }

    const scaled = Math.max(0, Math.min(1, t)) * (path.length - 1);
    const index = Math.floor(scaled);
    const next = Math.min(path.length - 1, index + 1);
    const localT = scaled - index;
    const a = path[index];
    const b = path[next];

    return {
      x: a.x + (b.x - a.x) * localT,
      y: a.y + (b.y - a.y) * localT,
    };
  }

  private traceSmoothPath(ctx: CanvasRenderingContext2D, points: RidgePoint[]) {
    ctx.moveTo(points[0].x, points[0].y);

    for (let index = 1; index < points.length - 1; index += 1) {
      const current = points[index];
      const next = points[index + 1];
      ctx.quadraticCurveTo(current.x, current.y, (current.x + next.x) / 2, (current.y + next.y) / 2);
    }

    const last = points[points.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  private strokeSmoothPath(ctx: CanvasRenderingContext2D, points: RidgePoint[]) {
    ctx.beginPath();
    this.traceSmoothPath(ctx, points);
    ctx.stroke();
  }

  private strokeBrokenSmoothPath(
    ctx: CanvasRenderingContext2D,
    points: RidgePoint[],
    seed: number,
    coverage: number,
  ) {
    const segments = 12;

    for (let segment = 0; segment < segments; segment += 1) {
      if (hashNoise(seed + segment * 3.7) > coverage) {
        continue;
      }

      const start = Math.floor((segment / segments) * (points.length - 1));
      const end = Math.min(
        points.length - 1,
        start + Math.floor((points.length / segments) * (0.86 + hashNoise(seed + segment) * 0.68)),
      );
      const slice = points.slice(start, Math.max(start + 3, end));

      if (slice.length >= 3) {
        this.strokeSmoothPath(ctx, slice);
      }
    }
  }
}
