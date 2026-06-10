export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

export function easeOutCubic(value: number) {
  const t = clamp01(value);
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutSine(value: number) {
  return -(Math.cos(Math.PI * clamp01(value)) - 1) / 2;
}

export function frameLerpFactor(deltaTime: number, response = 0.08) {
  const normalizedFrame = Math.max(0, deltaTime) / 16.67;
  return clamp01(1 - Math.pow(1 - response, normalizedFrame));
}
