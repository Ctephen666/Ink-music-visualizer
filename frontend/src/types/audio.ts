export interface AudioFeatures {
  volume: number;
  bass: number;
  mid: number;
  treble: number;
  beatLike: boolean;
}

export const EMPTY_AUDIO_FEATURES: AudioFeatures = {
  volume: 0,
  bass: 0,
  mid: 0,
  treble: 0,
  beatLike: false,
};

export interface AudioSegment {
  start: number;
  end: number;
  label: string;
  energy: number;
}

export interface AudioAnalysisResponse {
  duration: number;
  avgVolume: number;
  avgBass: number;
  avgMid: number;
  avgTreble: number;
  tempo: number;
  brightness: number;
  energyTrend: string;
  estimatedMood: string;
  segments: AudioSegment[];
  summaryText: string;
}
