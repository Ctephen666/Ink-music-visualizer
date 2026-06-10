import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawRain(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const count = Number(motif.payload?.count ?? 12);
  const length = 18 + visual.treble * 28;

  ctx.save();
  ctx.strokeStyle = `rgba(${palette.accent}, ${0.06 + visual.treble * 0.12})`;
  ctx.lineWidth = 0.7;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i += 1) {
    const x = motif.x + seededJitter(motif.seed, i) * 90 - 45;
    const y = motif.y + seededJitter(motif.seed, i + 100) * 60 - 30 + motif.age * 0.04;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - length * 0.28, y + length);
    ctx.stroke();
  }
  ctx.restore();
}
