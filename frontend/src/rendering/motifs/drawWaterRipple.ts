import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawWaterRipple(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const progress = motif.age / motif.life;
  const radius = (20 + visual.waterRippleStrength * 90) * motif.scale * (0.4 + progress * 1.3);

  ctx.save();
  ctx.strokeStyle = `rgba(${palette.accent}, ${0.03 + visual.waterRippleStrength * 0.07})`;
  ctx.lineWidth = 0.45 + visual.treble * 0.28;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(motif.x, motif.y, radius + i * 16, (radius + i * 16) * 0.18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
