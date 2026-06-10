import type { RefObject } from "react";

interface AudioPlayerProps {
  audioUrl: string | null;
  audioRef: RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  onPlayingChange: (isPlaying: boolean) => void;
  onPreparePlay: () => Promise<void>;
  onStatusChange: (status: string) => void;
  variant?: "panel" | "bar";
  currentTime: number;
  duration: number;
}

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) {
    return "00:00";
  }
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const rest = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${rest}`;
}

export function AudioPlayer({
  audioUrl,
  audioRef,
  isPlaying,
  onPlayingChange,
  onPreparePlay,
  onStatusChange,
  variant = "panel",
  currentTime,
  duration,
}: AudioPlayerProps) {
  const handleToggle = async () => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) {
      onStatusChange("等待上传音频");
      return;
    }

    if (isPlaying) {
      audio.pause();
      onPlayingChange(false);
      onStatusChange("已暂停");
      return;
    }

    try {
      await onPreparePlay();
      await audio.play();
      onPlayingChange(true);
      onStatusChange("正在播放");
    } catch (error) {
      onPlayingChange(false);
      onStatusChange("播放失败，请检查浏览器音频权限");
      console.error(error);
    }
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const compact = variant === "bar";

  return (
    <section className={compact ? "space-y-2" : "space-y-3"}>
      {!compact && (
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg text-ink-50">播放控制</h2>
          <span className="rounded border border-celadon-400/20 px-2 py-1 text-xs text-celadon-200">
            {isPlaying ? "Playing" : "Idle"}
          </span>
        </div>
      )}

      <div className={compact ? "flex items-center gap-3" : "space-y-3"}>
        <button
          type="button"
          onClick={handleToggle}
          className={`rounded-md border border-celadon-400/40 bg-ink-50 text-sm font-medium text-ink-950 transition hover:bg-celadon-200 disabled:cursor-not-allowed disabled:opacity-45 ${
            compact ? "px-4 py-2" : "w-full px-4 py-3"
          }`}
          disabled={!audioUrl}
        >
          {isPlaying ? "暂停" : "播放"}
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-black/35">
            <div className="h-full rounded-full bg-celadon-200 transition-[width]" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex justify-between text-[11px] text-ink-300">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
