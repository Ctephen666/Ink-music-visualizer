import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import type { SceneMotif } from "./SceneMotif";

export function drawBoat(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const wobble = Math.sin(motif.age * 0.003 + motif.seed) * visual.bass * 1.8;
  const s = motif.scale;

  ctx.save();
  ctx.translate(motif.x, motif.y + wobble);
  ctx.rotate(motif.rotation + wobble * 0.006);
  ctx.scale(s, s);
  ctx.filter = "blur(0.6px)";
  ctx.strokeStyle = `rgba(${palette.dark}, ${0.12 + visual.lyricism * 0.12})`;
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 【雾中孤舟】用断续淡线和局部帆影表现远舟，避免图标化。
  ctx.beginPath();
  ctx.moveTo(-34, 8);
  ctx.quadraticCurveTo(-8, 17, 28, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-18, 11);
  ctx.quadraticCurveTo(5, 16, 35, 9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.lineTo(-4, -25);
  ctx.moveTo(-2, -22);
  ctx.quadraticCurveTo(10, -6, 19, 5);
  ctx.stroke();

  ctx.globalAlpha *= 0.34;
  ctx.beginPath();
  ctx.moveTo(-42, 18);
  ctx.quadraticCurveTo(-6, 23, 38, 17);
  ctx.stroke();

  const fog = ctx.createRadialGradient(0, 0, 8, 0, 0, 74);
  fog.addColorStop(0, "rgba(232, 229, 220, 0.07)");
  fog.addColorStop(1, "rgba(232, 229, 220, 0)");
  ctx.fillStyle = fog;
  ctx.fillRect(-82, -44, 164, 86);
  ctx.restore();
}
