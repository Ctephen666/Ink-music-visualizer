export function randomRange(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export function randomPick<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

export function makeId(prefix = "motif") {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export function seededJitter(seed: number, index: number) {
  const value = Math.sin(seed * 999 + index * 37.17) * 43758.5453;
  return value - Math.floor(value);
}
