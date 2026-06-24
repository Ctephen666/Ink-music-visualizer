import type { SceneRecommendationResponse } from "../../types/agent";

interface SceneRecommendationTabProps {
  recommendation: SceneRecommendationResponse | null;
  loading: boolean;
  onRecommend: () => void;
  onApply: () => void;
}

export function SceneRecommendationTab({ recommendation, loading, onRecommend, onApply }: SceneRecommendationTabProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">情绪推荐</h3>
        <p className="mt-2 text-xs leading-5 text-ink-300">
          根据全曲音频分析生成主题与场景建议。
        </p>
        <button
          type="button"
          onClick={onRecommend}
          disabled={loading}
          className="mt-3 w-full rounded-md border border-celadon-200/45 bg-ink-50 px-4 py-2 text-sm text-ink-950 disabled:opacity-60"
        >
            {loading ? "生成中..." : "生成推荐"}
        </button>
      </section>

      {recommendation && (
        <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
          <div className="text-xs text-ink-300">主题</div>
          <div className="mt-1 text-lg text-ink-50">{recommendation.recommendedTheme}</div>
          <div className="mt-3 text-xs text-ink-300">场景</div>
          <div className="mt-1 text-sm text-celadon-200">{recommendation.sceneName}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {recommendation.moodTags.map((tag) => (
              <span key={tag} className="rounded border border-ink-300/15 px-2 py-1 text-xs text-ink-100">
                {tag}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm leading-6 text-ink-300">{recommendation.reason}</p>
          <button
            type="button"
            onClick={onApply}
            className="mt-3 w-full rounded-md border border-celadon-200/45 px-4 py-2 text-sm text-ink-50 hover:bg-ink-50/10"
          >
            应用推荐
          </button>
        </section>
      )}
    </div>
  );
}
