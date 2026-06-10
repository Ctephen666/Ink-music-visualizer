import type { Anchor, Path, Point, Zone } from "./types";
import { SeededRandom } from "./SeededRandom";

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export function samplePath(path: Path, t: number): Point {
  if (!path.length) return { x: 0.5, y: 0.5 };
  if (path.length === 1) return path[0];

  const clamped = clamp01(t);
  const scaled = clamped * (path.length - 1);
  const index = Math.floor(scaled);
  const nextIndex = Math.min(path.length - 1, index + 1);
  const localT = scaled - index;
  const from = path[index];
  const to = path[nextIndex];

  return {
    x: from.x + (to.x - from.x) * localT,
    y: from.y + (to.y - from.y) * localT,
  };
}

export function jitterPoint(point: Point, rng: SeededRandom, jitterX: number, jitterY: number): Point {
  return {
    x: clamp01(point.x + rng.range(-jitterX, jitterX)),
    y: clamp01(point.y + rng.range(-jitterY, jitterY)),
  };
}

export function sampleZone(zone: Zone, anchors: Record<string, Anchor>, rng: SeededRandom): Point {
  if (zone.type === "rect" || zone.type === "band") {
    return {
      x: rng.range(zone.xMin ?? 0, zone.xMax ?? 1),
      y: rng.range(zone.yMin ?? 0, zone.yMax ?? 1),
    };
  }

  if (zone.type === "polygon" && zone.points?.length) {
    const xs = zone.points.map((point) => point.x);
    const ys = zone.points.map((point) => point.y);
    return {
      x: rng.range(Math.min(...xs), Math.max(...xs)),
      y: rng.range(Math.min(...ys), Math.max(...ys)),
    };
  }

  if (zone.type === "pathBuffer" && zone.pathAnchorId) {
    const anchor = anchors[zone.pathAnchorId];
    if (anchor?.path) {
      const base = samplePath(anchor.path, rng.range(0.15, 0.95));
      const buffer = zone.buffer ?? 0.05;
      return jitterPoint(base, rng, buffer, buffer * 0.5);
    }
  }

  return { x: 0.5, y: 0.5 };
}

export function createCrossingPath(start: Point, end: Point, rng: SeededRandom, bend = 0.08): Path {
  const mid: Point = {
    x: (start.x + end.x) / 2,
    y: clamp01((start.y + end.y) / 2 + rng.range(-bend, bend)),
  };
  return [start, mid, end];
}
