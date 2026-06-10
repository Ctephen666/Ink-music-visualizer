import type { RenderContext, RenderLayer } from "../RenderContext";
import { drawIrregularInkBlob } from "../effects/brush";
import { easeOutCubic } from "../effects/easing";
import { hashNoise } from "../effects/noise";

interface InkDrop {
  active: boolean;
  x: number;
  y: number;
  age: number;
  life: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  seed: number;
}

const POOL_SIZE = 28;

export class InkDropLayer implements RenderLayer {
  private drops: InkDrop[] = Array.from({ length: POOL_SIZE }, () => this.createDrop());
  private lastSpawn = 0;
  private previousBass = 0;

  render(context: RenderContext) {
    this.spawn(context);
    this.updateAndDraw(context);
    this.previousBass = context.features.bass;
  }

  private createDrop(): InkDrop {
    return {
      active: false,
      x: 0,
      y: 0,
      age: 0,
      life: 1,
      radius: 0,
      maxRadius: 0,
      alpha: 0,
      seed: 0,
    };
  }

  private spawn({ width, height, elapsedTime, features, config }: RenderContext) {
    const bassRise = features.bass - this.previousBass;
    const strongBass = features.bass > 0.58 && bassRise > 0.035;
    if ((!features.beatLike && !strongBass) || elapsedTime - this.lastSpawn < 280) {
      return;
    }

    const drop = this.drops.find((item) => !item.active);
    if (!drop) {
      return;
    }

    const seed = elapsedTime * 0.013 + features.bass * 91;
    drop.active = true;
    drop.x = width * (0.16 + hashNoise(seed) * 0.62);
    drop.y = height * (0.24 + hashNoise(seed + 5.2) * 0.42);
    drop.age = 0;
    drop.life = 2200 + config.diffusionSpeed * 1800 + features.bass * 900;
    drop.radius = 8 + features.bass * 20;
    drop.maxRadius = 76 + config.diffusionSpeed * 150 + features.bass * 80;
    drop.alpha = 0.2 + config.inkDensity * 0.42 + features.bass * 0.12;
    drop.seed = seed;
    this.lastSpawn = elapsedTime;
  }

  private updateAndDraw({ ctx, deltaTime, config, palette }: RenderContext) {
    ctx.save();
    ctx.globalCompositeOperation = config.theme === "pomo_shanhe" ? "multiply" : "source-over";

    this.drops.forEach((drop) => {
      if (!drop.active) {
        return;
      }

      drop.age += deltaTime;
      const progress = Math.min(1, drop.age / drop.life);
      const expansion = easeOutCubic(progress);
      const radius = drop.radius + (drop.maxRadius - drop.radius) * expansion;
      const alpha = drop.alpha * Math.pow(1 - progress, 1.35);

      if (progress >= 1 || alpha < 0.008) {
        drop.active = false;
        return;
      }

      drawIrregularInkBlob(ctx, {
        x: drop.x,
        y: drop.y,
        radius,
        alpha,
        color: palette.dark,
        seed: drop.seed,
        roughness: 0.32 + config.diffusionSpeed * 0.2,
      });
    });

    ctx.restore();
  }
}
