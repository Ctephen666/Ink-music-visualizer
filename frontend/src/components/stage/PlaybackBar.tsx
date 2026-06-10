import type { RefObject } from "react";
import { AudioPlayer } from "../AudioPlayer";

interface PlaybackBarProps {
  audioUrl: string | null;
  audioRef: RefObject<HTMLAudioElement | null>;
  isPlaying: boolean;
  fileName: string | null;
  currentTime: number;
  duration: number;
  onPlayingChange: (isPlaying: boolean) => void;
  onPreparePlay: () => Promise<void>;
  onStatusChange: (status: string) => void;
}

export function PlaybackBar({
  audioUrl,
  audioRef,
  isPlaying,
  fileName,
  currentTime,
  duration,
  onPlayingChange,
  onPreparePlay,
  onStatusChange,
}: PlaybackBarProps) {
  return (
    <div className="absolute inset-x-4 bottom-4 rounded-md border border-black/10 bg-ink-950/75 px-4 py-3 shadow-ink backdrop-blur-md">
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className="truncate text-ink-100">{fileName ?? "等待上传音乐"}</span>
        <span className="shrink-0 text-ink-300">{isPlaying ? "音频驱动画卷" : "点击播放后开始分析"}</span>
      </div>
      <AudioPlayer
        audioUrl={audioUrl}
        audioRef={audioRef}
        isPlaying={isPlaying}
        onPlayingChange={onPlayingChange}
        onPreparePlay={onPreparePlay}
        onStatusChange={onStatusChange}
        variant="bar"
        currentTime={currentTime}
        duration={duration}
      />
    </div>
  );
}
