import type { AudioAnalysisResponse } from "../types/audio";
import type {
  AgentStyleRequest,
  AgentStyleResponse,
  MotifMatchResponse,
  ProjectMeta,
  ReportResponse,
  SceneBlueprintResponse,
  SceneRecommendationResponse,
} from "../types/agent";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE}${path}`, init);
    if (!response.ok) {
      const detail = await response.text();
      throw new ApiError(detail || `Request failed: ${path}`, response.status);
    }
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof Error ? error.message : "Network request failed");
  }
}

export const backendClient = {
  health: () => requestJson<Record<string, unknown>>("/api/health"),

  analyzeAudio: (file: File) => {
    const body = new FormData();
    body.append("file", file);
    return requestJson<AudioAnalysisResponse>("/api/audio/analyze", { method: "POST", body });
  },

  recommendScene: (payload: Record<string, unknown>) =>
    requestJson<SceneRecommendationResponse>("/api/agent/recommend-scene", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  generateSceneBlueprint: (payload: Record<string, unknown>) =>
    requestJson<SceneBlueprintResponse>("/api/agent/scene-blueprint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  updateAgentStyle: (payload: AgentStyleRequest) =>
    requestJson<AgentStyleResponse>("/api/agent/style", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  matchMotifs: (payload: Record<string, unknown>) =>
    requestJson<MotifMatchResponse>("/api/motifs/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  generateReport: (payload: Record<string, unknown>) =>
    requestJson<ReportResponse>("/api/agent/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  saveProject: (payload: Record<string, unknown>) =>
    requestJson<{ projectId: string; saved: boolean; project: Record<string, unknown> }>("/api/projects/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  listProjects: () => requestJson<ProjectMeta[]>("/api/projects"),
  loadProject: (id: string) => requestJson<Record<string, unknown>>(`/api/projects/${id}`),
  deleteProject: (id: string) =>
    requestJson<{ projectId: string; deleted: boolean }>(`/api/projects/${id}`, { method: "DELETE" }),
};
