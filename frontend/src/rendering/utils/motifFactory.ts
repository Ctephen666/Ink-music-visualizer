import type { VisualTheme } from "../../types/visual";
import type { SceneMotif, SceneMotifType } from "../motifs/SceneMotif";
import { makeId, randomRange } from "./random";

type CreateOptions = {
  width: number;
  height: number;
  strength: number;
  theme: VisualTheme;
};

function baseMotif(type: SceneMotifType, options: CreateOptions): SceneMotif {
  return {
    id: makeId(type),
    type,
    x: options.width * 0.5,
    y: options.height * 0.5,
    scale: 1,
    rotation: 0,
    age: 0,
    life: 2000,
    fadeIn: 300,
    fadeOut: 600,
    alpha: 0,
    strength: options.strength,
    driftX: 0,
    driftY: 0,
    layer: 2,
    seed: Math.random() * 10000,
  };
}

export function createBoat(options: CreateOptions): SceneMotif {
  const motif = baseMotif("boat", options);
  motif.x = randomRange(options.width * 0.08, options.width * 0.35);
  motif.y = randomRange(options.height * 0.67, options.height * 0.79);
  motif.scale = randomRange(0.75, 1.25);
  motif.life = randomRange(5600, 8300);
  motif.fadeIn = 1200;
  motif.fadeOut = 1800;
  motif.driftX = randomRange(0.01, 0.028);
  motif.driftY = randomRange(-0.002, 0.004);
  motif.layer = 3;
  return motif;
}

export function createBird(options: CreateOptions): SceneMotif {
  const motif = baseMotif("bird", options);
  motif.x = randomRange(options.width * 0.04, options.width * 0.25);
  motif.y = randomRange(options.height * 0.16, options.height * 0.42);
  motif.scale = randomRange(0.55, 1.15);
  motif.life = randomRange(1100, 1900);
  motif.fadeIn = 160;
  motif.fadeOut = 440;
  motif.driftX = randomRange(0.06, 0.14);
  motif.driftY = randomRange(-0.016, 0.012);
  motif.layer = 2;
  motif.payload = { count: Math.floor(randomRange(2, 5)) };
  return motif;
}

export function createRain(options: CreateOptions): SceneMotif {
  const motif = baseMotif("rain", options);
  motif.x = randomRange(0, options.width);
  motif.y = randomRange(options.height * 0.08, options.height * 0.72);
  motif.scale = randomRange(0.8, 1.4);
  motif.life = randomRange(850, 1550);
  motif.fadeIn = 90;
  motif.fadeOut = 280;
  motif.driftX = randomRange(-0.02, -0.008);
  motif.driftY = randomRange(0.055, 0.105);
  motif.layer = 5;
  motif.payload = { count: Math.floor(randomRange(8, 20)) };
  return motif;
}

export function createCloud(options: CreateOptions): SceneMotif {
  const motif = baseMotif("cloud", options);
  motif.x = randomRange(options.width * 0.05, options.width * 0.8);
  motif.y = randomRange(options.height * 0.22, options.height * 0.56);
  motif.scale = randomRange(0.8, 1.65);
  motif.life = randomRange(5000, 7600);
  motif.fadeIn = 1000;
  motif.fadeOut = 1650;
  motif.driftX = randomRange(-0.006, 0.018);
  motif.driftY = randomRange(-0.002, 0.002);
  motif.layer = 1;
  return motif;
}

export function createInkSplash(options: CreateOptions): SceneMotif {
  const motif = baseMotif("inkSplash", options);
  const edge = Math.random() > 0.5;
  motif.x = edge
    ? randomRange(options.width * 0.08, options.width * 0.24)
    : randomRange(options.width * 0.68, options.width * 0.9);
  if (Math.random() > 0.45) {
    motif.x = randomRange(options.width * 0.18, options.width * 0.82);
  }
  motif.y = randomRange(options.height * 0.56, options.height * 0.78);
  motif.scale = randomRange(0.45, 0.9);
  motif.life = randomRange(1500, 2400);
  motif.fadeIn = 120;
  motif.fadeOut = 1200;
  motif.layer = 4;
  return motif;
}

export function createWaterRipple(options: CreateOptions): SceneMotif {
  const motif = baseMotif("waterRipple", options);
  motif.x = randomRange(options.width * 0.15, options.width * 0.85);
  motif.y = randomRange(options.height * 0.64, options.height * 0.84);
  motif.scale = randomRange(0.8, 1.5);
  motif.life = randomRange(1200, 2200);
  motif.fadeIn = 120;
  motif.fadeOut = 900;
  motif.layer = 3;
  return motif;
}

export function createLocalRipple(options: CreateOptions): SceneMotif {
  const motif = createWaterRipple(options);
  motif.type = "localRipple";
  motif.scale = randomRange(0.55, 1.05);
  motif.life = randomRange(900, 1600);
  motif.strength *= 0.72;
  return motif;
}

export function createMoonGlow(options: CreateOptions): SceneMotif {
  const motif = baseMotif("moonGlow", options);
  motif.x = randomRange(options.width * 0.62, options.width * 0.82);
  motif.y = randomRange(options.height * 0.12, options.height * 0.25);
  motif.scale = randomRange(0.8, 1.25);
  motif.life = randomRange(7000, 9500);
  motif.fadeIn = 1800;
  motif.fadeOut = 2200;
  motif.layer = 0;
  return motif;
}

export function createFlower(options: CreateOptions): SceneMotif {
  const motif = baseMotif("flower", options);
  motif.x = randomRange(options.width * 0.2, options.width * 0.9);
  motif.y = randomRange(options.height * 0.04, options.height * 0.35);
  motif.scale = randomRange(0.5, 1.0);
  motif.life = randomRange(2600, 4300);
  motif.fadeIn = 280;
  motif.fadeOut = 1200;
  motif.driftX = randomRange(-0.012, 0.01);
  motif.driftY = randomRange(0.012, 0.034);
  motif.layer = 5;
  return motif;
}

export function createTreeShadow(options: CreateOptions): SceneMotif {
  const motif = baseMotif("treeShadow", options);
  motif.x = randomRange(options.width * 0.04, options.width * 0.22);
  motif.y = randomRange(options.height * 0.46, options.height * 0.62);
  motif.scale = randomRange(0.8, 1.4);
  motif.life = randomRange(4200, 6800);
  motif.fadeIn = 1000;
  motif.fadeOut = 1600;
  motif.layer = 2;
  return motif;
}

export function createPineTree(options: CreateOptions): SceneMotif {
  const motif = baseMotif("pineTree", options);
  motif.x = Math.random() > 0.5
    ? randomRange(options.width * 0.05, options.width * 0.22)
    : randomRange(options.width * 0.74, options.width * 0.92);
  motif.y = randomRange(options.height * 0.52, options.height * 0.68);
  motif.scale = randomRange(0.75, 1.25);
  motif.life = randomRange(5200, 9000);
  motif.fadeIn = 1200;
  motif.fadeOut = 1800;
  motif.layer = 3;
  return motif;
}

export function createBirdGroup(options: CreateOptions): SceneMotif {
  const motif = createBird(options);
  motif.type = "birdGroup";
  motif.life = randomRange(1000, 1800);
  motif.strength *= options.theme === "pomo_shanhe" ? 1 : 0.78;
  motif.payload = { count: Math.floor(randomRange(3, 7)) };
  return motif;
}

export function createFishShadow(options: CreateOptions): SceneMotif {
  const motif = baseMotif("fishShadow", options);
  motif.x = randomRange(options.width * 0.18, options.width * 0.82);
  motif.y = randomRange(options.height * 0.72, options.height * 0.86);
  motif.scale = randomRange(0.6, 1.1);
  motif.life = randomRange(1600, 2800);
  motif.fadeIn = 260;
  motif.fadeOut = 900;
  motif.driftX = randomRange(-0.018, 0.018);
  motif.layer = 4;
  motif.strength *= 0.42;
  return motif;
}

export function createReed(options: CreateOptions): SceneMotif {
  const motif = baseMotif("reed", options);
  motif.x = Math.random() > 0.5
    ? randomRange(options.width * 0.03, options.width * 0.18)
    : randomRange(options.width * 0.82, options.width * 0.96);
  motif.y = randomRange(options.height * 0.76, options.height * 0.9);
  motif.scale = randomRange(0.75, 1.35);
  motif.life = randomRange(5200, 8500);
  motif.fadeIn = 1000;
  motif.fadeOut = 1600;
  motif.layer = 5;
  return motif;
}

export function createDistantForest(options: CreateOptions): SceneMotif {
  const motif = baseMotif("distantForest", options);
  motif.x = randomRange(options.width * 0.12, options.width * 0.68);
  motif.y = randomRange(options.height * 0.48, options.height * 0.6);
  motif.scale = randomRange(0.8, 1.4);
  motif.life = randomRange(5200, 9000);
  motif.fadeIn = 1400;
  motif.fadeOut = 1900;
  motif.layer = 2;
  motif.strength *= 0.62;
  return motif;
}

export function createWaterfall(options: CreateOptions): SceneMotif {
  const motif = baseMotif("waterfall", options);
  motif.x = randomRange(options.width * 0.42, options.width * 0.74);
  motif.y = randomRange(options.height * 0.38, options.height * 0.56);
  motif.scale = randomRange(0.75, 1.25);
  motif.life = randomRange(3000, 6000);
  motif.fadeIn = 700;
  motif.fadeOut = 1500;
  motif.layer = 3;
  motif.strength *= 0.7;
  return motif;
}

export function createCloudMist(options: CreateOptions): SceneMotif {
  const motif = createCloud(options);
  motif.type = "cloudMist";
  motif.scale = randomRange(1.0, 1.9);
  motif.strength *= 0.68;
  return motif;
}

export function createBrushStroke(options: CreateOptions): SceneMotif {
  const motif = baseMotif("brushStroke", options);
  motif.x = randomRange(options.width * 0.18, options.width * 0.78);
  motif.y = randomRange(options.height * 0.28, options.height * 0.64);
  motif.scale = randomRange(0.8, 1.5);
  motif.life = randomRange(2200, 3600);
  motif.fadeIn = 420;
  motif.fadeOut = 1000;
  motif.layer = 4;
  return motif;
}

export function createBridgeDetail(options: CreateOptions): SceneMotif {
  const motif = baseMotif("bridgeDetail", options);
  motif.x = randomRange(options.width * 0.46, options.width * 0.72);
  motif.y = randomRange(options.height * 0.58, options.height * 0.7);
  motif.scale = randomRange(0.8, 1.3);
  motif.life = randomRange(4800, 7200);
  motif.fadeIn = 1100;
  motif.fadeOut = 1700;
  motif.layer = 2;
  return motif;
}

export type { SceneMotif, SceneMotifType as MotifType };
