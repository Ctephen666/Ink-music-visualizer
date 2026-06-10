import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawFishShadow(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  ctx.save();
  ctx.translate(motif.x, motif.y);
  ctx.rotate(motif.rotation + Math.sin(motif.age * 0.002 + motif.seed) * 0.12);
  ctx.fillStyle = `rgba(${palette.dark}, ${0.04 + visual.waterRippleStrength * 0.045})`;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18 * motif.scale, 4.5 * motif.scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18 * motif.scale, 0);
  ctx.lineTo(-27 * motif.scale, -5 * motif.scale);
  ctx.lineTo(-25 * motif.scale, 5 * motif.scale);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
