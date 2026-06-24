export type AppMode = "create" | "analyze" | "director" | "performance";

export type InspectorTab =
  | "audio"
  | "recommendation"
  | "scene"
  | "motifs"
  | "agent"
  | "report"
  | "project"
  | "params"
  | "logs";

export type WorkflowStepId =
  | "audio"
  | "analysis"
  | "recommendation"
  | "scene"
  | "motifs"
  | "render"
  | "agent"
  | "report"
  | "project";

export type WorkflowStepStatus = "pending" | "active" | "done" | "error";

export interface WorkflowStepState {
  id: WorkflowStepId;
  title: string;
  description: string;
  tab: InspectorTab;
  status: WorkflowStepStatus;
}

export interface SystemLog {
  id: string;
  time: string;
  type: "info" | "success" | "warning" | "agent" | "error";
  message: string;
}
