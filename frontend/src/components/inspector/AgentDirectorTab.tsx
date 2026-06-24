import { useState } from "react";
import { backendClient } from "../../api/backendClient";
import type { AudioAnalysisResponse, AudioFeatures } from "../../types/audio";
import type { AgentStyleResponse } from "../../types/agent";
import type { VisualConfig } from "../../types/visual";
import { getPresetLabel } from "../../utils/presets";

interface AgentDirectorTabProps {
  features: AudioFeatures;
  audioSummary: AudioAnalysisResponse | null;
  sceneBlueprint: unknown;
  visualConfig: VisualConfig;
  onVisualConfigChange: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
  onLog: (message: string, type?: "info" | "success" | "warning" | "agent" | "error") => void;
  onAgentUpdated: () => void;
}

const QUICK_PROMPTS = ["More empty space", "Weaken ink drops", "Add birds", "Add cloud mist", "Stronger mountains", "Jiangnan rain", "Xianxia cloud", "Heavy ink valley"];

export function AgentDirectorTab({
  features,
  audioSummary,
  sceneBlueprint,
  visualConfig,
  onVisualConfigChange,
  onStatusChange,
  onLog,
  onAgentUpdated,
}: AgentDirectorTabProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState("Agent 尚未收到导演提示。");
  const [error, setError] = useState<string | null>(null);

  const submitPrompt = async (nextPrompt = prompt) => {
    const trimmedPrompt = nextPrompt.trim();
    if (!trimmedPrompt) {
      onStatusChange("请输入 Agent 提示");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = (await backendClient.updateAgentStyle({
        user_prompt: trimmedPrompt,
        audio_features: features,
        current_theme: visualConfig.theme,
        audio_summary: audioSummary,
        scene_blueprint: sceneBlueprint,
      })) as AgentStyleResponse;
      const nextConfig = { ...data.visual_config, explanation: data.explanation };
      onVisualConfigChange(nextConfig);
      setExplanation(data.explanation);
      onAgentUpdated();
      onStatusChange(`Agent 已更新主题为 ${getPresetLabel(nextConfig.theme)}`);
      onLog(`Agent 应用提示：${trimmedPrompt}`, "agent");
    } catch (requestError) {
      console.warn(requestError);
      setError("Agent 请求失败，后端可能使用了回退默认值。");
      onStatusChange("Agent 请求失败");
      onLog("Agent 请求失败", "warning");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">Agent Director</h3>
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Example: make the scene more airy, add birds and soften ink drops."
          className="mt-3 min-h-28 w-full resize-none rounded-md border border-ink-300/15 bg-black/25 px-3 py-3 text-sm leading-6 text-ink-50 outline-none placeholder:text-ink-300/55 focus:border-celadon-200/70"
        />
        <button
          type="button"
          onClick={() => submitPrompt()}
          disabled={loading}
          className="mt-3 w-full rounded-md border border-celadon-200/45 bg-ink-50 px-4 py-2.5 text-sm font-medium text-ink-950 transition hover:bg-celadon-200 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? "Thinking..." : "Send to Agent"}
        </button>
        {error && <div className="mt-3 rounded-md border border-amber-200/25 bg-amber-950/20 px-3 py-2 text-xs text-amber-100">{error}</div>}
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">Quick Prompts</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setPrompt(item);
                submitPrompt(item);
              }}
              className="rounded-md border border-ink-300/15 bg-black/20 px-3 py-1.5 text-xs text-ink-100 transition hover:border-celadon-200/45 hover:text-ink-50"
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">Agent Explanation</h3>
        <p className="mt-2 text-sm leading-6 text-ink-300">{explanation}</p>
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">Current VisualConfig</h3>
        <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded bg-ink-950/70 p-3 text-xs leading-5 text-celadon-200">
          {JSON.stringify(visualConfig, null, 2)}
        </pre>
      </section>
    </div>
  );
}