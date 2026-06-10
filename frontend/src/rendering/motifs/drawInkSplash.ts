import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawInkSplash(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const progress = motif.age / motif.life;
  const baseRadius = (18 + visual.bass * 42) * motif.scale * (0.45 + progress * 0.95);

  ctx.save();
  ctx.filter = "blur(6px)";
  ctx.fillStyle = `rgba(30, 36, 30, ${0.018 + visual.heaviness * 0.055})`;
  for (let i = 0; i < 8; i += 1) {
    const angle = seededJitter(motif.seed, i) * Math.PI * 2;
    const distance = seededJitter(motif.seed, i + 30) * baseRadius * 0.9;
    const radius = baseRadius * (0.12 + seededJitter(motif.seed, i + 60) * 0.28);
    ctx.beginPath();
    ctx.ellipse(
      motif.x + Math.cos(angle) * distance,
      motif.y + Math.sin(angle) * distance * 0.55,
      radius,
      radius * (0.55 + seededJitter(motif.seed, i + 80) * 0.5),
      angle,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}
