import type { FeatureVisualState } from "../FeatureVisualState";
import type { InkPalette } from "../RenderContext";
import { drawBird } from "../motifs/drawBird";
import { drawBirdGroup } from "../motifs/drawBirdGroup";
import { drawBoat } from "../motifs/drawBoat";
import { drawBridgeDetail } from "../motifs/drawBridgeDetail";
import { drawBrushStroke } from "../motifs/drawBrushStroke";
import { drawCloud } from "../motifs/drawCloud";
import { drawCloudMist } from "../motifs/drawCloudMist";
import { drawDistantForest } from "../motifs/drawDistantForest";
import { drawFishShadow } from "../motifs/drawFishShadow";
import { drawFlower } from "../motifs/drawFlower";
import { drawInkSplash } from "../motifs/drawInkSplash";
import { drawLocalRipple } from "../motifs/drawLocalRipple";
import { drawMoonGlow } from "../motifs/drawMoonGlow";
import { drawPineTree } from "../motifs/drawPineTree";
import { drawRain } from "../motifs/drawRain";
import { drawReed } from "../motifs/drawReed";
import { drawTreeShadow } from "../motifs/drawTreeShadow";
import { drawWaterfall } from "../motifs/drawWaterfall";
import { drawWaterRipple } from "../motifs/drawWaterRipple";
import type { SceneMotif } from "../motifs/SceneMotif";

export function drawMotifs(
  ctx: CanvasRenderingContext2D,
  motifs: SceneMotif[],
  visual: FeatureVisualState,
  palette: InkPalette,
) {
  motifs.forEach((motif) => {
    ctx.save();
    ctx.globalAlpha *= motif.alpha;
    if (motif.type === "boat") drawBoat(ctx, motif, visual, palette);
    else if (motif.type === "bird") drawBird(ctx, motif, visual, palette);
    else if (motif.type === "birdGroup") drawBirdGroup(ctx, motif, visual, palette);
    else if (motif.type === "rain") drawRain(ctx, motif, visual, palette);
    else if (motif.type === "cloud") drawCloud(ctx, motif, visual, palette);
    else if (motif.type === "cloudMist" || motif.type === "heavyCloud") drawCloudMist(ctx, motif, visual, palette);
    else if (motif.type === "inkSplash") drawInkSplash(ctx, motif, visual, palette);
    else if (motif.type === "waterRipple") drawWaterRipple(ctx, motif, visual, palette);
    else if (motif.type === "localRipple") drawLocalRipple(ctx, motif, visual, palette);
    else if (motif.type === "moonGlow") drawMoonGlow(ctx, motif, visual, palette);
    else if (motif.type === "flower") drawFlower(ctx, motif, visual, palette);
    else if (motif.type === "treeShadow") drawTreeShadow(ctx, motif, visual, palette);
    else if (motif.type === "pineTree") drawPineTree(ctx, motif, visual, palette);
    else if (motif.type === "fishShadow") drawFishShadow(ctx, motif, visual, palette);
    else if (motif.type === "reed") drawReed(ctx, motif, visual, palette);
    else if (motif.type === "distantForest") drawDistantForest(ctx, motif, visual, palette);
    else if (motif.type === "waterfall") drawWaterfall(ctx, motif, visual, palette);
    else if (motif.type === "brushStroke" || motif.type === "strongBrushStroke" || motif.type === "sharpMountainAccent") drawBrushStroke(ctx, motif, visual, palette);
    else if (motif.type === "bridgeDetail") drawBridgeDetail(ctx, motif, visual, palette);
    ctx.restore();
  });
}
