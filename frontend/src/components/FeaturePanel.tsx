import type { AudioFeatures } from "../types/audio";
import { formatFeature } from "../utils/audioFeatures";

interface FeaturePanelProps {
  features: AudioFeatures;
}

const FEATURE_LABELS: Array<[keyof Omit<AudioFeatures, "beatLike">, string]> = [
  ["volume", "volume"],
  ["bass", "bass"],
  ["mid", "mid"],
  ["treble", "treble"],
];

export function FeaturePanel({ features }: FeaturePanelProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl text-ink-50">音频特征</h2>
        <span className="rounded border border-ink-300/20 px-2 py-1 text-xs text-ink-300">
          {features.beatLike ? "beat" : "flow"}
        </span>
      </div>

      <div className="space-y-3">
        {FEATURE_LABELS.map(([key, label]) => (
          <div key={key} className="space-y-1.5">
            <div className="flex justify-between text-xs text-ink-100">
              <span>{label}</span>
              <span>{formatFeature(features[key])}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-black/35">
              <div
                className="h-full rounded-full bg-ink-50/80"
                style={{ width: `${features[key] * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
