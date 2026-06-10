import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { drawBrushStroke as drawBrushPath } from "../effects/brush";
import type { SceneMotif } from "./SceneMotif";

export function drawBrushStroke(ctx: CanvasRenderingContext2D, motif: SceneMotif, visual: FeatureVisualState, palette: InkPalette) {
  const points = Array.from({ length: 7 }, (_, index) => {
    const u = index / 6;
    return {
      x: motif.x + (u - 0.5) * 92 * motif.scale,
      y: motif.y + Math.sin(u * Math.PI * 2 + motif.seed) * 18 * motif.scale,
    };
  });
  drawBrushPath(ctx, {
    points,
    color: palette.dark,
    alpha: 0.08 + visual.lyricism * 0.1,
    width: 2.4 * motif.scale,
    dryBrush: 0.8,
  });
}
