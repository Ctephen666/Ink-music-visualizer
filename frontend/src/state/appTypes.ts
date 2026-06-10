export type AppMode = "create" | "analyze" | "director" | "performance";

export type InspectorTab = "audio" | "scene" | "agent" | "params" | "logs";

export type WorkflowStepId =
  | "audio"
  | "analysis"
  | "scene"
  | "render"
  | "agent"
  | "output";

export type WorkflowStepStatus = "pending" | "active" | "done";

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
  type: "info" | "success" | "warning" | "agent";
  message: string;
}
