import { hashNoise } from "./noise";

export interface InkBlobOptions {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: string;
  seed: number;
  roughness?: number;
}

export interface BrushStrokeOptions {
  points: Array<{ x: number; y: number }>;
  color: string;
  alpha: number;
  width: number;
  dryBrush?: number;
}

export function drawIrregularInkBlob(ctx: CanvasRenderingContext2D, options: InkBlobOptions) {
  const { x, y, radius, alpha, color, seed } = options;
  const roughness = options.roughness ?? 0.26;
  const segments = 30;

  const gradient = ctx.createRadialGradient(x, y, radius * 0.08, x, y, radius * 1.12);
  gradient.addColorStop(0, `rgba(${color}, ${alpha})`);
  gradient.addColorStop(0.42, `rgba(${color}, ${alpha * 0.48})`);
  gradient.addColorStop(0.78, `rgba(${color}, ${alpha * 0.18})`);
  gradient.addColorStop(1, `rgba(${color}, 0)`);

  ctx.save();
  ctx.fillStyle = gradient;
  ctx.beginPath();

  for (let index = 0; index <= segments; index += 1) {
    const angle = (Math.PI * 2 * index) / segments;
    const edgeNoise =
      hashNoise(seed + index * 1.73) * 0.7 + hashNoise(seed * 2.1 + index * 3.11) * 0.3;
    const edgeRadius = radius * (1 - roughness * 0.5 + edgeNoise * roughness);
    const px = x + Math.cos(angle) * edgeRadius;
    const py = y + Math.sin(angle) * edgeRadius * (0.84 + hashNoise(seed + index) * 0.28);

    if (index === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }

  ctx.closePath();
  ctx.fill();

  // 【晕染边】叠加几层不规则边缘，模拟墨在宣纸上的渗化。
  ctx.strokeStyle = `rgba(${color}, ${alpha * 0.16})`;
  for (let ring = 0; ring < 3; ring += 1) {
    ctx.lineWidth = 1 + ring * 1.5;
    ctx.globalAlpha = 0.8 - ring * 0.2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBrushStroke(ctx: CanvasRenderingContext2D, options: BrushStrokeOptions) {
  const { points, color, alpha, width } = options;
  if (points.length < 2) {
    return;
  }

  const dryBrush = options.dryBrush ?? 0.35;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let pass = 0; pass < 4; pass += 1) {
    const passWidth = width * (1 - pass * 0.18);
    ctx.beginPath();
    points.forEach((point, index) => {
      const jitter = pass * dryBrush;
      const px = point.x + Math.sin(index * 1.7 + pass) * jitter;
      const py = point.y + Math.cos(index * 1.3 + pass) * jitter;
      if (index === 0) {
        ctx.moveTo(px, py);
      } else {
        const previous = points[index - 1];
        const cx = (previous.x + px) / 2;
        const cy = (previous.y + py) / 2;
        ctx.quadraticCurveTo(previous.x, previous.y, cx, cy);
      }
    });
    ctx.strokeStyle = `rgba(${color}, ${alpha * (0.5 - pass * 0.08)})`;
    ctx.lineWidth = Math.max(0.8, passWidth);
    ctx.stroke();
  }

  ctx.restore();
}
