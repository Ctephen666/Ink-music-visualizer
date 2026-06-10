import type { VisualConfig, VisualTheme } from "../types/visual";
import { getPreset, getPresetLabel, PRESET_ORDER, STYLE_PRESETS } from "../utils/presets";

interface StylePresetPanelProps {
  currentTheme: VisualTheme;
  onPresetSelect: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
}

export function StylePresetPanel({
  currentTheme,
  onPresetSelect,
  onStatusChange,
}: StylePresetPanelProps) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-serif text-xl text-ink-50">当前可视化风格</h2>
        <p className="mt-1 text-sm text-celadon-200">{getPresetLabel(currentTheme)}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {PRESET_ORDER.map((theme) => {
          const preset = STYLE_PRESETS[theme];
          const active = theme === currentTheme;

          return (
            <button
              key={theme}
              type="button"
              onClick={() => {
                onPresetSelect(getPreset(theme));
                onStatusChange(`已切换到${preset.label}模式`);
              }}
              className={`rounded-md border px-3 py-3 text-left transition ${
                active
                  ? "border-celadon-200 bg-celadon-600/25 text-ink-50"
                  : "border-ink-300/15 bg-black/20 text-ink-100 hover:border-celadon-400/60"
              }`}
            >
              <span className="block text-sm font-medium">{preset.label}</span>
              <span className="mt-1 block text-[11px] leading-4 text-ink-300">
                {preset.theme}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
