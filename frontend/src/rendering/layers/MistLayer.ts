import type { RenderContext, RenderLayer } from "../RenderContext";

export class MistLayer implements RenderLayer {
  render({ ctx, width, height, elapsedTime, features, config, dynamics, isPlaying }: RenderContext) {
    const speed = dynamics.strokeVelocity * (isPlaying ? 1 : 0.32);
    const alphaBase = dynamics.fogAlpha * (0.45 + features.volume * 0.5);
    const bands = 8;

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "blur(10px)";
    ctx.lineCap = "round";

    for (let band = 0; band < bands; band += 1) {
      const y = height * (0.18 + band * 0.09);
      const drift = ((elapsedTime * 0.012 * speed + band * 137) % (width + 320)) - 160;
      const wave = Math.sin(elapsedTime * 0.0005 + band) * (14 + features.volume * 26);
      const alpha = alphaBase * (0.035 + band * 0.004);

      ctx.beginPath();
      ctx.moveTo(drift - 210, y);
      ctx.bezierCurveTo(
        drift + width * 0.16,
        y - 26 - wave,
        drift + width * 0.48,
        y + 18 + wave * 0.7,
        drift + width + 160,
        y + Math.sin(elapsedTime * 0.0008 + band) * 18,
      );
      ctx.strokeStyle = `rgba(232, 229, 220, ${alpha})`;
      ctx.lineWidth = 18 + config.fogDensity * 34 + band * 1.2;
      ctx.stroke();
    }

    ctx.filter = "none";
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
  }
}
