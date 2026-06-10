import { useState } from "react";
import type { AudioFeatures } from "../../types/audio";
import type { AgentStyleResponse } from "../../types/agent";
import type { VisualConfig } from "../../types/visual";
import { getPresetLabel } from "../../utils/presets";

const AGENT_ENDPOINT = import.meta.env.VITE_AGENT_ENDPOINT ?? "http://localhost:8000/api/agent/style";

interface AgentDirectorTabProps {
  features: AudioFeatures;
  visualConfig: VisualConfig;
  onVisualConfigChange: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
  onLog: (message: string, type?: "info" | "success" | "warning" | "agent") => void;
  onAgentUpdated: () => void;
}

const QUICK_PROMPTS = ["更空灵", "江南烟雨", "增加飞鸟", "弱化墨滴", "增强山势"];

export function AgentDirectorTab({
  features,
  visualConfig,
  onVisualConfigChange,
  onStatusChange,
  onLog,
  onAgentUpdated,
}: AgentDirectorTabProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState(visualConfig.explanation ?? "Agent 尚未接收导演指令。");
  const [error, setError] = useState<string | null>(null);

  const submitPrompt = async (nextPrompt = prompt) => {
    const trimmedPrompt = nextPrompt.trim();
    if (!trimmedPrompt) {
      onStatusChange("请输入 Agent 指令");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(AGENT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_prompt: trimmedPrompt,
          audio_features: features,
          current_theme: visualConfig.theme,
        }),
      });

      if (!response.ok) {
        throw new Error(`Agent API returned ${response.status}`);
      }

      const data = (await response.json()) as AgentStyleResponse;
      const nextConfig = { ...data.visual_config, explanation: data.explanation };
      onVisualConfigChange(nextConfig);
      setExplanation(data.explanation);
      onAgentUpdated();
      onStatusChange(`Agent 已更新为${getPresetLabel(nextConfig.theme)}`);
      onLog(`Agent 应用指令：${trimmedPrompt}`, "agent");
    } catch (requestError) {
      console.warn(requestError);
      setError("Agent 调用失败：请检查后端服务、DashScope API Key 或 Ollama 模型状态。");
      onStatusChange("Agent 调用失败");
      onLog("Agent 调用失败", "warning");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">Agent 导演指令</h3>
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="例如：让高潮段山势更强，但保留更多雾气。"
          className="mt-3 min-h-28 w-full resize-none rounded-md border border-ink-300/15 bg-black/25 px-3 py-3 text-sm leading-6 text-ink-50 outline-none placeholder:text-ink-300/55 focus:border-celadon-200/70"
        />
        <button
          type="button"
          onClick={() => submitPrompt()}
          disabled={loading}
          className="mt-3 w-full rounded-md border border-celadon-200/45 bg-ink-50 px-4 py-2.5 text-sm font-medium text-ink-950 transition hover:bg-celadon-200 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? "Agent 思考中..." : "发送给 Agent"}
        </button>
        {error && <div className="mt-3 rounded-md border border-amber-200/25 bg-amber-950/20 px-3 py-2 text-xs text-amber-100">{error}</div>}
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">快捷指令</h3>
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
        <h3 className="text-sm font-medium text-ink-50">Agent 返回说明</h3>
        <p className="mt-2 text-sm leading-6 text-ink-300">{explanation}</p>
      </section>

      <section className="rounded-md border border-ink-300/12 bg-black/18 p-4">
        <h3 className="text-sm font-medium text-ink-50">当前 VisualConfig 摘要</h3>
        <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded bg-ink-950/70 p-3 text-xs leading-5 text-celadon-200">
          {JSON.stringify(visualConfig, null, 2)}
        </pre>
      </section>
    </div>
  );
}
