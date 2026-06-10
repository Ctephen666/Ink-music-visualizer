import type { MountainLayerState, MountainState } from "../managers/MountainStateManager";
import type { MountainAnchor, MountainAnchorLayer, SceneBlueprint, WorldPoint, WorldRect } from "./SceneBlueprint";

export interface MountainSkeletonLayer {
  id: MountainAnchorLayer;
  ridgePath: WorldPoint[];
  footArea: WorldRect;
  alpha: number;
  breath: number;
  mistCover: number;
  inkWeight: number;
  anchorIds: string[];
}

export interface MountainSkeleton {
  layers: Record<MountainAnchorLayer, MountainSkeletonLayer>;
}

const SKELETON_LAYERS: MountainAnchorLayer[] = ["farMountain", "midMountain", "nearMountain", "accentMountain"];

function hash(value: number) {
  const next = Math.sin(value * 127.1 + 311.7) * 43758.5453123;
  return next - Math.floor(next);
}

function lerp(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

function frameAmount(deltaTime: number, response: number) {
  const normalizedFrame = Math.max(0, deltaTime) / 16.67;
  return Math.max(0, Math.min(1, 1 - Math.pow(1 - response, normalizedFrame)));
}

function layerState(state: MountainState, layer: MountainAnchorLayer): MountainLayerState {
  if (layer === "farMountain") return state.far;
  if (layer === "midMountain") return state.mid;
  if (layer === "nearMountain") return state.near;
  return state.accent;
}

function anchorWeight(anchor: MountainAnchor, x: number) {
  const distance = Math.abs(x - anchor.peak.x);
  const width = Math.max(0.08, anchor.width);
  return Math.max(0, 1 - distance / width);
}

function anchorsForLayer(blueprint: SceneBlueprint, layer: MountainAnchorLayer) {
  const anchors = blueprint.anchors.mountains;
  const explicit = anchors.filter((anchor) => anchor.layer === layer);
  if (explicit.length) return explicit;

  if (layer === "farMountain") return anchors.length ? anchors : [];
  if (layer === "midMountain") return anchors.filter((anchor) => anchor.strength >= 0.34);
  if (layer === "nearMountain") return anchors.filter((anchor) => anchor.base.y >= blueprint.composition.horizonY + 0.1);

  const waterfallParent = blueprint.anchors.waterfall?.parentMountainId;
  const parent = anchors.find((anchor) => anchor.id === waterfallParent);
  return parent ? [parent] : anchors.slice(0, 1);
}

function fallbackSpan(blueprint: SceneBlueprint, layer: MountainAnchorLayer): [number, number] {
  if (layer === "accentMountain") return [0.22, 0.82];
  if (layer === "nearMountain") return [0, 0.98];
  if (layer === "midMountain") return [0.02, 0.98];
  return [0.04, 0.96];
}

function buildRidgePath(blueprint: SceneBlueprint, layer: MountainAnchorLayer, anchors: MountainAnchor[]) {
  const points: WorldPoint[] = [];
  const span = anchors.length
    ? ([
        Math.max(0, Math.min(...anchors.map((anchor) => anchor.peak.x - anchor.width * 0.55))),
        Math.min(1, Math.max(...anchors.map((anchor) => anchor.peak.x + anchor.width * 0.55))),
      ] as [number, number])
    : fallbackSpan(blueprint, layer);
  const horizon = blueprint.composition.horizonY;
  const sampleCount = layer === "farMountain" ? 18 : layer === "accentMountain" ? 16 : 22;
  const baseY =
    layer === "farMountain"
      ? horizon - 0.08
      : layer === "midMountain"
        ? horizon + 0.04
        : layer === "nearMountain"
          ? horizon + 0.18
          : horizon - 0.02;
  const layerHeight =
    layer === "farMountain" ? 0.1 : layer === "midMountain" ? 0.2 : layer === "nearMountain" ? 0.26 : 0.24;

  for (let index = 0; index <= sampleCount; index += 1) {
    const u = index / sampleCount;
    const x = span[0] + (span[1] - span[0]) * u;
    const influence = anchors.reduce((sum, anchor) => sum + anchorWeight(anchor, x) * anchor.strength, 0);
    const peakInfluence = Math.min(1, influence || Math.sin(u * Math.PI) * 0.55);
    const smallBreak = (hash(index * 2.13 + span[0] * 17 + layerHeight * 31) - 0.5) * layerHeight * 0.28;
    const y = Math.max(0.08, baseY - layerHeight * (0.28 + peakInfluence * 0.72) + smallBreak);
    points.push({ x, y });
  }

  return points;
}

function buildFootArea(blueprint: SceneBlueprint, layer: MountainAnchorLayer, anchors: MountainAnchor[], ridgePath: WorldPoint[]): WorldRect {
  const minX = Math.max(0, Math.min(...ridgePath.map((point) => point.x)));
  const maxX = Math.min(1, Math.max(...ridgePath.map((point) => point.x)));
  const horizon = blueprint.composition.horizonY;
  const baseY = anchors.length
    ? anchors.reduce((sum, anchor) => sum + anchor.base.y, 0) / anchors.length
    : layer === "nearMountain"
      ? horizon + 0.32
      : horizon + 0.16;
  const y = Math.max(horizon, Math.min(0.86, baseY - 0.08));

  return {
    x: minX,
    y,
    width: Math.max(0.12, maxX - minX),
    height: layer === "nearMountain" ? 0.22 : 0.16,
  };
}

export function createMountainSkeleton(blueprint: SceneBlueprint, state: MountainState): MountainSkeleton {
  const layers = SKELETON_LAYERS.reduce(
    (acc, layer) => {
      const anchors = anchorsForLayer(blueprint, layer);
      const ridgePath = anchors.find((anchor) => anchor.ridgePath)?.ridgePath ?? buildRidgePath(blueprint, layer, anchors);
      const footArea = anchors.find((anchor) => anchor.footArea)?.footArea ?? buildFootArea(blueprint, layer, anchors, ridgePath);
      const current = layerState(state, layer);

      acc[layer] = {
        id: layer,
        ridgePath,
        footArea,
        alpha: current.alpha,
        breath: current.breath,
        mistCover: current.mistCover,
        inkWeight: current.inkWeight,
        anchorIds: anchors.map((anchor) => anchor.id),
      };

      return acc;
    },
    {} as Record<MountainAnchorLayer, MountainSkeletonLayer>,
  );

  return { layers };
}

function sampleWorldPath(path: WorldPoint[], t: number): WorldPoint {
  if (path.length <= 1) {
    return path[0] ?? { x: 0.5, y: 0.5 };
  }

  const scaled = Math.max(0, Math.min(1, t)) * (path.length - 1);
  const index = Math.floor(scaled);
  const next = Math.min(path.length - 1, index + 1);
  const localT = scaled - index;
  const a = path[index];
  const b = path[next];

  return {
    x: lerp(a.x, b.x, localT),
    y: lerp(a.y, b.y, localT),
  };
}

function blendRect(previous: WorldRect, target: WorldRect, amount: number): WorldRect {
  return {
    x: lerp(previous.x, target.x, amount),
    y: lerp(previous.y, target.y, amount),
    width: lerp(previous.width, target.width, amount),
    height: lerp(previous.height, target.height, amount),
  };
}

export function smoothMountainSkeleton(
  previous: MountainSkeleton | null,
  target: MountainSkeleton,
  deltaTime: number,
): MountainSkeleton {
  if (!previous) {
    return target;
  }

  // Course note: scene structure changes use a slower interpolation than ink alpha,
  // so switching templates feels like mountains emerging through mist instead of popping.
  const structureAmount = frameAmount(deltaTime, 0.018);
  const valueAmount = frameAmount(deltaTime, 0.055);
  const layers = SKELETON_LAYERS.reduce(
    (acc, layerId) => {
      const from = previous.layers[layerId];
      const to = target.layers[layerId];

      acc[layerId] = {
        ...to,
        ridgePath: to.ridgePath.map((point, index) => {
          const t = to.ridgePath.length <= 1 ? 0 : index / (to.ridgePath.length - 1);
          const previousPoint = sampleWorldPath(from.ridgePath, t);
          return {
            x: lerp(previousPoint.x, point.x, structureAmount),
            y: lerp(previousPoint.y, point.y, structureAmount),
          };
        }),
        footArea: blendRect(from.footArea, to.footArea, structureAmount),
        alpha: lerp(from.alpha, to.alpha, valueAmount),
        breath: lerp(from.breath, to.breath, valueAmount),
        mistCover: lerp(from.mistCover, to.mistCover, valueAmount),
        inkWeight: lerp(from.inkWeight, to.inkWeight, valueAmount),
      };

      return acc;
    },
    {} as Record<MountainAnchorLayer, MountainSkeletonLayer>,
  );

  return { layers };
}
