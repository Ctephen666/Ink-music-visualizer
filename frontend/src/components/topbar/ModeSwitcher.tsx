import type { AppMode } from "../../state/appTypes";

interface ModeSwitcherProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const MODES: Array<{ id: AppMode; label: string }> = [
  { id: "create", label: "创作" },
  { id: "analyze", label: "分析" },
  { id: "director", label: "导演" },
  { id: "performance", label: "展示" },
];

export function ModeSwitcher({ mode, onModeChange }: ModeSwitcherProps) {
  return (
    <div className="flex rounded-md border border-ink-300/15 bg-black/25 p-1">
      {MODES.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onModeChange(item.id)}
          className={`min-w-14 rounded px-3 py-1.5 text-xs transition ${
            mode === item.id
              ? "bg-ink-50 text-ink-950"
              : "text-ink-100 hover:bg-ink-50/10 hover:text-ink-50"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
