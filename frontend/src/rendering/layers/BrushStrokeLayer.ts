import type { RenderContext, RenderLayer } from "../RenderContext";
import { drawBrushStroke } from "../effects/brush";
import { signedFbm1D } from "../effects/noise";

export class BrushStrokeLayer implements RenderLayer {
  render({ ctx, width, height, elapsedTime, features, config, dynamics, palette, isPlaying }: RenderContext) {
    const speed = (isPlaying ? 1 : 0.35) * (0.2 + config.strokeSpeed * 0.8);
    const t = elapsedTime * 0.00008 * speed;
    const points: Array<{ x: number; y: number }> = [];
    const count = 9;
    const span = width * 0.16;
    const startX = width * (0.12 + ((elapsedTime * 0.00003 + config.strokeSpeed * 0.21) % 0.58));
    const anchorY = height * (0.3 + config.blankRatio * 0.12 + features.mid * 0.12);
    const detail = 0.18 + features.treble * 0.62;

    // 【局部毛笔线】只绘制短笔触，避免出现横贯全屏的频谱式线条。
    for (let index = 0; index < count; index += 1) {
      const u = index / (count - 1);
      const x = startX + u * span;
      const primary = signedFbm1D(u * 2.2 + t, 31.5, 4) * height * 0.045;
      const fine = signedFbm1D(u * 12 + t * 1.8, 62.8, 3) * height * 0.018 * detail;
      const y = anchorY + Math.sin(u * Math.PI * 1.4 + t * 2.5) * height * 0.055 + primary + fine;
      points.push({ x, y });
    }

    ctx.save();
    ctx.globalCompositeOperation = config.theme === "pomo_shanhe" ? "multiply" : "source-over";
    drawBrushStroke(ctx, {
      points,
      color: palette.dark,
      alpha: 0.035 + dynamics.inkAlpha * 0.11,
      width: 2.2 + config.inkDensity * 4.5,
      dryBrush: 0.45 + features.treble * 1.6,
    });
    ctx.restore();
  }
}
