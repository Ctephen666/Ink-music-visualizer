import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawBirdGroup(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const count = Number(motif.payload?.count ?? 4);
  const s = motif.scale * 0.78;
  ctx.save();
  ctx.strokeStyle = `rgba(${palette.dark}, ${0.18 + visual.treble * 0.16})`;
  ctx.lineWidth = 0.8;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i += 1) {
    const x = motif.x - i * 14 * s;
    const y = motif.y + Math.sin(motif.age * 0.008 + i) * 3 * s + i * 4;
    const wing = 4 + Math.sin(motif.age * 0.014 + i) * 1.8;
    ctx.beginPath();
    ctx.moveTo(x - wing, y);
    ctx.quadraticCurveTo(x, y - wing * 0.75, x + wing, y);
    ctx.stroke();
  }
  ctx.restore();
}
