import type { WorldPoint, WorldRect } from "./SceneBlueprint";

export function worldToCanvas(point: WorldPoint, width: number, height: number) {
  return {
    x: point.x * width,
    y: point.y * height,
  };
}

export function rectToCanvas(rect: WorldRect, width: number, height: number) {
  return {
    x: rect.x * width,
    y: rect.y * height,
    width: rect.width * width,
    height: rect.height * height,
  };
}

export function pointOnPath(path: WorldPoint[], t: number): WorldPoint {
  if (!path.length) return { x: 0.5, y: 0.5 };
  if (path.length === 1) return path[0];

  const clamped = Math.max(0, Math.min(1, t));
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

export function randomPointInZone(zone: WorldRect, random = Math.random): WorldPoint {
  return {
    x: zone.x + random() * zone.width,
    y: zone.y + random() * zone.height,
  };
}
