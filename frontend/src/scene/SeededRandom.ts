export class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed || 123456789;
  }

  next() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  range(min: number, max: number) {
    return min + (max - min) * this.next();
  }

  int(min: number, max: number) {
    return Math.floor(this.range(min, max + 1));
  }

  pick<T>(items: T[]) {
    return items[Math.floor(this.next() * items.length)];
  }

  chance(probability: number) {
    return this.next() < probability;
  }
}
