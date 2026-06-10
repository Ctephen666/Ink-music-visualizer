import type { AudioFeatures } from "../../types/audio";
import { formatFeature } from "../../utils/audioFeatures";
import { AudioSourcePanel } from "../controls/AudioSourcePanel";
import type { UploadedAudio } from "../AudioUploader";

interface AudioAnalysisTabProps {
  features: AudioFeatures;
  fileName: string | null;
  currentSegment: string;
  onAudioSelected: (payload: UploadedAudio) => void;
  onStatusChange: (status: string) => void;
}

const FEATURE_ROWS: Array<{ key: keyof Omit<AudioFeatures, "beatLike">; label: string }> = [
  { key: "volume", label: "整体音量" },
  { key: "bass", label: "低频 bass" },
  { key: "mid", label: "中频 mid" },
  { key: "treble", label: "高频 treble" },
];

export function AudioAnalysisTab({
  features,
  fileName,
  currentSegment,
  onAudioSelected,
  onStatusChange,
}: AudioAnalysisTabProps) {
  const energy = Math.min(1, features.volume * 0.35 + features.bass * 0.25 + features.mid * 0.25 + features.treble * 0.15);
  const energyLabel = energy > 0.62 ? "高潮" : energy > 0.34 ? "生长" : "留白";

  return (
    <div className="space-y-4">
      <AudioSourcePanel fileName={fileName} onAudioSelected={onAudioSelected} onStatusChange={onStatusChange} />

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-medium text-ink-50">实时音频特征</h3>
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
        <div className="rounded-md border border-ink-300/12 bg-black/18 p-3">
          <div className="text-[11px] text-ink-300">能量状态</div>
          <div className="mt-1 text-sm text-ink-50">{energyLabel}</div>
        </div>
        <div className="rounded-md border border-ink-300/12 bg-black/18 p-3">
          <div className="text-[11px] text-ink-300">当前段落</div>
          <div className="mt-1 text-sm text-ink-50">{currentSegment}</div>
        </div>
      </section>
    </div>
  );
}
