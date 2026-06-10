import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawDistantForest(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  ctx.save();
  ctx.strokeStyle = `rgba(${palette.mid}, ${0.04 + visual.atmosphere * 0.055})`;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 28; i += 1) {
    const x = motif.x + i * 7 * motif.scale;
    const h = (14 + seededJitter(motif.seed, i) * 36) * motif.scale;
    ctx.beginPath();
    ctx.moveTo(x, motif.y);
    ctx.lineTo(x + (seededJitter(motif.seed, i + 9) - 0.5) * 5, motif.y - h);
    ctx.stroke();
  }
  ctx.restore();
}
