import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawFlower(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, _palette: InkPalette) {
  const x = motif.x + Math.sin(motif.age * 0.002 + motif.seed) * 16;
  const s = motif.scale;
  ctx.save();
  ctx.translate(x, motif.y);
  ctx.rotate(motif.rotation + motif.age * 0.0004);
  ctx.strokeStyle = `rgba(120, 90, 90, ${0.06 + visual.lightness * 0.12})`;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(4 * s, -4 * s, 8 * s, 0);
  ctx.quadraticCurveTo(4 * s, 4 * s, 0, 0);
  ctx.stroke();
  ctx.restore();
}
