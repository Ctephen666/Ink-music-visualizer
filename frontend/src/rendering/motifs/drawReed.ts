import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawReed(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  ctx.save();
  ctx.strokeStyle = `rgba(${palette.mid}, ${0.07 + visual.mid * 0.06})`;
  ctx.lineWidth = 0.7;
  ctx.lineCap = "round";
  const sway = Math.sin(motif.age * 0.0018 + motif.seed) * (2 + visual.volume * 7);
  for (let i = 0; i < 9; i += 1) {
    const x = motif.x + (i - 4) * 7 * motif.scale;
    const h = (38 + seededJitter(motif.seed, i) * 42) * motif.scale;
    ctx.beginPath();
    ctx.moveTo(x, motif.y);
    ctx.quadraticCurveTo(x + sway, motif.y - h * 0.52, x + sway * 1.4, motif.y - h);
    ctx.stroke();
  }
  ctx.restore();
}
