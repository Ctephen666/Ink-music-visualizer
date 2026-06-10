import { AudioUploader, type UploadedAudio } from "../AudioUploader";

interface AudioSourcePanelProps {
  fileName: string | null;
  onAudioSelected: (payload: UploadedAudio) => void;
  onStatusChange: (status: string) => void;
}

export function AudioSourcePanel({ fileName, onAudioSelected, onStatusChange }: AudioSourcePanelProps) {
  return (
    <div className="rounded-md border border-ink-300/12 bg-black/18 p-4">
      <AudioUploader fileName={fileName} onAudioSelected={onAudioSelected} onStatusChange={onStatusChange} />
    </div>
  );
}
