import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawTreeShadow(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  ctx.save();
  ctx.strokeStyle = `rgba(${palette.dark}, ${0.045 + visual.mid * 0.08})`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i += 1) {
    const x = motif.x + i * 8 * motif.scale;
    ctx.beginPath();
    ctx.moveTo(x, motif.y + 42 * motif.scale);
    ctx.bezierCurveTo(x - 18, motif.y + 18, x + 18, motif.y - 18, x + 4, motif.y - 48 * motif.scale);
    ctx.stroke();
  }
  ctx.restore();
}
