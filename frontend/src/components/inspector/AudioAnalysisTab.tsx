import type { AudioAnalysisResponse, AudioFeatures } from "../../types/audio";
import { formatFeature } from "../../utils/audioFeatures";
import { AudioSourcePanel } from "../controls/AudioSourcePanel";
import type { UploadedAudio } from "../AudioUploader";

interface AudioAnalysisTabProps {
  features: AudioFeatures;
  fileName: string | null;
  currentSegment: string;
  audioSummary: AudioAnalysisResponse | null;
  analyzing: boolean;
  onAudioSelected: (payload: UploadedAudio) => void;
  onAnalyzeAudio: () => void;
  onStatusChange: (status: string) => void;
}

const FEATURE_ROWS: Array<{ key: keyof Omit<AudioFeatures, "beatLike">; label: string }> = [
  { key: "volume", label: "音量" },
  { key: "bass", label: "低音" },
  { key: "mid", label: "中音" },
  { key: "treble", label: "高音" },
];

export function AudioAnalysisTab({
  features,
  fileName,
  currentSegment,
  audioSummary,
  analyzing,
  onAudioSelected,
  onAnalyzeAudio,
  onStatusChange,
}: AudioAnalysisTabProps) {
  const energy = Math.min(1, features.volume * 0.35 + features.bass * 0.25 + features.mid * 0.25 + features.treble * 0.15);
  const energyLabel = energy > 0.62 ? "高潮" : energy > 0.34 ? "发展" : "静默";

  return (
    <div className="space-y-4">
      <AudioSourcePanel fileName={fileName} onAudioSelected={onAudioSelected} onStatusChange={onStatusChange} />

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-medium text-ink-50">全曲分析</h3>
            <p className="mt-1 text-xs text-ink-300">为推荐、蓝图与报告提供后端摘要。</p>
          </div>
          <button
            type="button"
            onClick={onAnalyzeAudio}
            disabled={!fileName || analyzing}
            className="rounded-md border border-celadon-200/45 bg-ink-50 px-3 py-2 text-xs text-ink-950 disabled:opacity-45"
          >
            {analyzing ? "分析中..." : "分析"}
          </button>
        </div>
        {audioSummary && (
          <>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <Metric label="时长" value={`${audioSummary.duration.toFixed(1)}s`} />
              <Metric label="节拍" value={`${audioSummary.tempo} BPM`} />
              <Metric label="情绪" value={audioSummary.estimatedMood} />
              <Metric label="亮度" value={`${Math.round(audioSummary.brightness * 100)}%`} />
            </div>
            <p className="mt-3 text-xs leading-5 text-ink-300">{audioSummary.summaryText}</p>
            <div className="mt-3 space-y-1.5">
              {audioSummary.segments.map((segment) => (
                <div key={`${segment.label}-${segment.start}`} className="flex items-center gap-2 text-xs text-ink-300">
                  <span className="w-14 text-ink-100">{segment.label}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded bg-black/40">
                    <div className="h-full rounded bg-celadon-200/75" style={{ width: `${segment.energy * 100}%` }} />
                  </div>
                  <span>{segment.start.toFixed(0)}-{segment.end.toFixed(0)}s</span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-medium text-ink-50">实时特征</h3>
          <span className="rounded border border-ink-300/15 px-2 py-1 text-[11px] text-ink-300">
            {features.beatLike ? "beatLike" : "flow"}
          </span>
        </div>
        <div className="space-y-3">
          {FEATURE_ROWS.map(({ key, label }) => (
            <div key={key} className="space-y-1.5">
              <div className="flex justify-between text-xs text-ink-100">
                <span>{label}</span>
                <span>{formatFeature(features[key])}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-black/40">
                <div className="h-full rounded-full bg-ink-50/75" style={{ width: `${features[key] * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2">
        <Metric label="能量状态" value={energyLabel} />
        <Metric label="当前分段" value={currentSegment} />
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-ink-300/12 bg-black/18 p-3">
      <div className="text-[11px] text-ink-300">{label}</div>
      <div className="mt-1 text-sm text-ink-50">{value}</div>
    </div>
  );
}