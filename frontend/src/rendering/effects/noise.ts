import { lerp } from "./easing";

function fract(value: number) {
  return value - Math.floor(value);
}

// 【确定性噪声】用固定哈希生成可重复的随机值，避免每帧重新随机造成画面抖动。
export function hashNoise(seed: number) {
  return fract(Math.sin(seed * 127.1 + 311.7) * 43758.5453123);
}

export function smoothNoise1D(x: number, seed = 0) {
  const integer = Math.floor(x);
  const fraction = x - integer;
  const fade = fraction * fraction * (3 - 2 * fraction);
  return lerp(hashNoise(integer + seed * 101.3), hashNoise(integer + 1 + seed * 101.3), fade);
}

export function fbm1D(x: number, seed = 0, octaves = 4) {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let total = 0;

  for (let octave = 0; octave < octaves; octave += 1) {
    value += smoothNoise1D(x * frequency, seed + octave * 13.17) * amplitude;
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }

  return total > 0 ? value / total : 0;
}

export function signedFbm1D(x: number, seed = 0, octaves = 4) {
  return fbm1D(x, seed, octaves) * 2 - 1;
}
