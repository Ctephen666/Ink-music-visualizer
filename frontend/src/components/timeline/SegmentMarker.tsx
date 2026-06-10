interface SegmentMarkerProps {
  label: string;
  startPercent: number;
  widthPercent: number;
  active: boolean;
}

export function SegmentMarker({ label, startPercent, widthPercent, active }: SegmentMarkerProps) {
  return (
    <div
      className={`absolute top-0 h-full border-l border-ink-50/10 px-2 py-1 text-[11px] ${
        active ? "text-ink-50" : "text-ink-300"
      }`}
      style={{ left: `${startPercent}%`, width: `${widthPercent}%` }}
    >
      <span className="truncate">{label}</span>
    </div>
  );
}
