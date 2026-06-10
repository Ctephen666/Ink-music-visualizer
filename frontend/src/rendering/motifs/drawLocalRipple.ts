import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawLocalRipple(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const progress = motif.age / motif.life;
  const radius = (18 + visual.waterRippleStrength * 56) * motif.scale * (0.45 + progress);
  ctx.save();
  ctx.strokeStyle = `rgba(${palette.accent}, ${0.03 + visual.waterRippleStrength * 0.06})`;
  ctx.lineWidth = 0.45 + visual.treble * 0.28;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i += 1) {
    const y = motif.y + (i - 1.5) * 7;
    const x0 = motif.x - radius * 0.55 + seededJitter(motif.seed, i) * 10;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo(motif.x, y + Math.sin(motif.age * 0.004 + i) * 3, x0 + radius, y);
    ctx.stroke();
  }
  ctx.restore();
}
