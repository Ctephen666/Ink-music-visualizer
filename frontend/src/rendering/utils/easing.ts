export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

export const easeInOut = (value: number) => {
  const x = clamp01(value);
  return x * x * (3 - 2 * x);
};

export const easeOutCubic = (value: number) => {
  const x = clamp01(value);
  return 1 - Math.pow(1 - x, 3);
};
