import type { AudioAnalysisResponse, AudioFeatures } from "../../types/audio";
import type { MotifMatchResponse, ProjectMeta, ReportResponse, SceneRecommendationResponse } from "../../types/agent";
import type { VisualConfig } from "../../types/visual";
import type { InspectorTab, SystemLog } from "../../state/appTypes";
import type { UploadedAudio } from "../AudioUploader";
import { AgentDirectorTab } from "./AgentDirectorTab";
import { AudioAnalysisTab } from "./AudioAnalysisTab";
import { MotifLibraryTab } from "./MotifLibraryTab";
import { ProjectTab } from "./ProjectTab";
import { ReportTab } from "./ReportTab";
import { SceneBlueprintTab } from "./SceneBlueprintTab";
import { SceneRecommendationTab } from "./SceneRecommendationTab";
import { SystemLogTab } from "./SystemLogTab";
import { VisualParamsTab } from "./VisualParamsTab";

interface InspectorPanelProps {
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  features: AudioFeatures;
  audioSummary: AudioAnalysisResponse | null;
  sceneRecommendation: SceneRecommendationResponse | null;
  sceneBlueprint: unknown;
  motifMatch: MotifMatchResponse | null;
  report: ReportResponse | null;
  projects: ProjectMeta[];
  projectName: string;
  visualConfig: VisualConfig;
  fileName: string | null;
  currentSegment: string;
  logs: SystemLog[];
  loading: Record<string, boolean>;
  onAudioSelected: (payload: UploadedAudio) => void;
  onAnalyzeAudio: () => void;
  onRecommendScene: () => void;
  onApplyRecommendation: () => void;
  onGenerateBlueprint: () => void;
  onMatchMotifs: () => void;
  onGenerateReport: () => void;
  onProjectNameChange: (value: string) => void;
  onSaveProject: () => void;
  onRefreshProjects: () => void;
  onLoadProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onVisualConfigChange: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
  onLog: (message: string, type?: SystemLog["type"]) => void;
  onAgentUpdated: () => void;
}

const TABS: Array<{ id: InspectorTab; label: string }> = [
  { id: "audio", label: "音频" },
  { id: "recommendation", label: "推荐" },
  { id: "scene", label: "蓝图" },
  { id: "motifs", label: "素材" },
  { id: "agent", label: "导演" },
  { id: "report", label: "报告" },
  { id: "project", label: "项目" },
  { id: "params", label: "参数" },
  { id: "logs", label: "日志" },
];

export function InspectorPanel(props: InspectorPanelProps) {
  const {
    activeTab,
    onTabChange,
    features,
    audioSummary,
    sceneRecommendation,
    sceneBlueprint,
    motifMatch,
    report,
    projects,
    projectName,
    visualConfig,
    fileName,
    currentSegment,
    logs,
    loading,
    onAudioSelected,
    onAnalyzeAudio,
    onRecommendScene,
    onApplyRecommendation,
    onGenerateBlueprint,
    onMatchMotifs,
    onGenerateReport,
    onProjectNameChange,
    onSaveProject,
    onRefreshProjects,
    onLoadProject,
    onDeleteProject,
    onVisualConfigChange,
    onStatusChange,
    onLog,
    onAgentUpdated,
  } = props;

  return (
    <aside className="flex min-h-0 flex-col border-l border-ink-300/10 bg-ink-900/82">
      <div className="border-b border-ink-300/10 px-4 py-4">
        <div className="text-xs uppercase tracking-[0.24em] text-celadon-200/70">检查器</div>
        <h2 className="mt-2 font-serif text-lg text-ink-50">创作检视</h2>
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
            audioSummary={audioSummary}
            analyzing={Boolean(loading.audio)}
            onAudioSelected={onAudioSelected}
            onAnalyzeAudio={onAnalyzeAudio}
            onStatusChange={onStatusChange}
          />
        )}
        {activeTab === "recommendation" && (
          <SceneRecommendationTab
            recommendation={sceneRecommendation}
            loading={Boolean(loading.recommendation)}
            onRecommend={onRecommendScene}
            onApply={onApplyRecommendation}
          />
        )}
        {activeTab === "scene" && <SceneBlueprintTab blueprint={sceneBlueprint} onGenerate={onGenerateBlueprint} loading={Boolean(loading.blueprint)} />}
        {activeTab === "motifs" && <MotifLibraryTab motifMatch={motifMatch} loading={Boolean(loading.motifs)} onMatch={onMatchMotifs} />}
        {activeTab === "agent" && (
          <AgentDirectorTab
            features={features}
            audioSummary={audioSummary}
            sceneBlueprint={sceneBlueprint}
            visualConfig={visualConfig}
            onVisualConfigChange={onVisualConfigChange}
            onStatusChange={onStatusChange}
            onLog={onLog}
            onAgentUpdated={onAgentUpdated}
          />
        )}
        {activeTab === "report" && <ReportTab report={report} loading={Boolean(loading.report)} onGenerate={onGenerateReport} />}
        {activeTab === "project" && (
          <ProjectTab
            projectName={projectName}
            onProjectNameChange={onProjectNameChange}
            projects={projects}
            loading={Boolean(loading.project)}
            onSave={onSaveProject}
            onRefresh={onRefreshProjects}
            onLoad={onLoadProject}
            onDelete={onDeleteProject}
          />
        )}
        {activeTab === "params" && (
          <VisualParamsTab visualConfig={visualConfig} onVisualConfigChange={onVisualConfigChange} onStatusChange={onStatusChange} />
        )}
        {activeTab === "logs" && <SystemLogTab logs={logs} />}
      </div>
    </aside>
  );
}