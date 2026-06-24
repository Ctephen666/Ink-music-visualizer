import type { AudioSegment } from "../../types/audio";
import { SegmentMarker } from "./SegmentMarker";

interface MusicTimelineProps {
  currentTime: number;
  duration: number;
  currentSegment: string;
  segments?: AudioSegment[];
}

const FALLBACK_SEGMENTS = [
  { label: "intro", start: 0, end: 0.25 },
  { label: "build", start: 0.25, end: 0.5 },
  { label: "climax", start: 0.5, end: 0.78 },
  { label: "outro", start: 0.78, end: 1 },
];

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "00:00";
  const minute = Math.floor(seconds / 60).toString().padStart(2, "0");
  const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minute}:${rest}`;
}

export function MusicTimeline({ currentTime, duration, currentSegment, segments }: MusicTimelineProps) {
  const progress = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;
  const normalized = segments?.length
    ? segments.map((segment) => ({
        label: segment.label,
        start: duration > 0 ? segment.start / duration : 0,
        end: duration > 0 ? segment.end / duration : 1,
      }))
    : FALLBACK_SEGMENTS;

  return (
    <footer className="border-t border-ink-300/10 bg-ink-950/95 px-5 py-3">
      <div className="mb-2 flex items-center justify-between text-xs text-ink-300">
        <span>Music Timeline</span>
        <span>
          {currentSegment} / {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>
      <div className="relative h-9 overflow-hidden rounded-md border border-ink-300/10 bg-black/25">
        {normalized.map((segment) => (
          <SegmentMarker
            key={`${segment.label}-${segment.start}`}
            label={segment.label}
            startPercent={segment.start * 100}
            widthPercent={(segment.end - segment.start) * 100}
            active={progress >= segment.start && progress < segment.end}
          />
        ))}
        <div className="absolute inset-y-0 left-0 bg-celadon-200/18" style={{ width: `${progress * 100}%` }} />
        <div className="absolute top-0 h-full w-px bg-ink-50" style={{ left: `${progress * 100}%` }} />
      </div>
    </footer>
  );
}