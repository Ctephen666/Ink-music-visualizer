import type { InkPalette } from "../RenderContext";
import { drawBrushStroke, drawIrregularInkBlob } from "../effects/brush";
import { hashNoise } from "../effects/noise";
import type { SceneMotif } from "./SceneMotif";

interface MotifPaintContext {
  ctx: CanvasRenderingContext2D;
  motif: SceneMotif;
  palette: InkPalette;
}

export function drawSceneMotif({ ctx, motif, palette }: MotifPaintContext) {
  if (motif.alpha <= 0) {
    return;
  }

  if (motif.type === "boat") {
    drawBoat(ctx, motif, palette);
  } else if (motif.type === "bird") {
    drawBird(ctx, motif, palette);
  } else if (motif.type === "rain") {
    drawRain(ctx, motif, palette);
  } else if (motif.type === "cloud") {
    drawCloud(ctx, motif, palette);
  } else if (motif.type === "inkSplash") {
    drawInkSplash(ctx, motif, palette);
  } else if (motif.type === "waterRipple") {
    drawWaterRipple(ctx, motif, palette);
  } else if (motif.type === "brushStroke") {
    drawBrushMotif(ctx, motif, palette);
  }
}

function drawBoat(ctx: CanvasRenderingContext2D, motif: SceneMotif, palette: InkPalette) {
  const s = motif.scale;
  ctx.save();
  ctx.translate(motif.x, motif.y);
  ctx.rotate(motif.rotation);
  ctx.strokeStyle = `rgba(${palette.dark}, ${motif.alpha * 0.52})`;
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(-34 * s, 0);
  ctx.quadraticCurveTo(0, 13 * s, 39 * s, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4 * s, -2 * s);
  ctx.lineTo(4 * s, -43 * s);
  ctx.lineTo(29 * s, -8 * s);
  ctx.stroke();
  ctx.strokeStyle = `rgba(${palette.accent}, ${motif.alpha * 0.18})`;
  ctx.beginPath();
  ctx.ellipse(4 * s, 8 * s, 52 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawBird(ctx: CanvasRenderingContext2D, motif: SceneMotif, palette: InkPalette) {
  const s = motif.scale;
  const wing = Math.sin(motif.age * 0.006 + motif.seed) * 3 * s;
  ctx.save();
  ctx.translate(motif.x, motif.y);
  ctx.rotate(motif.rotation);
  ctx.strokeStyle = `rgba(${palette.dark}, ${motif.alpha * 0.44})`;
  ctx.lineWidth = 1.1 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-14 * s, wing);
  ctx.quadraticCurveTo(-5 * s, -8 * s, 0, 0);
  ctx.quadraticCurveTo(7 * s, -8 * s, 16 * s, wing * 0.7);
  ctx.stroke();
  ctx.restore();
}

function drawRain(ctx: CanvasRenderingContext2D, motif: SceneMotif, palette: InkPalette) {
  ctx.save();
  ctx.translate(motif.x, motif.y);
  ctx.rotate(-0.42 + motif.rotation);
  ctx.strokeStyle = `rgba(${palette.accent}, ${motif.alpha * 0.28})`;
  ctx.lineWidth = 0.7 * motif.scale;
  for (let i = 0; i < 7; i += 1) {
    const dx = (hashNoise(motif.seed + i) - 0.5) * 54 * motif.scale;
    const dy = i * 8 * motif.scale;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx - 8 * motif.scale, dy + 22 * motif.scale);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCloud(ctx: CanvasRenderingContext2D, motif: SceneMotif, palette: InkPalette) {
  const s = motif.scale;
  ctx.save();
  ctx.translate(motif.x, motif.y);
  ctx.rotate(motif.rotation * 0.35);
  ctx.filter = "blur(8px)";
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i += 1) {
    const y = (i - 1.5) * 8 * s;
    ctx.beginPath();
    ctx.moveTo(-60 * s, y);
    ctx.bezierCurveTo(-26 * s, y - 18 * s, 22 * s, y + 18 * s, 68 * s, y - 4 * s);
    ctx.strokeStyle = `rgba(250, 250, 240, ${motif.alpha * (0.055 + i * 0.012)})`;
    ctx.lineWidth = (14 + i * 4) * s;
    ctx.stroke();
  }
  ctx.filter = "none";
  ctx.strokeStyle = `rgba(${palette.light}, ${motif.alpha * 0.05})`;
  ctx.restore();
}

function drawInkSplash(ctx: CanvasRenderingContext2D, motif: SceneMotif, palette: InkPalette) {
  drawIrregularInkBlob(ctx, {
    x: motif.x,
    y: motif.y,
    radius: 28 * motif.scale * (1 + motif.age / motif.life),
    alpha: motif.alpha * 0.36,
    color: palette.dark,
    seed: motif.seed,
    roughness: 0.46,
  });
}

function drawWaterRipple(ctx: CanvasRenderingContext2D, motif: SceneMotif, palette: InkPalette) {
  const radius = 24 * motif.scale + (motif.age / motif.life) * 96 * motif.scale;
  ctx.save();
  ctx.strokeStyle = `rgba(${palette.accent}, ${motif.alpha * 0.16})`;
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(motif.x, motif.y, radius + i * 16, (radius + i * 16) * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBrushMotif(ctx: CanvasRenderingContext2D, motif: SceneMotif, palette: InkPalette) {
  const points = Array.from({ length: 7 }, (_, index) => {
    const u = index / 6;
    return {
      x: motif.x + (u - 0.5) * 92 * motif.scale,
      y: motif.y + Math.sin(u * Math.PI * 2 + motif.seed) * 18 * motif.scale,
    };
  });
  drawBrushStroke(ctx, {
    points,
    color: palette.dark,
    alpha: motif.alpha * 0.12,
    width: 2.4 * motif.scale,
    dryBrush: 0.8,
  });
}
