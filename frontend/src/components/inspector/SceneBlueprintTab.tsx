import type { SceneBlueprint } from "../../rendering/scene/SceneBlueprint";

interface SceneBlueprintTabProps {
  blueprint: SceneBlueprint | null;
}

const SCENE_LABELS: Record<string, string> = {
  mountain_waterfall_river: "高山瀑布入河",
  jiangnan_rain_boat: "江南烟雨行舟",
  zen_mountain_lake: "禅意远山湖面",
  xianxia_cloud_peak: "仙侠云海高峰",
  pomo_mountain_valley: "泼墨重山峡谷",
};

export function SceneBlueprintTab({ blueprint }: SceneBlueprintTabProps) {
  if (!blueprint) {
    return (
      <div className="rounded-md border border-ink-300/12 bg-black/18 p-4 text-sm text-ink-300">
        等待场景生成。
      </div>
    );
  }

  const anchors = blueprint.anchors;

  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <div className="text-xs uppercase tracking-[0.2em] text-celadon-200/70">Scene Blueprint</div>
        <h3 className="mt-2 font-serif text-xl text-ink-50">{SCENE_LABELS[blueprint.sceneType] ?? blueprint.sceneType}</h3>
        <p className="mt-2 text-sm leading-6 text-ink-300">{blueprint.mood}</p>
      </section>

      <section className="grid grid-cols-2 gap-2">
        <Metric label="山体锚点" value={anchors.mountains.length} />
        <Metric label="水域区域" value={anchors.waterZones.length} />
        <Metric label="云雾区域" value={anchors.cloudZones.length} />
        <Metric label="舟行路线" value={anchors.boatRoutes.length} />
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">结构树</h3>
        <div className="mt-3 space-y-1.5 font-mono text-xs leading-5 text-ink-200">
          <div>Scene</div>
          <div className="pl-4">├─ Mountain: {anchors.mountains.map((item) => item.id).join(", ")}</div>
          <div className="pl-4">├─ River: {anchors.riverPath.length} path points</div>
          <div className="pl-4">├─ Cloud: {anchors.cloudZones.length} zones</div>
          <div className="pl-4">├─ Boat: {anchors.boatRoutes.length} route</div>
          <div className="pl-4">└─ Bird: {anchors.birdRoutes.length} route</div>
        </div>
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">物理关系</h3>
        <ul className="mt-3 space-y-2 text-xs leading-5 text-ink-300">
          <li>瀑布：{anchors.waterfall ? `${anchors.waterfall.source.x.toFixed(2)}, ${anchors.waterfall.source.y.toFixed(2)} → ${anchors.waterfall.mouth.x.toFixed(2)}, ${anchors.waterfall.mouth.y.toFixed(2)}` : "当前模板无瀑布"}</li>
          <li>船：沿 waterZone / riverPath 的 boatRoutes 移动</li>
          <li>鸟：沿 birdRoutes 或 cloudZones 附近飞行</li>
          <li>林影：限制在 forestZones 或 shoreZones</li>
        </ul>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-ink-300/12 bg-black/18 p-3">
      <div className="text-[11px] text-ink-300">{label}</div>
      <div className="mt-1 text-lg text-ink-50">{value}</div>
    </div>
  );
}
