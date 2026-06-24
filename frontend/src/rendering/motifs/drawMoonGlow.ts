import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawMoonGlow(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, _palette: InkPalette) {
  const radius = 34 * motif.scale;
  ctx.save();
  ctx.filter = "blur(8px)";
  ctx.fillStyle = `rgba(245, 243, 236, ${0.035 + visual.stillness * 0.09})`;
  ctx.beginPath();
  ctx.arc(motif.x, motif.y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
