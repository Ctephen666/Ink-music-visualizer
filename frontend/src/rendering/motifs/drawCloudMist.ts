import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { seededJitter } from "../utils/random";
import type { SceneMotif } from "./SceneMotif";

export function drawCloudMist(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const s = motif.scale;
  const isHeavy = motif.type === "heavyCloud";
  const blobCount = isHeavy ? 12 : 9;
  const baseAlpha = (isHeavy ? 0.018 : 0.014) + visual.atmosphere * (isHeavy ? 0.05 : 0.038);

  ctx.save();
  ctx.filter = `blur(${isHeavy ? 18 : 15}px)`;

  for (let i = 0; i < blobCount; i += 1) {
    const pulse = 0.94 + Math.sin(motif.age * 0.00038 + motif.seed + i) * 0.07;
    const spread = isHeavy ? 230 : 190;
    const x = motif.x + (seededJitter(motif.seed, i) - 0.5) * spread * s * pulse;
    const y = motif.y + (seededJitter(motif.seed, i + 20) - 0.5) * 54 * s;
    const rx = (38 + seededJitter(motif.seed, i + 40) * (isHeavy ? 96 : 74)) * s * pulse;
    const ry = (9 + seededJitter(motif.seed, i + 60) * (isHeavy ? 24 : 18)) * s * (1.08 - pulse * 0.05);

    const color = i % 3 === 0 ? "245, 243, 236" : i % 3 === 1 ? "232, 229, 220" : "210, 208, 200";
    ctx.fillStyle = `rgba(${color}, ${baseAlpha * (0.55 + seededJitter(motif.seed, i + 80) * 0.45)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (seededJitter(motif.seed, i + 100) - 0.5) * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
