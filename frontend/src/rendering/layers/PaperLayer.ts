import type { CanvasSize, RenderContext, RenderLayer } from "../RenderContext";
import { hashNoise } from "../effects/noise";

export class PaperLayer implements RenderLayer {
  private texture: HTMLCanvasElement | null = null;
  private size: CanvasSize = { width: 0, height: 0, dpr: 1 };

  resize(size: CanvasSize) {
    this.size = size;
    this.texture = this.createTexture(size.width, size.height);
  }

  render({ ctx, width, height, config }: RenderContext) {
    if (!this.texture || this.size.width !== width || this.size.height !== height) {
      this.resize({ width, height, dpr: this.size.dpr });
    }

    if (this.texture) {
      ctx.drawImage(this.texture, 0, 0, width, height);
    }

    // 【留白控制】右侧淡洗保留国画构图的呼吸空间，由 VisualConfig.blankRatio 统一控制。
    const blankWash = 0.07 + config.blankRatio * 0.22;
    const wash = ctx.createLinearGradient(width * 0.48, 0, width, 0);
    wash.addColorStop(0, "rgba(248, 244, 232, 0)");
    wash.addColorStop(0.72, `rgba(248, 244, 232, ${blankWash})`);
    wash.addColorStop(1, `rgba(248, 244, 232, ${blankWash * 1.28})`);
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
  }

  private createTexture(width: number, height: number) {
    const texture = document.createElement("canvas");
    texture.width = width;
    texture.height = height;
    const ctx = texture.getContext("2d");
    if (!ctx) {
      return texture;
    }

    ctx.fillStyle = "#e9dfc9";
    ctx.fillRect(0, 0, width, height);

    // 【宣纸颗粒】低透明噪点模拟纸面吸墨的不均匀感。
    const grainCount = Math.floor(width * height * 0.008);
    for (let i = 0; i < grainCount; i += 1) {
      const x = hashNoise(i * 2.13) * width;
      const y = hashNoise(i * 5.71) * height;
      const tone = 178 + hashNoise(i * 11.3) * 48;
      ctx.fillStyle = `rgba(${tone}, ${tone - 8}, ${tone - 24}, ${0.045 + hashNoise(i) * 0.08})`;
      ctx.fillRect(x, y, 1, 1);
    }

    // 【纸纤维】用短而淡的纤维段模拟宣纸，避免形成横向格线。
    for (let i = 0; i < 95; i += 1) {
      const startX = hashNoise(i * 8.8) * width;
      const length = width * (0.08 + hashNoise(i * 12.1) * 0.18);
      const y = hashNoise(i * 3.3) * height;
      const bend = 3 + hashNoise(i * 7.2) * 8;
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.bezierCurveTo(
        startX + length * 0.28,
        y + bend,
        startX + length * 0.66,
        y - bend * 0.7,
        startX + length,
        y,
      );
      ctx.strokeStyle = `rgba(96, 87, 68, ${0.006 + hashNoise(i * 4.9) * 0.014})`;
      ctx.lineWidth = 0.55;
      ctx.stroke();
    }

    for (let i = 0; i < 44; i += 1) {
      const x = hashNoise(i * 9.4) * width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (hashNoise(i) - 0.5) * 90, height);
      ctx.strokeStyle = `rgba(120, 110, 86, ${0.012 + hashNoise(i * 6.5) * 0.018})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }

    // 【边缘暗角】让画面像铺在桌面的宣纸，中心保持明亮。
    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.44,
      Math.min(width, height) * 0.22,
      width * 0.5,
      height * 0.48,
      Math.max(width, height) * 0.72,
    );
    vignette.addColorStop(0, "rgba(96, 82, 54, 0)");
    vignette.addColorStop(1, "rgba(96, 82, 54, 0.16)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    return texture;
  }
}
