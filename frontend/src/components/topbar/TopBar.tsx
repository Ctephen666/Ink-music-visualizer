import type { AppMode } from "../../state/appTypes";
import { ModeSwitcher } from "./ModeSwitcher";

interface TopBarProps {
  mode: AppMode;
  status: string;
  onModeChange: (mode: AppMode) => void;
  onScreenshot: () => void;
  onReset: () => void;
  onEnterPerformance: () => void;
}

export function TopBar({
  mode,
  status,
  onModeChange,
  onScreenshot,
  onReset,
  onEnterPerformance,
}: TopBarProps) {
  return (
    <header className="flex min-h-16 items-center justify-between gap-4 border-b border-ink-300/10 bg-ink-950/95 px-5 py-3">
      <div className="min-w-0">
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif text-2xl text-ink-50">墨韵随声</h1>
          <span className="hidden text-sm text-ink-300 md:inline">Agent 国风音乐水墨可视化系统</span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-ink-300">
          <span className="h-1.5 w-1.5 rounded-full bg-celadon-200" />
          <span>{status}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ModeSwitcher mode={mode} onModeChange={onModeChange} />
        <div className="hidden items-center gap-2 xl:flex">
          <button
            type="button"
            onClick={onScreenshot}
            className="rounded-md border border-ink-300/15 bg-black/20 px-3 py-2 text-xs text-ink-100 transition hover:border-ink-100/40 hover:text-ink-50"
          >
            截图
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-md border border-ink-300/15 bg-black/20 px-3 py-2 text-xs text-ink-100 transition hover:border-ink-100/40 hover:text-ink-50"
          >
            重置
          </button>
          <button
            type="button"
            onClick={onEnterPerformance}
            className="rounded-md border border-celadon-200/40 bg-ink-50 px-3 py-2 text-xs font-medium text-ink-950 transition hover:bg-celadon-200"
          >
            进入展示
          </button>
        </div>
      </div>
    </header>
  );
}
