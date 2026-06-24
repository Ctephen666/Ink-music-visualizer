import type { AudioFeatures } from "./audio";
import type { AudioAnalysisResponse } from "./audio";
import type { VisualConfig, VisualTheme } from "./visual";

export interface AgentStyleRequest {
  user_prompt: string;
  audio_features: AudioFeatures;
  current_theme: VisualTheme;
  scene_blueprint?: unknown;
  audio_summary?: AudioAnalysisResponse | null;
}

export interface AgentStyleResponse {
  visual_config: VisualConfig;
  explanation: string;
  scene_patch?: ScenePatch;
}

export interface ScenePatch {
  addMotifs: string[];
  removeMotifs: string[];
  weaken: string[];
  strengthen: string[];
}

export interface SceneRecommendationResponse {
  recommendedTheme: VisualTheme;
  recommendedSceneType: string;
  sceneName: string;
  moodTags: string[];
  recommendedMotifs: string[];
  reason: string;
}

export interface SceneBlueprintResponse {
  sceneBlueprint: unknown;
  explanation: string;
}

export interface MotifPlanItem {
  type: string;
  displayName: string;
  enabled: boolean;
  layer: number;
  requiredAnchors: string[];
  matchedAnchors: string[];
  triggerFeatures: string[];
  reason: string;
}

export interface MotifMatchResponse {
  motifPlan: MotifPlanItem[];
  disabledMotifs: Array<{ type: string; reason: string }>;
}

export interface ReportResponse {
  title: string;
  summary: string;
  audioAnalysisText: string;
  sceneDesignText: string;
  mappingText: string;
  agentRoleText: string;
  innovationText: string;
}

export interface ProjectMeta {
  projectId: string;
  projectName: string;
  audioFileName?: string | null;
  createdAt: string;
  updatedAt: string;
}
