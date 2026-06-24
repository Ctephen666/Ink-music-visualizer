import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawCloud(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const s = motif.scale;
  const alpha = 0.018 + visual.atmosphere * 0.055;

  ctx.save();
  ctx.filter = "blur(13px)";
  for (let i = 0; i < 10; i += 1) {
    const pulse = 0.94 + Math.sin(motif.age * 0.00032 + motif.seed + i) * 0.06;
    const jx = (seededJitter(motif.seed, i) - 0.5) * 220 * s * pulse;
    const jy = (seededJitter(motif.seed, i + 20) - 0.5) * 42 * s;
    const rx = (42 + seededJitter(motif.seed, i + 40) * 95) * s * pulse;
    const ry = (10 + seededJitter(motif.seed, i + 60) * 24) * s;
    const color = i % 3 === 0 ? "245, 243, 236" : i % 3 === 1 ? "232, 229, 220" : "210, 208, 200";
    ctx.fillStyle = `rgba(${color}, ${alpha * (0.5 + seededJitter(motif.seed, i + 80) * 0.5)})`;
    ctx.beginPath();
    ctx.ellipse(motif.x + jx, motif.y + jy, rx, ry, (seededJitter(motif.seed, i + 100) - 0.5) * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
