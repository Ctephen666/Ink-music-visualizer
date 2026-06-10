import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawWaterfall(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, _palette: InkPalette) {
  const path = Array.isArray(motif.payload?.pathPixels)
    ? (motif.payload.pathPixels as Array<{ x: number; y: number }>)
    : null;
  const mouth = path?.[path.length - 1] ?? { x: motif.x, y: motif.y + 80 * motif.scale };

  ctx.save();
  ctx.filter = "blur(1.2px)";
  ctx.strokeStyle = `rgba(235, 236, 224, ${0.045 + visual.treble * 0.075})`;
  ctx.lineWidth = 0.45 + visual.treble * 0.35;
  for (let i = 0; i < 9; i += 1) {
    const offset = (i - 3) * 4 * motif.scale + seededJitter(motif.seed, i) * 3;
    ctx.beginPath();
    if (path && path.length >= 2) {
      ctx.moveTo(path[0].x + offset, path[0].y);
      for (let p = 1; p < path.length; p += 1) {
        const point = path[p];
        ctx.lineTo(point.x + offset * (1 - p * 0.12), point.y);
      }
    } else {
      const x = motif.x + offset;
      const length = (54 + seededJitter(motif.seed, i + 10) * 70) * motif.scale;
      ctx.moveTo(x, motif.y);
      ctx.bezierCurveTo(x + 5, motif.y + length * 0.3, x - 4, motif.y + length * 0.65, x + 2, motif.y + length);
    }
    ctx.stroke();
  }

  ctx.filter = "blur(9px)";
  ctx.fillStyle = `rgba(246, 246, 236, ${0.025 + visual.bass * 0.035})`;
  for (let i = 0; i < 4; i += 1) {
    const rx = (22 + seededJitter(motif.seed, i + 30) * 46) * motif.scale;
    const ry = (8 + seededJitter(motif.seed, i + 40) * 16) * motif.scale;
    ctx.beginPath();
    ctx.ellipse(
      mouth.x + (seededJitter(motif.seed, i + 50) - 0.5) * 32 * motif.scale,
      mouth.y + (seededJitter(motif.seed, i + 60) - 0.5) * 12 * motif.scale,
      rx,
      ry,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}
