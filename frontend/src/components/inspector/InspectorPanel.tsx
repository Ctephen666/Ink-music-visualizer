import type { AudioFeatures } from "../../types/audio";
import type { VisualConfig } from "../../types/visual";
import type { SceneBlueprint } from "../../rendering/scene/SceneBlueprint";
import type { InspectorTab, SystemLog } from "../../state/appTypes";
import type { UploadedAudio } from "../AudioUploader";
import { AgentDirectorTab } from "./AgentDirectorTab";
import { AudioAnalysisTab } from "./AudioAnalysisTab";
import { SceneBlueprintTab } from "./SceneBlueprintTab";
import { SystemLogTab } from "./SystemLogTab";
import { VisualParamsTab } from "./VisualParamsTab";

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  features: AudioFeatures;
  visualConfig: VisualConfig;
  blueprint: SceneBlueprint | null;
  fileName: string | null;
  currentSegment: string;
  logs: SystemLog[];
  onAudioSelected: (payload: UploadedAudio) => void;
  onVisualConfigChange: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
  onLog: (message: string, type?: SystemLog["type"]) => void;
  onAgentUpdated: () => void;
}

const TABS: Array<{ id: InspectorTab; label: string }> = [
  { id: "audio", label: "音频分析" },
  { id: "scene", label: "场景蓝图" },
  { id: "agent", label: "Agent 导演" },
  { id: "params", label: "视觉参数" },
  { id: "logs", label: "系统日志" },
];

export function InspectorPanel({
  activeTab,
  onTabChange,
  features,
  visualConfig,
  blueprint,
  fileName,
  currentSegment,
  logs,
  onAudioSelected,
  onVisualConfigChange,
  onStatusChange,
  onLog,
  onAgentUpdated,
}: InspectorPanelProps) {
  return (
    <aside className="flex min-h-0 flex-col border-l border-ink-300/10 bg-ink-900/82">
      <div className="border-b border-ink-300/10 px-4 py-4">
        <div className="text-xs uppercase tracking-[0.24em] text-celadon-200/70">Inspector</div>
        <h2 className="mt-2 font-serif text-lg text-ink-50">系统检查器</h2>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-ink-300/10 px-3 py-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`rounded px-2.5 py-1.5 text-xs transition ${
              activeTab === tab.id ? "bg-ink-50 text-ink-950" : "text-ink-300 hover:bg-ink-50/10 hover:text-ink-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {activeTab === "audio" && (
          <AudioAnalysisTab
            features={features}
            fileName={fileName}
            currentSegment={currentSegment}
            onAudioSelected={onAudioSelected}
            onStatusChange={onStatusChange}
          />
        )}
        {activeTab === "scene" && <SceneBlueprintTab blueprint={blueprint} />}
        {activeTab === "agent" && (
          <AgentDirectorTab
            features={features}
            visualConfig={visualConfig}
            onVisualConfigChange={onVisualConfigChange}
            onStatusChange={onStatusChange}
            onLog={onLog}
            onAgentUpdated={onAgentUpdated}
          />
        )}
        {activeTab === "params" && (
          <VisualParamsTab
            visualConfig={visualConfig}
            onVisualConfigChange={onVisualConfigChange}
            onStatusChange={onStatusChange}
          />
        )}
        {activeTab === "logs" && <SystemLogTab logs={logs} />}
      </div>
    </aside>
  );
}
