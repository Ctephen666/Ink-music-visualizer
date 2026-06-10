import type { RenderContext, RenderLayer } from "../RenderContext";

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

export class WaterLayer implements RenderLayer {
  private ripples: Ripple[] = [];
  private lastSpawn = 0;

  render(context: RenderContext) {
    this.spawnRipple(context);
    this.drawBaseWater(context);
    this.drawTransientRipples(context);
  }

  private spawnRipple({ width, height, elapsedTime, features, config }: RenderContext) {
    if (elapsedTime - this.lastSpawn < 210 || features.treble < 0.26) {
      return;
    }

    this.ripples.push({
      x: width * (0.18 + ((features.treble * 0.37 + elapsedTime * 0.00009) % 0.62)),
      y: height * (0.72 + (features.mid % 0.16)),
      radius: 18 + features.treble * 28,
      alpha: 0.05 + config.waveAmplitude * features.treble * 0.14,
    });
    this.lastSpawn = elapsedTime;
  }

  private drawBaseWater({ ctx, width, height, elapsedTime, features, config, palette, dynamics }: RenderContext) {
    const baseY = height * 0.76;
    const waveCount = 14;
    const strength = 0.25 + dynamics.rippleStrength * 0.65;

    ctx.save();
    ctx.lineCap = "round";
    for (let row = 0; row < waveCount; row += 1) {
      const y = baseY + (row % 5) * height * 0.035 + Math.floor(row / 5) * 9;
      const clusterX = width * (0.14 + ((row * 0.173 + elapsedTime * 0.00003) % 0.7));
      const length = width * (0.06 + ((row * 17) % 7) * 0.008);
      const alpha = Math.min(0.1, 0.03 + config.waveAmplitude * 0.04 + features.treble * 0.03);
      ctx.beginPath();
      for (let x = 0; x <= length; x += 12) {
        const offset =
          Math.sin(x * 0.06 + elapsedTime * 0.00055 + row) * (1.2 + features.treble * 3 * strength);
        if (x === 0) {
          ctx.moveTo(clusterX + x, y + offset);
        } else {
          ctx.lineTo(clusterX + x, y + offset);
        }
      }
      ctx.strokeStyle = `rgba(${palette.accent}, ${alpha})`;
      ctx.lineWidth = 0.4 + ((row * 13) % 5) * 0.1;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTransientRipples({ ctx, deltaTime, config, palette }: RenderContext) {
    this.ripples = this.ripples
      .map((ripple) => ({
        ...ripple,
        radius: ripple.radius + deltaTime * (0.022 + config.waveAmplitude * 0.065),
        alpha: ripple.alpha - deltaTime * 0.00016,
      }))
      .filter((ripple) => ripple.alpha > 0.006);

    ctx.save();
    ctx.strokeStyle = `rgba(${palette.accent}, 0.08)`;
    this.ripples.forEach((ripple) => {
      for (let ring = 0; ring < 3; ring += 1) {
        ctx.beginPath();
        ctx.ellipse(
          ripple.x,
          ripple.y,
          ripple.radius + ring * 18,
          (ripple.radius + ring * 18) * 0.2,
          0,
          0,
          Math.PI * 2,
        );
        ctx.strokeStyle = `rgba(${palette.accent}, ${ripple.alpha * (1 - ring * 0.22)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    });
    ctx.restore();
  }
}
