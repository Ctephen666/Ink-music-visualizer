interface SceneBlueprintTabProps {
  blueprint: unknown;
  loading: boolean;
  onGenerate: () => void;
}

export function SceneBlueprintTab({ blueprint, loading, onGenerate }: SceneBlueprintTabProps) {
  const data = (blueprint ?? null) as Record<string, any> | null;
  const anchors = data?.anchors ?? {};
  const sceneType = data?.sceneType ?? "未生成";
  const sceneName = data?.sceneName ?? sceneType;
  const mood = typeof data?.mood === "string" ? data.mood : JSON.stringify(data?.mood ?? {}, null, 2);

  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <div className="text-xs uppercase tracking-[0.2em] text-celadon-200/70">场景蓝图</div>
        <h3 className="mt-2 font-serif text-xl text-ink-50">{sceneName}</h3>
        <p className="mt-2 text-sm leading-6 text-ink-300">{mood}</p>
        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          className="mt-3 w-full rounded-md border border-celadon-200/45 bg-ink-50 px-4 py-2 text-sm text-ink-950 disabled:opacity-60"
        >
          {loading ? "生成中..." : "生成蓝图"}
        </button>
      </section>

      {data && (
        <>
          <section className="grid grid-cols-2 gap-2">
            <Metric label="山脉数" value={(anchors.mountainZones ?? anchors.mountains ?? []).length} />
            <Metric label="水域" value={(anchors.waterZones ?? []).length} />
            <Metric label="云区" value={(anchors.cloudZones ?? []).length} />
            <Metric label="船道" value={(anchors.boatRoutes ?? []).length} />
          </section>

          <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
            <h3 className="text-sm font-medium text-ink-50">结构</h3>
            <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded bg-ink-950/70 p-3 text-xs leading-5 text-celadon-200">
              {JSON.stringify({ sceneType, composition: data.composition, anchors }, null, 2)}
            </pre>
          </section>
        </>
      )}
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