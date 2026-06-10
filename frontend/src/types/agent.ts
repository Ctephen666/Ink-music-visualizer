import type { AudioFeatures } from "./audio";
import type { VisualConfig, VisualTheme } from "./visual";

export interface AgentStyleRequest {
  user_prompt: string;
  audio_features: AudioFeatures;
  current_theme: VisualTheme;
}

export interface AgentStyleResponse {
  visual_config: VisualConfig;
  explanation: string;
}
