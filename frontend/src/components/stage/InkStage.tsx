import type { RefObject } from "react";
import { InkCanvas } from "../InkCanvas";
import type { AudioFeatures } from "../../types/audio";
import type { VisualConfig } from "../../types/visual";
import { getPresetLabel } from "../../utils/presets";
import { PlaybackBar } from "./PlaybackBar";
import { StageOverlay } from "./StageOverlay";

interface InkStageProps {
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
  onScreenshot: () => void;
  onEnterPerformance: () => void;
}

export function InkStage({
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
  onScreenshot,
  onEnterPerformance,
}: InkStageProps) {
  return (
    <section className="relative min-h-0 flex-1 overflow-hidden bg-black/20 p-4">
      <div className="relative h-full min-h-[520px] overflow-hidden rounded-md border border-ink-300/15 bg-ink-100 p-2 shadow-ink">
        <InkCanvas features={features} visualConfig={visualConfig} isPlaying={isPlaying} />
        <StageOverlay
          themeLabel={getPresetLabel(visualConfig.theme)}
          sceneType={sceneType}
          isPlaying={isPlaying}
          onScreenshot={onScreenshot}
          onEnterPerformance={onEnterPerformance}
        />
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
    </section>
  );
}
