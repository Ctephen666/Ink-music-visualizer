import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawBird(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const count = Number(motif.payload?.count ?? 3);
  const s = motif.scale;

  ctx.save();
  ctx.strokeStyle = `rgba(${palette.dark}, ${0.24 + visual.treble * 0.24})`;
  ctx.lineWidth = 1;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i += 1) {
    const x = motif.x - i * 16 * s;
    const y = motif.y + Math.sin(motif.age * 0.006 + i) * 4 * s + i * 5;
    const wing = 5 + Math.sin(motif.age * 0.012 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(x - wing, y);
    ctx.quadraticCurveTo(x, y - wing * 0.8, x + wing, y);
    ctx.stroke();
  }
  ctx.restore();
}
