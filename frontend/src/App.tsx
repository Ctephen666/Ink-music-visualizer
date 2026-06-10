import { useEffect, useMemo, useRef, useState } from "react";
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
import type { VisualConfig } from "./types/visual";
import { getPreset } from "./utils/presets";
import { getSceneTemplate, selectSceneType } from "./rendering/scene/sceneTemplates";

function currentSegmentLabel(currentTime: number, duration: number) {
  if (!duration || !Number.isFinite(duration)) return "等待音乐";
  const progress = currentTime / duration;
  if (progress < 0.25) return "intro 起境";
  if (progress < 0.5) return "build 生长";
  if (progress < 0.78) return "climax 高潮";
  return "outro 收束";
}

function App() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSegmentRef = useRef("等待音乐");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("等待上传音频");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [visualConfig, setVisualConfig] = useState<VisualConfig>(() => getPreset("shan_shui_zen"));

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

  const currentSegment = currentSegmentLabel(currentTime, duration);

  useEffect(() => {
    if (currentSegment !== lastSegmentRef.current) {
      lastSegmentRef.current = currentSegment;
      if (currentSegment !== "等待音乐") addLog(`进入段落：${currentSegment}`);
    }
  }, [addLog, currentSegment]);

  const sceneBlueprint = useMemo(() => {
    const sceneType = selectSceneType(visualConfig.theme, {
      bass: features.bass,
      mid: features.mid,
      treble: features.treble,
      volume: features.volume,
      stillness: Math.max(0, 1 - features.volume * 0.68 - features.bass * 0.32),
    });
    return getSceneTemplate(sceneType);
  }, [features.bass, features.mid, features.treble, features.volume, visualConfig.theme]);

  const steps = workflowSteps({ hasAudio: Boolean(audioUrl), isPlaying, agentUpdated });

  const updateStatus = (nextStatus: string) => {
    setStatus(nextStatus);
  };

  const handleAudioSelected = ({ file, url }: UploadedAudio) => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(url);
    setFileName(file.name);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    resetFeatures();
    updateStatus(`已载入音频：${file.name}`);
    addLog(`上传音频：${file.name}`, "success");
  };

  const handleVisualConfigChange = (config: VisualConfig) => {
    setVisualConfig(config);
    addLog(`视觉配置更新：${config.theme}`, "success");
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
    if (!canvas) {
      updateStatus("当前没有可截图的画布");
      return;
    }

    const link = document.createElement("a");
    link.download = `ink-stage-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    updateStatus("已生成画卷截图");
    addLog("生成画卷截图", "success");
  };

  const handleReset = () => {
    audioRef.current?.pause();
    setAudioUrl(null);
    setFileName(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setVisualConfig(getPreset("shan_shui_zen"));
    setAgentUpdated(false);
    resetFeatures();
    updateStatus("已重置工作台");
    addLog("重置工作台", "info");
  };

  const handleEnterPerformance = () => {
    enterPerformanceMode();
    updateStatus("已进入展示模式");
    addLog("进入展示模式", "info");
  };

  const handleExitPerformance = () => {
    exitPerformanceMode();
    updateStatus("已退出展示模式");
    addLog("退出展示模式", "info");
  };

  const hiddenAudio = (
    <audio
      ref={audioRef}
      src={audioUrl ?? undefined}
      preload="metadata"
      className="hidden"
      onEnded={() => {
        setIsPlaying(false);
        updateStatus("播放结束");
        addLog("播放结束", "info");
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
          sceneType={sceneBlueprint.sceneType}
          onPlayingChange={setIsPlaying}
          onPreparePlay={attachAnalyzer}
          onStatusChange={updateStatus}
          onExit={handleExitPerformance}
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
          onEnterPerformance={handleEnterPerformance}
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
            sceneType={sceneBlueprint.sceneType}
            onPlayingChange={setIsPlaying}
            onPreparePlay={attachAnalyzer}
            onStatusChange={updateStatus}
            onScreenshot={handleScreenshot}
            onEnterPerformance={handleEnterPerformance}
          />
          <InspectorPanel
            activeTab={activeInspectorTab}
            onTabChange={setActiveInspectorTab}
            features={features}
            visualConfig={visualConfig}
            blueprint={sceneBlueprint}
            fileName={fileName}
            currentSegment={currentSegment}
            logs={systemLogs}
            onAudioSelected={handleAudioSelected}
            onVisualConfigChange={handleVisualConfigChange}
            onStatusChange={updateStatus}
            onLog={addLog}
            onAgentUpdated={() => setAgentUpdated(true)}
          />
        </div>

        <MusicTimeline currentTime={currentTime} duration={duration} currentSegment={currentSegment} />
      </div>
    </main>
  );
}

export default App;
