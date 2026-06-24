import type { MotifMatchResponse } from "../../types/agent";

interface MotifLibraryTabProps {
  motifMatch: MotifMatchResponse | null;
  loading: boolean;
  onMatch: () => void;
}

export function MotifLibraryTab({ motifMatch, loading, onMatch }: MotifLibraryTabProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">素材库匹配</h3>
        <button
          type="button"
          onClick={onMatch}
          disabled={loading}
          className="mt-3 w-full rounded-md border border-celadon-200/45 bg-ink-50 px-4 py-2 text-sm text-ink-950 disabled:opacity-60"
        >
          {loading ? "匹配中..." : "匹配素材"}
        </button>
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">已启用素材</h3>
        <div className="mt-3 space-y-2">
          {(motifMatch?.motifPlan ?? []).map((item) => (
            <div key={item.type} className="rounded border border-ink-300/10 bg-black/20 p-3">
              <div className="flex justify-between gap-2">
                <span className="text-sm text-ink-50">{item.displayName}</span>
                <span className="text-xs text-celadon-200">L{item.layer}</span>
              </div>
              <div className="mt-1 text-xs text-ink-300">{item.type}</div>
              <div className="mt-2 text-xs leading-5 text-ink-300">{item.reason}</div>
            </div>
          ))}
          {!motifMatch?.motifPlan.length && <div className="text-sm text-ink-300">暂无素材计划。</div>}
        </div>
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">已禁用素材</h3>
        <div className="mt-3 space-y-2">
          {(motifMatch?.disabledMotifs ?? []).slice(0, 10).map((item) => (
            <div key={item.type} className="rounded border border-ink-300/10 bg-black/20 p-3 text-xs text-ink-300">
              <span className="text-ink-100">{item.type}</span>: {item.reason}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
