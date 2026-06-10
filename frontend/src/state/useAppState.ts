import { useMemo, useState } from "react";
import type { AppMode, InspectorTab, SystemLog, WorkflowStepState } from "./appTypes";

const WORKFLOW_TEMPLATE: Omit<WorkflowStepState, "status">[] = [
  { id: "audio", title: "音频输入", description: "上传国风音乐", tab: "audio" },
  { id: "analysis", title: "音频分析", description: "提取实时特征", tab: "audio" },
  { id: "scene", title: "场景蓝图", description: "生成山水结构", tab: "scene" },
  { id: "render", title: "水墨渲染", description: "驱动画卷舞台", tab: "params" },
  { id: "agent", title: "Agent 导演", description: "自然语言调度", tab: "agent" },
  { id: "output", title: "结果输出", description: "展示与截图", tab: "logs" },
];

function makeLogId() {
  return `log_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function currentTimeLabel() {
  return new Date().toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

interface WorkflowFlags {
  hasAudio: boolean;
  isPlaying: boolean;
  agentUpdated: boolean;
}

export function useAppState() {
  const [appMode, setAppMode] = useState<AppMode>("create");
  const [activeInspectorTab, setActiveInspectorTab] = useState<InspectorTab>("audio");
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([
    {
      id: "boot",
      time: currentTimeLabel(),
      type: "info",
      message: "系统已进入创作工作台，等待上传音频。",
    },
  ]);
  const [agentUpdated, setAgentUpdated] = useState(false);

  const addLog = (message: string, type: SystemLog["type"] = "info") => {
    setSystemLogs((logs) =>
      [
        {
          id: makeLogId(),
          time: currentTimeLabel(),
          type,
          message,
        },
        ...logs,
      ].slice(0, 80),
    );
  };

  const workflowSteps = useMemo(
    () =>
      (flags: WorkflowFlags): WorkflowStepState[] =>
        WORKFLOW_TEMPLATE.map((step) => {
          if (step.id === "audio") {
            return { ...step, status: flags.hasAudio ? "done" : "active" };
          }
          if (step.id === "analysis") {
            return { ...step, status: flags.hasAudio ? (flags.isPlaying ? "active" : "done") : "pending" };
          }
          if (step.id === "scene") {
            return { ...step, status: flags.hasAudio ? "done" : "pending" };
          }
          if (step.id === "render") {
            return { ...step, status: flags.hasAudio ? (flags.isPlaying ? "active" : "done") : "pending" };
          }
          if (step.id === "agent") {
            return { ...step, status: flags.agentUpdated ? "done" : flags.hasAudio ? "active" : "pending" };
          }
          return { ...step, status: appMode === "performance" ? "active" : flags.hasAudio ? "done" : "pending" };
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
