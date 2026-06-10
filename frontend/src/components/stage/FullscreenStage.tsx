import type { RefObject } from "react";
import { InkCanvas } from "../InkCanvas";
import type { AudioFeatures } from "../../types/audio";
import type { VisualConfig } from "../../types/visual";
import { getPresetLabel } from "../../utils/presets";
import { PlaybackBar } from "./PlaybackBar";

interface FullscreenStageProps {
  features: AudioFeatures;
  visualConfig: VisualConfig;
  isPlaying: boolean;
  audioUrl: string | null;
  audioRef: RefObject<HTMLAudioElement | null>;
  fileName: string | null;
  currentTime: number;
  duration: number;
  sceneType: string;
  onPlayingChange: (isPlaying: boolean) => void;
  onPreparePlay: () => Promise<void>;
  onStatusChange: (status: string) => void;
  onExit: () => void;
}

export function FullscreenStage({
  features,
  visualConfig,
  isPlaying,
  audioUrl,
  audioRef,
  fileName,
  currentTime,
  duration,
  sceneType,
  onPlayingChange,
  onPreparePlay,
  onStatusChange,
  onExit,
}: FullscreenStageProps) {
  return (
    <main className="fixed inset-0 z-50 bg-ink-950 p-4">
      <div className="relative h-full overflow-hidden rounded-md border border-ink-300/15 bg-ink-100 shadow-ink">
        <InkCanvas features={features} visualConfig={visualConfig} isPlaying={isPlaying} />
        <div className="absolute left-5 top-5 rounded-md border border-black/10 bg-ink-50/55 px-4 py-2 text-xs text-ink-800 backdrop-blur-sm">
          <div className="font-medium">{getPresetLabel(visualConfig.theme)}</div>
          <div className="mt-0.5 text-[11px] text-ink-700/75">{sceneType}</div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="absolute right-5 top-5 rounded-md border border-black/10 bg-ink-50/65 px-3 py-2 text-xs text-ink-900 backdrop-blur-sm transition hover:bg-ink-50"
        >
          退出展示
        </button>
        <PlaybackBar
          audioUrl={audioUrl}
          audioRef={audioRef}
          isPlaying={isPlaying}
          fileName={fileName}
          currentTime={currentTime}
          duration={duration}
          onPlayingChange={onPlayingChange}
          onPreparePlay={onPreparePlay}
          onStatusChange={onStatusChange}
        />
      </div>
    </main>
  );
}
