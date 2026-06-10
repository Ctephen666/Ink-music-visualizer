import type { ChangeEvent } from "react";

export interface UploadedAudio {
  file: File;
  url: string;
}

interface AudioUploaderProps {
  fileName: string | null;
  onAudioSelected: (payload: UploadedAudio) => void;
  onStatusChange: (status: string) => void;
}

export function AudioUploader({ fileName, onAudioSelected, onStatusChange }: AudioUploaderProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const isSupported = file.type.includes("audio") || /\.(mp3|wav|ogg)$/i.test(file.name);
    if (!isSupported) {
      onStatusChange("仅支持 mp3 / wav / ogg 音频文件");
      return;
    }

    const url = URL.createObjectURL(file);
    onAudioSelected({ file, url });
    onStatusChange(`已载入音频：${file.name}`);
  };

  return (
    <section className="space-y-3">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-celadon-200/70">Audio Source</p>
        <h2 className="font-serif text-lg text-ink-50">音频输入</h2>
      </div>

      <label className="block cursor-pointer rounded-md border border-dashed border-ink-300/25 bg-black/20 px-4 py-5 text-center transition hover:border-celadon-400/70 hover:bg-ink-50/5">
        <input
          className="sr-only"
          type="file"
          accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/x-wav,audio/ogg,application/ogg"
          onChange={handleChange}
        />
        <span className="text-sm text-ink-50">选择本地 mp3 / wav / ogg</span>
        <span className="mt-2 block text-xs leading-5 text-ink-300">上传后使用 Web Audio API 实时分析音频特征。</span>
      </label>

      <div className="truncate rounded-md border border-ink-300/10 bg-black/25 px-3 py-2 text-xs text-ink-100">
        {fileName ?? "尚未选择音频"}
      </div>
    </section>
  );
}
