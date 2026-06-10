import type { AudioFeatures } from "../types/audio";

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

// 【频段统计】把指定 Hz 范围映射到频谱数组下标，并计算该频段平均能量。
function averageFrequencyRange(
  frequencyData: Uint8Array,
  sampleRate: number,
  fftSize: number,
  minHz: number,
  maxHz: number,
) {
  const nyquist = sampleRate / 2;
  const startIndex = Math.max(0, Math.floor((minHz / nyquist) * frequencyData.length));
  const endIndex = Math.min(
    frequencyData.length - 1,
    Math.ceil((maxHz / nyquist) * frequencyData.length),
  );

  if (endIndex <= startIndex) {
    return 0;
  }

  let sum = 0;
  for (let index = startIndex; index <= endIndex; index += 1) {
    sum += frequencyData[index] / 255;
  }

  return clamp01(sum / (endIndex - startIndex + 1));
}

function calculateVolume(timeData: Uint8Array) {
  if (!timeData.length) {
    return 0;
  }

  let sumSquares = 0;
  for (const sample of timeData) {
    const centered = (sample - 128) / 128;
    sumSquares += centered * centered;
  }

  // 【响度估计】RMS 更接近人耳对响度的感知，系数用于增强动画响应。
  return clamp01(Math.sqrt(sumSquares / timeData.length) * 1.8);
}

// 【特征提取】将 AnalyserNode 原始数据压缩为可视化系统需要的稳定特征对象。
export function extractAudioFeatures(
  frequencyData: Uint8Array,
  timeData: Uint8Array,
  sampleRate: number,
  fftSize: number,
  previousVolume: number,
): AudioFeatures {
  const volume = calculateVolume(timeData);
  const bass = averageFrequencyRange(frequencyData, sampleRate, fftSize, 20, 250);
  const mid = averageFrequencyRange(frequencyData, sampleRate, fftSize, 250, 2000);
  const treble = averageFrequencyRange(frequencyData, sampleRate, fftSize, 2000, 9000);

  const beatLike =
    bass > 0.48 && bass > mid * 1.12 && (volume - previousVolume > 0.035 || bass > 0.68);

  return {
    volume: clamp01(volume),
    bass: clamp01(bass),
    mid: clamp01(mid),
    treble: clamp01(treble),
    beatLike,
  };
}

export function formatFeature(value: number) {
  return value.toFixed(2);
}
