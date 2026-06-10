import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawPineTree(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  ctx.save();
  ctx.translate(motif.x, motif.y);
  ctx.strokeStyle = `rgba(${palette.dark}, ${0.07 + visual.lyricism * 0.08})`;
  ctx.lineWidth = 0.9;
  ctx.lineCap = "round";
  const height = 72 * motif.scale;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-5, -height * 0.35, 5, -height * 0.68, 0, -height);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const y = -height * (0.18 + i * 0.09);
    const span = (20 + seededJitter(motif.seed, i) * 24) * motif.scale;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(-span * 0.55, y - 7, -span, y + 4);
    ctx.moveTo(0, y + 2);
    ctx.quadraticCurveTo(span * 0.5, y - 6, span * 0.86, y + 4);
    ctx.stroke();
  }
  ctx.restore();
}
