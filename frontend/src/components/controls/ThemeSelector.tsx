import type { VisualConfig, VisualTheme } from "../../types/visual";
import { getPreset, getPresetLabel, PRESET_ORDER, STYLE_PRESETS } from "../../utils/presets";

interface ThemeSelectorProps {
  currentTheme: VisualTheme;
  onPresetSelect: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
}

export function ThemeSelector({ currentTheme, onPresetSelect, onStatusChange }: ThemeSelectorProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-ink-50">主题预设</h3>
        <span className="text-xs text-celadon-200">{getPresetLabel(currentTheme)}</span>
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
                onStatusChange(`已切换到${preset.label}`);
              }}
              className={`rounded-md border px-3 py-3 text-left transition ${
                active
                  ? "border-celadon-200/50 bg-celadon-600/25 text-ink-50"
                  : "border-ink-300/15 bg-black/20 text-ink-100 hover:border-celadon-400/60"
              }`}
            >
              <span className="block text-sm font-medium">{preset.label}</span>
              <span className="mt-1 block text-[11px] leading-4 text-ink-300">{theme}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
