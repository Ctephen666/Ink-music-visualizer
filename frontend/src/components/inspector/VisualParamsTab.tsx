import type { VisualConfig } from "../../types/visual";
import { PresetSelector } from "../controls/PresetSelector";

interface VisualParamsTabProps {
  visualConfig: VisualConfig;
  onVisualConfigChange: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
}

export function VisualParamsTab({ visualConfig, onVisualConfigChange, onStatusChange }: VisualParamsTabProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <PresetSelector
          currentTheme={visualConfig.theme}
          onPresetSelect={onVisualConfigChange}
          onStatusChange={onStatusChange}
        />
      </section>

      <ParamGroup
        title="墨色参数"
        rows={[
          ["墨色密度", visualConfig.inkDensity],
          ["扩散速度", visualConfig.diffusionSpeed],
          ["留白比例", visualConfig.blankRatio],
        ]}
      />
      <ParamGroup
        title="山体参数"
        rows={[
          ["山体振幅", visualConfig.mountainAmplitude],
          ["雾气密度", visualConfig.fogDensity],
        ]}
      />
      <ParamGroup
        title="水面参数"
        rows={[
          ["水波振幅", visualConfig.waveAmplitude],
          ["笔触速度", visualConfig.strokeSpeed],
        ]}
      />
      <details className="rounded-md border border-ink-300/12 bg-black/18 p-4" open>
        <summary className="cursor-pointer text-sm font-medium text-ink-50">动态意象参数</summary>
        <div className="mt-3 flex flex-wrap gap-2">
          {visualConfig.mainElements.map((item) => (
            <span key={item} className="rounded border border-ink-300/15 bg-black/20 px-2 py-1 text-xs text-ink-200">
              {item}
            </span>
          ))}
        </div>
      </details>
    </div>
  );
}

function ParamGroup({ title, rows }: { title: string; rows: Array<[string, number]> }) {
  return (
    <details className="rounded-md border border-ink-300/12 bg-black/18 p-4" open>
      <summary className="cursor-pointer text-sm font-medium text-ink-50">{title}</summary>
      <div className="mt-3 space-y-3">
        {rows.map(([label, value]) => (
          <div key={label} className="space-y-1.5">
            <div className="flex justify-between text-xs text-ink-100">
              <span>{label}</span>
              <span>{value.toFixed(2)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-black/40">
              <div className="h-full rounded-full bg-celadon-200/75" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}
