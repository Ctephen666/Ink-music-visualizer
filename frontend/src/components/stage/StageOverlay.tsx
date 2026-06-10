interface StageOverlayProps {
  themeLabel: string;
  sceneType: string;
  isPlaying: boolean;
  onScreenshot: () => void;
  onEnterPerformance: () => void;
}

export function StageOverlay({
  themeLabel,
  sceneType,
  isPlaying,
  onScreenshot,
  onEnterPerformance,
}: StageOverlayProps) {
  return (
    <>
      <div className="pointer-events-none absolute left-4 top-4 rounded-md border border-black/10 bg-ink-50/45 px-3 py-2 text-xs text-ink-700 shadow-sm backdrop-blur-sm">
        <div className="font-medium">{themeLabel}</div>
        <div className="mt-0.5 text-[11px] text-ink-700/75">{sceneType}</div>
      </div>

      <div className="absolute right-4 top-4 flex items-center gap-2">
        <span className="rounded-md border border-black/10 bg-ink-50/45 px-2 py-1 text-[11px] text-ink-700 backdrop-blur-sm">
          {isPlaying ? "实时渲染" : "待机漂移"}
        </span>
        <button
          type="button"
          onClick={onScreenshot}
          className="rounded-md border border-black/10 bg-ink-50/55 px-2.5 py-1.5 text-xs text-ink-800 backdrop-blur-sm transition hover:bg-ink-50"
        >
          截图
        </button>
        <button
          type="button"
          onClick={onEnterPerformance}
          className="rounded-md border border-black/10 bg-ink-50/55 px-2.5 py-1.5 text-xs text-ink-800 backdrop-blur-sm transition hover:bg-ink-50"
        >
          展示
        </button>
      </div>
    </>
  );
}
