import { useMemo, useState } from "react";
import type { AppMode, InspectorTab, SystemLog, WorkflowStepState } from "./appTypes";

const WORKFLOW_TEMPLATE: Omit<WorkflowStepState, "status">[] = [
  { id: "audio", title: "音频输入", description: "上传或选择音乐", tab: "audio" },
  { id: "analysis", title: "音频分析", description: "全曲摘要", tab: "audio" },
  { id: "recommendation", title: "情绪推荐", description: "主题与场景建议", tab: "recommendation" },
  { id: "scene", title: "场景蓝图", description: "规范化的景观结构", tab: "scene" },
  { id: "motifs", title: "素材匹配", description: "资源库匹配", tab: "motifs" },
  { id: "render", title: "水墨渲染", description: "画布视觉输出", tab: "params" },
  { id: "agent", title: "Agent 导演", description: "自然语言调优", tab: "agent" },
  { id: "report", title: "报告", description: "说明文本", tab: "report" },
  { id: "project", title: "项目", description: "保存与加载工程", tab: "project" },
];

function makeLogId() {
  return `log_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function currentTimeLabel() {
  return new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

interface WorkflowFlags {
  hasAudio: boolean;
  isPlaying: boolean;
  agentUpdated: boolean;
  hasAudioSummary?: boolean;
  hasRecommendation?: boolean;
  hasBlueprint?: boolean;
  hasMotifPlan?: boolean;
  hasReport?: boolean;
  hasProject?: boolean;
}

export function useAppState() {
  const [appMode, setAppMode] = useState<AppMode>("create");
  const [activeInspectorTab, setActiveInspectorTab] = useState<InspectorTab>("audio");
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([
    { id: "boot", time: currentTimeLabel(), type: "info", message: "创作工作区已就绪。" },
  ]);
  const [agentUpdated, setAgentUpdated] = useState(false);

  const addLog = (message: string, type: SystemLog["type"] = "info") => {
    setSystemLogs((logs) => [{ id: makeLogId(), time: currentTimeLabel(), type, message }, ...logs].slice(0, 80));
  };

  const workflowSteps = useMemo(
    () =>
      (flags: WorkflowFlags): WorkflowStepState[] =>
        WORKFLOW_TEMPLATE.map((step) => {
          if (step.id === "audio") return { ...step, status: flags.hasAudio ? "done" : "active" };
          if (step.id === "analysis") return { ...step, status: flags.hasAudioSummary ? "done" : flags.hasAudio ? "active" : "pending" };
          if (step.id === "recommendation") return { ...step, status: flags.hasRecommendation ? "done" : flags.hasAudioSummary ? "active" : "pending" };
          if (step.id === "scene") return { ...step, status: flags.hasBlueprint ? "done" : flags.hasRecommendation ? "active" : "pending" };
          if (step.id === "motifs") return { ...step, status: flags.hasMotifPlan ? "done" : flags.hasBlueprint ? "active" : "pending" };
          if (step.id === "render") return { ...step, status: flags.hasAudio ? (flags.isPlaying ? "active" : "done") : "pending" };
          if (step.id === "agent") return { ...step, status: flags.agentUpdated ? "done" : flags.hasMotifPlan ? "active" : "pending" };
          if (step.id === "report") return { ...step, status: flags.hasReport ? "done" : flags.hasMotifPlan ? "active" : "pending" };
          if (step.id === "project") return { ...step, status: flags.hasProject ? "done" : flags.hasReport ? "active" : "pending" };
          return { ...step, status: appMode === "performance" ? "active" : "pending" };
        }),
    [appMode],
  );

  const enterPerformanceMode = () => setAppMode("performance");
  const exitPerformanceMode = () => setAppMode("create");

  return {
    appMode,
    setAppMode,
    activeInspectorTab,
    setActiveInspectorTab,
    systemLogs,
    addLog,
    agentUpdated,
    setAgentUpdated,
    workflowSteps,
    enterPerformanceMode,
    exitPerformanceMode,
  };
}