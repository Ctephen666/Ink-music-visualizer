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
