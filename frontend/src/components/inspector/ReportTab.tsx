import type { ReportResponse } from "../../types/agent";

interface ReportTabProps {
  report: ReportResponse | null;
  loading: boolean;
  onGenerate: () => void;
}

export function ReportTab({ report, loading, onGenerate }: ReportTabProps) {
  const fullText = report
    ? [report.title, report.summary, report.audioAnalysisText, report.sceneDesignText, report.mappingText, report.agentRoleText, report.innovationText].join("\n\n")
    : "";

  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">报告</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onGenerate}
            disabled={loading}
            className="rounded-md border border-celadon-200/45 bg-ink-50 px-4 py-2 text-sm text-ink-950 disabled:opacity-60"
          >
            {loading ? "生成中..." : "生成"}
          </button>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(fullText)}
            disabled={!report}
            className="rounded-md border border-ink-300/15 px-4 py-2 text-sm text-ink-50 disabled:opacity-45"
          >
            复制
          </button>
        </div>
      </section>

      {report ? (
        <section className="rounded-md border border-ink-300/12 bg-black/18 p-4 text-sm leading-6 text-ink-300">
          <h3 className="font-serif text-lg text-ink-50">{report.title}</h3>
          <p className="mt-3">{report.summary}</p>
          <p className="mt-3">{report.audioAnalysisText}</p>
          <p className="mt-3">{report.sceneDesignText}</p>
          <p className="mt-3">{report.mappingText}</p>
          <p className="mt-3">{report.agentRoleText}</p>
          <p className="mt-3">{report.innovationText}</p>
        </section>
      ) : (
        <div className="rounded-md border border-ink-300/12 bg-black/18 p-4 text-sm text-ink-300">
          在音频分析、蓝图与素材匹配后生成可用于课程的说明文本。
        </div>
      )}
    </div>
  );
}
