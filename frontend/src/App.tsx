import { useEffect, useMemo, useRef, useState } from "react";
import { backendClient } from "./api/backendClient";
import { FullscreenStage } from "./components/stage/FullscreenStage";
import { InkStage } from "./components/stage/InkStage";
import { TopBar } from "./components/topbar/TopBar";
import { WorkflowSidebar } from "./components/workflow/WorkflowSidebar";
import { InspectorPanel } from "./components/inspector/InspectorPanel";
import { MusicTimeline } from "./components/timeline/MusicTimeline";
import type { UploadedAudio } from "./components/AudioUploader";
import { useAudioAnalyzer } from "./hooks/useAudioAnalyzer";
import type { AppMode } from "./state/appTypes";
import { useAppState } from "./state/useAppState";
import type { AudioAnalysisResponse } from "./types/audio";
import type { MotifMatchResponse, ProjectMeta, ReportResponse, SceneRecommendationResponse } from "./types/agent";
import type { VisualConfig } from "./types/visual";
import { getPreset } from "./utils/presets";
import { getSceneTemplate, selectSceneType } from "./rendering/scene/sceneTemplates";

function currentSegmentLabel(currentTime: number, duration: number, audioSummary: AudioAnalysisResponse | null) {
  if (audioSummary?.segments.length) {
    const segment = audioSummary.segments.find((item) => currentTime >= item.start && currentTime <= item.end);
    if (segment) return segment.label;
  }
  if (!duration || !Number.isFinite(duration)) return "等待";
  const progress = currentTime / duration;
  if (progress < 0.25) return "前奏";
  if (progress < 0.5) return "发展";
  if (progress < 0.78) return "高潮";
  return "尾声";
}

function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSegmentRef = useRef("等待");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("等待音频");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [visualConfig, setVisualConfig] = useState<VisualConfig>(() => getPreset("shan_shui_zen"));
  const [audioSummary, setAudioSummary] = useState<AudioAnalysisResponse | null>(null);
  const [sceneRecommendation, setSceneRecommendation] = useState<SceneRecommendationResponse | null>(null);
  const [sceneBlueprint, setSceneBlueprint] = useState<unknown | null>(null);
  const [motifMatch, setMotifMatch] = useState<MotifMatchResponse | null>(null);
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [projects, setProjects] = useState<ProjectMeta[]>([]);
  const [projectName, setProjectName] = useState("水墨音乐工程");
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const { features, attachAnalyzer, resetFeatures } = useAudioAnalyzer(audioRef);
  const {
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
  } = useAppState();

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const renderScene = useMemo(() => {
    const sceneType = selectSceneType(visualConfig.theme, {
      bass: features.bass,
      mid: features.mid,
      treble: features.treble,
      volume: features.volume,
      stillness: Math.max(0, 1 - features.volume * 0.68 - features.bass * 0.32),
    });
    return getSceneTemplate(sceneType);
  }, [features.bass, features.mid, features.treble, features.volume, visualConfig.theme]);

  const currentSegment = currentSegmentLabel(currentTime, duration, audioSummary);

  useEffect(() => {
    if (currentSegment !== lastSegmentRef.current) {
      lastSegmentRef.current = currentSegment;
      if (currentSegment !== "等待") addLog(`进入分段：${currentSegment}`);
    }
  }, [addLog, currentSegment]);

  const steps = workflowSteps({
    hasAudio: Boolean(audioUrl),
    isPlaying,
    agentUpdated,
    hasAudioSummary: Boolean(audioSummary),
    hasRecommendation: Boolean(sceneRecommendation),
    hasBlueprint: Boolean(sceneBlueprint),
    hasMotifPlan: Boolean(motifMatch),
    hasReport: Boolean(report),
    hasProject: Boolean(currentProjectId),
  });

  const setBusy = (key: string, value: boolean) => setLoading((current) => ({ ...current, [key]: value }));

  const handleAudioSelected = (payload: UploadedAudio) => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(payload.file);
    setAudioUrl(payload.url);
    setFileName(payload.file.name);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioSummary(null);
    setSceneRecommendation(null);
    setSceneBlueprint(null);
    setMotifMatch(null);
    setReport(null);
    setCurrentProjectId(null);
    resetFeatures();
    setStatus(`已载入音频：${payload.file.name}`);
    addLog(`已上传音频：${payload.file.name}`, "success");
  };

  const handleAnalyzeAudio = async () => {
    if (!audioFile) return;
    setBusy("audio", true);
    try {
      const summary = await backendClient.analyzeAudio(audioFile);
      setAudioSummary(summary);
      setDuration((current) => current || summary.duration);
      setActiveInspectorTab("recommendation");
      setStatus("音频分析完成");
      addLog("音频分析完成", "success");
    } catch (error) {
      addLog(`音频分析失败：${error instanceof Error ? error.message : "unknown"}`, "warning");
      setStatus("音频分析失败");
    } finally {
      setBusy("audio", false);
    }
  };

  const handleRecommendScene = async () => {
    setBusy("recommendation", true);
    try {
      const recommendation = await backendClient.recommendScene({
        user_prompt: "Recommend a Chinese ink landscape scene",
        audio_summary: audioSummary,
        current_theme: visualConfig.theme,
      });
      setSceneRecommendation(recommendation);
      setActiveInspectorTab("scene");
      addLog(`推荐场景：${recommendation.recommendedSceneType}`, "success");
    } catch (error) {
      addLog(`Recommendation failed: ${error instanceof Error ? error.message : "unknown"}`, "warning");
    } finally {
      setBusy("recommendation", false);
    }
  };

  const handleApplyRecommendation = () => {
    if (!sceneRecommendation) return;
    setVisualConfig({ ...getPreset(sceneRecommendation.recommendedTheme), explanation: sceneRecommendation.reason });
    setStatus(`已应用推荐：${sceneRecommendation.sceneName}`);
    addLog(`已应用主题：${sceneRecommendation.recommendedTheme}`, "success");
  };

  const handleGenerateBlueprint = async () => {
    setBusy("blueprint", true);
    try {
      const response = await backendClient.generateSceneBlueprint({
        user_prompt: "Generate a coherent ink landscape blueprint",
        audio_summary: audioSummary,
        current_theme: visualConfig.theme,
        recommended_scene_type: sceneRecommendation?.recommendedSceneType,
      });
      setSceneBlueprint(response.sceneBlueprint);
      setActiveInspectorTab("motifs");
      addLog("场景蓝图已生成", "success");
    } catch (error) {
      addLog(`蓝图生成失败：${error instanceof Error ? error.message : "unknown"}`, "warning");
    } finally {
      setBusy("blueprint", false);
    }
  };

  const handleMatchMotifs = async () => {
    const blueprint = sceneBlueprint ?? renderScene;
    setBusy("motifs", true);
    try {
      const result = await backendClient.matchMotifs({ scene_blueprint: blueprint, theme: visualConfig.theme });
      setMotifMatch(result);
      setActiveInspectorTab("agent");
      addLog(`匹配到 ${result.motifPlan.length} 个素材`, "success");
    } catch (error) {
      addLog(`素材匹配失败：${error instanceof Error ? error.message : "unknown"}`, "warning");
    } finally {
      setBusy("motifs", false);
    }
  };

  const handleGenerateReport = async () => {
    setBusy("report", true);
    try {
      const result = await backendClient.generateReport({
        audio_summary: audioSummary,
        scene_blueprint: sceneBlueprint ?? renderScene,
        visual_config: visualConfig,
        motif_plan: motifMatch?.motifPlan ?? [],
        user_prompt: "Generate course report text",
      });
      setReport(result);
      setActiveInspectorTab("project");
      addLog("报告已生成", "success");
    } catch (error) {
      addLog(`报告生成失败：${error instanceof Error ? error.message : "unknown"}`, "warning");
    } finally {
      setBusy("report", false);
    }
  };

  const handleRefreshProjects = async () => {
    setBusy("project", true);
    try {
      setProjects(await backendClient.listProjects());
    } catch (error) {
      addLog(`项目列表获取失败：${error instanceof Error ? error.message : "unknown"}`, "warning");
    } finally {
      setBusy("project", false);
    }
  };

  const handleSaveProject = async () => {
    setBusy("project", true);
    try {
      const response = await backendClient.saveProject({
        projectName,
        audioFileName: fileName,
        audioSummary: audioSummary,
        sceneBlueprint: sceneBlueprint ?? renderScene,
        visualConfig,
        motifPlan: motifMatch?.motifPlan ?? [],
        report,
      });
      setCurrentProjectId(response.projectId);
      await handleRefreshProjects();
      addLog(`项目已保存：${response.projectId}`, "success");
    } catch (error) {
      addLog(`项目保存失败：${error instanceof Error ? error.message : "unknown"}`, "warning");
    } finally {
      setBusy("project", false);
    }
  };

  const handleLoadProject = async (id: string) => {
    const project = await backendClient.loadProject(id);
    setCurrentProjectId(id);
    setProjectName(String(project.projectName ?? "Ink music project"));
    setAudioSummary((project.audioSummary as AudioAnalysisResponse) ?? null);
    setSceneBlueprint(project.sceneBlueprint ?? null);
    setVisualConfig((project.visualConfig as VisualConfig) ?? visualConfig);
    setMotifMatch(project.motifPlan ? { motifPlan: project.motifPlan as any[], disabledMotifs: [] } : null);
    setReport((project.report as ReportResponse) ?? null);
    setFileName((project.audioFileName as string) ?? null);
    addLog(`已载入项目：${id}`, "success");
  };

  const handleDeleteProject = async (id: string) => {
    await backendClient.deleteProject(id);
    await handleRefreshProjects();
    addLog(`已删除项目：${id}`, "info");
  };

  const handleVisualConfigChange = (config: VisualConfig) => {
    setVisualConfig(config);
    addLog(`视觉配置已更新：${config.theme}`, "success");
  };

  const handleModeChange = (mode: AppMode) => {
    setAppMode(mode);
    if (mode === "analyze") setActiveInspectorTab("audio");
    if (mode === "director") setActiveInspectorTab("agent");
    if (mode === "create") setActiveInspectorTab("params");
    if (mode === "performance") enterPerformanceMode();
  };

  const handleScreenshot = () => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `ink-stage-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    addLog("已导出截屏", "success");
  };

  const handleReset = () => {
    audioRef.current?.pause();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioFile(null);
    setAudioUrl(null);
    setFileName(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setVisualConfig(getPreset("shan_shui_zen"));
    setAudioSummary(null);
    setSceneRecommendation(null);
    setSceneBlueprint(null);
    setMotifMatch(null);
    setReport(null);
    setCurrentProjectId(null);
    setAgentUpdated(false);
    resetFeatures();
    setStatus("工作区已重置");
    addLog("工作区已重置", "info");
  };

  const hiddenAudio = (
    <audio
      ref={audioRef}
      src={audioUrl ?? undefined}
      preload="metadata"
      className="hidden"
      onEnded={() => {
        setIsPlaying(false);
        setStatus("播放已结束");
      }}
      onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
      onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
    />
  );

  if (appMode === "performance") {
    return (
      <>
        {hiddenAudio}
        <FullscreenStage
          features={features}
          visualConfig={visualConfig}
          isPlaying={isPlaying}
          audioUrl={audioUrl}
          audioRef={audioRef}
          fileName={fileName}
          currentTime={currentTime}
          duration={duration}
          sceneType={String((sceneBlueprint as any)?.sceneType ?? renderScene.sceneType)}
          onPlayingChange={setIsPlaying}
          onPreparePlay={attachAnalyzer}
          onStatusChange={setStatus}
          onExit={() => exitPerformanceMode()}
        />
      </>
    );
  }

  return (
    <main className="h-screen overflow-hidden bg-ink-950 text-ink-50">
      {hiddenAudio}
      <div className="flex h-full flex-col">
        <TopBar
          mode={appMode}
          status={status}
          onModeChange={handleModeChange}
          onScreenshot={handleScreenshot}
          onReset={handleReset}
          onEnterPerformance={enterPerformanceMode}
        />

        <div className="grid min-h-0 flex-1 grid-cols-[280px_minmax(0,1fr)_390px]">
          <WorkflowSidebar steps={steps} activeTab={activeInspectorTab} onStepSelect={setActiveInspectorTab} />
          <InkStage
            features={features}
            visualConfig={visualConfig}
            isPlaying={isPlaying}
            audioUrl={audioUrl}
            audioRef={audioRef}
            fileName={fileName}
            currentTime={currentTime}
            duration={duration}
            sceneType={String((sceneBlueprint as any)?.sceneType ?? renderScene.sceneType)}
            onPlayingChange={setIsPlaying}
            onPreparePlay={attachAnalyzer}
            onStatusChange={setStatus}
            onScreenshot={handleScreenshot}
            onEnterPerformance={enterPerformanceMode}
          />
          <InspectorPanel
            activeTab={activeInspectorTab}
            onTabChange={setActiveInspectorTab}
            features={features}
            audioSummary={audioSummary}
            sceneRecommendation={sceneRecommendation}
            sceneBlueprint={sceneBlueprint ?? renderScene}
            motifMatch={motifMatch}
            report={report}
            projects={projects}
            projectName={projectName}
            visualConfig={visualConfig}
            fileName={fileName}
            currentSegment={currentSegment}
            logs={systemLogs}
            loading={loading}
            onAudioSelected={handleAudioSelected}
            onAnalyzeAudio={handleAnalyzeAudio}
            onRecommendScene={handleRecommendScene}
            onApplyRecommendation={handleApplyRecommendation}
            onGenerateBlueprint={handleGenerateBlueprint}
            onMatchMotifs={handleMatchMotifs}
            onGenerateReport={handleGenerateReport}
            onProjectNameChange={setProjectName}
            onSaveProject={handleSaveProject}
            onRefreshProjects={handleRefreshProjects}
            onLoadProject={handleLoadProject}
            onDeleteProject={handleDeleteProject}
            onVisualConfigChange={handleVisualConfigChange}
            onStatusChange={setStatus}
            onLog={addLog}
            onAgentUpdated={() => setAgentUpdated(true)}
          />
        </div>

        <MusicTimeline currentTime={currentTime} duration={duration} currentSegment={currentSegment} segments={audioSummary?.segments} />
      </div>
    </main>
  );
}

export default App;