import { useState } from "react";
import type { AudioFeatures } from "../types/audio";
import type { AgentStyleResponse } from "../types/agent";
import type { VisualConfig } from "../types/visual";
import { getPresetLabel } from "../utils/presets";

const AGENT_ENDPOINT =
  import.meta.env.VITE_AGENT_ENDPOINT ?? "http://localhost:8000/api/agent/style";

// 【组件职责】接收自然语言指令，调用 Agent 风格接口，并把结果写回 VisualConfig。
interface AgentPanelProps {
  features: AudioFeatures;
  visualConfig: VisualConfig;
  onVisualConfigChange: (config: VisualConfig) => void;
  onStatusChange: (status: string) => void;
}

export function AgentPanel({
  features,
  visualConfig,
  onVisualConfigChange,
  onStatusChange,
}: AgentPanelProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState(
    visualConfig.explanation ?? "Agent 尚未接收指令。",
  );
  const [lastConfig, setLastConfig] = useState<VisualConfig>(visualConfig);
  const [error, setError] = useState<string | null>(null);

  // 【结果应用】后端返回标准 AgentStyleResponse，前端据此统一更新视觉参数。
  const applyAgentResponse = (data: AgentStyleResponse) => {
    const nextConfig = {
      ...data.visual_config,
      explanation: data.explanation,
    };
    onVisualConfigChange(nextConfig);
    setLastConfig(nextConfig);
    setExplanation(data.explanation);
    setError(null);
    onStatusChange(`Agent 已切换到${getPresetLabel(nextConfig.theme)}模式`);
  };

  // 【接口调用】统一通过后端 Agent Provider 调用 DashScope 或 Ollama。
  const handleSubmit = async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      onStatusChange("请输入 Agent 指令");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(AGENT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
      applyAgentResponse(data);
    } catch (requestError) {
      console.warn(requestError);
      setError("Agent 调用失败：请检查后端是否启动、DASHSCOPE_API_KEY 是否配置，或 Ollama 模型是否已拉取。");
      onStatusChange("Agent 调用失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="flex h-full flex-col gap-4">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-celadon-200/70">Agent</p>
        <h2 className="font-serif text-2xl text-ink-50">自然语言调度</h2>
      </div>

      <textarea
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        placeholder="例如：更空灵一点 / 改成江南烟雨 / 让高潮部分更有气势"
        className="min-h-32 resize-none rounded-md border border-ink-300/20 bg-black/25 px-3 py-3 text-sm leading-6 text-ink-50 outline-none transition placeholder:text-ink-300/65 focus:border-celadon-200"
      />

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        className="rounded-md border border-celadon-400/45 bg-ink-50 px-4 py-3 text-sm font-semibold text-ink-950 transition hover:bg-celadon-200 disabled:cursor-wait disabled:opacity-60"
      >
        {loading ? "Agent 思考中..." : "发送给 Agent"}
      </button>

      {error && (
        <div className="rounded-md border border-amber-200/25 bg-amber-950/20 px-3 py-2 text-xs text-amber-100">
          {error}
        </div>
      )}

      <section className="space-y-2 rounded-md border border-ink-300/15 bg-black/20 p-4">
        <h3 className="text-sm font-medium text-ink-50">解释文本</h3>
        <p className="text-sm leading-6 text-ink-100">{explanation}</p>
      </section>

      <section className="min-h-0 flex-1 space-y-2 overflow-hidden rounded-md border border-ink-300/15 bg-black/20 p-4">
        <h3 className="text-sm font-medium text-ink-50">视觉参数 JSON</h3>
        <pre className="h-full overflow-auto whitespace-pre-wrap rounded bg-ink-950/70 p-3 text-xs leading-5 text-celadon-200">
          {JSON.stringify(lastConfig, null, 2)}
        </pre>
      </section>
    </aside>
  );
}
