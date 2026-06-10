import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawBridgeDetail(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const s = motif.scale;
  ctx.save();
  ctx.translate(motif.x, motif.y);
  ctx.strokeStyle = `rgba(${palette.mid}, ${0.055 + visual.stillness * 0.08})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-48 * s, 0);
  ctx.quadraticCurveTo(0, -22 * s, 54 * s, 0);
  ctx.stroke();
  ctx.restore();
}
