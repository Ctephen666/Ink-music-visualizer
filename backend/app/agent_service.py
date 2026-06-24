import json
import logging
import os
import re
from typing import Any, Literal

import httpx
from dotenv import load_dotenv

from .schemas import AgentStyleRequest, AgentStyleResponse, ScenePatch, VisualConfig

load_dotenv()

logger = logging.getLogger(__name__)

AgentProvider = Literal["dashscope", "ollama"]

FALLBACK_EXPLANATION = (
    "\u771f\u5b9e Agent \u8c03\u7528\u5931\u8d25\uff0c\u5df2\u4f7f\u7528\u672c\u5730\u89c4\u5219\u515c\u5e95\u3002"
    "DashScope \u8c03\u7528\u8d85\u65f6\u6216\u5931\u8d25\uff0c"
    "\u7cfb\u7edf\u5df2\u81ea\u52a8\u4f7f\u7528\u672c\u5730\u89c4\u5219\u751f\u6210\u89c6\u89c9\u53c2\u6570\uff0c"
    "\u524d\u7aef\u53ef\u7ee7\u7eed\u6e32\u67d3\u3002"
)

ALLOWED_THEMES = {
    "shan_shui_zen",
    "jiangnan_rain",
    "pomo_shanhe",
    "xianxia_cloud",
}

SYSTEM_PROMPT = """
你是“墨韵随声”的国风音乐水墨可视化 Agent。
你的任务是根据用户自然语言指令、实时音频特征和当前主题，输出一组可直接用于 Canvas 动画的视觉参数。

只能输出严格 JSON，不能输出 Markdown，不能输出额外解释。
JSON 结构必须如下：
{
  "visual_config": {
    "theme": "shan_shui_zen | jiangnan_rain | pomo_shanhe | xianxia_cloud",
    "inkDensity": 0.0,
    "diffusionSpeed": 0.0,
    "waveAmplitude": 0.0,
    "mountainAmplitude": 0.0,
    "fogDensity": 0.0,
    "blankRatio": 0.0,
    "strokeSpeed": 0.0,
    "mainElements": ["mountain", "mist", "water"]
  },
  "explanation": "中文解释文本"
}

参数约束：
1. 所有数值必须在 0 到 1 之间。
2. theme 只能从四个候选主题中选择。
3. mainElements 使用英文短词，适合前端 Canvas 识别。
4. explanation 用中文说明为什么这样调整。

风格参考：
- shan_shui_zen：山水禅意，空灵、安静、高留白、低墨色、慢节奏。
- jiangnan_rain：江南烟雨，柔和、细雨、淡青灰、水波、薄雾。
- pomo_shanhe：泼墨山河，气势、高潮、磅礴、重墨、强山体、快扩散。
- xianxia_cloud：仙侠流云，飘逸、流云、轻盈、高频水纹、速度感。
""".strip()


class AgentServiceError(RuntimeError):
    """Agent provider 调用失败时抛出的业务异常。"""


def get_agent_runtime() -> dict[str, str | bool]:
    """返回当前 Agent Provider 配置，用于健康检查和排错。"""
    provider = _get_provider()
    if provider == "dashscope":
        return {
            "provider": provider,
            "model": os.getenv("DASHSCOPE_MODEL", "qwen-plus"),
            "base_url": os.getenv(
                "DASHSCOPE_BASE_URL",
                "https://dashscope.aliyuncs.com/compatible-mode/v1",
            ),
            "api_key_configured": bool(os.getenv("DASHSCOPE_API_KEY")),
        }

    return {
        "provider": provider,
        "model": os.getenv("OLLAMA_MODEL", "qwen2.5:7b"),
        "base_url": os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"),
        "api_key_configured": False,
    }


async def decide_visual_style(request: AgentStyleRequest) -> AgentStyleResponse:
    """Call the configured provider and fall back to local rules on any failure."""
    provider = os.getenv("AGENT_PROVIDER", "dashscope").strip().lower()

    try:
        runtime_provider = _get_provider()
        if runtime_provider == "dashscope":
            payload = await _call_dashscope(request)
        elif runtime_provider == "ollama":
            payload = await _call_ollama(request)
        else:
            raise AgentServiceError(f"Unsupported AGENT_PROVIDER: {runtime_provider}")

        return _parse_agent_response(payload)
    except httpx.TimeoutException as error:
        return _fallback_agent_response(request, provider, "provider timeout", error)
    except httpx.HTTPError as error:
        return _fallback_agent_response(request, provider, "provider http error", error)
    except json.JSONDecodeError as error:
        return _fallback_agent_response(request, provider, "provider json decode error", error)
    except ValueError as error:
        return _fallback_agent_response(request, provider, "provider value error", error)
    except Exception as error:
        return _fallback_agent_response(request, provider, "provider unexpected error", error)

def _get_provider() -> AgentProvider:
    provider = os.getenv("AGENT_PROVIDER", "dashscope").strip().lower()
    if provider not in {"dashscope", "ollama"}:
        raise AgentServiceError("AGENT_PROVIDER 只能设置为 dashscope 或 ollama")
    return provider  # type: ignore[return-value]


def _build_messages(request: AgentStyleRequest) -> list[dict[str, str]]:
    audio_features = request.audio_features.model_dump(by_alias=True)
    user_payload = {
        "user_prompt": request.user_prompt,
        "audio_features": audio_features,
        "current_theme": request.current_theme,
    }

    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": json.dumps(user_payload, ensure_ascii=False),
        },
    ]


def _agent_timeout() -> httpx.Timeout:
    try:
        read_timeout = float(os.getenv("AGENT_TIMEOUT_SECONDS", "60"))
    except ValueError:
        read_timeout = 60.0

    return httpx.Timeout(
        connect=10.0,
        read=max(1.0, read_timeout),
        write=20.0,
        pool=10.0,
    )


async def _call_dashscope(request: AgentStyleRequest) -> str:
    """通过 DashScope OpenAI 兼容接口调用通义千问模型。"""
    api_key = os.getenv("DASHSCOPE_API_KEY")
    if not api_key:
        raise AgentServiceError("缺少 DASHSCOPE_API_KEY，请先配置通义千问 API Key")

    base_url = os.getenv(
        "DASHSCOPE_BASE_URL",
        "https://dashscope.aliyuncs.com/compatible-mode/v1",
    ).rstrip("/")
    model = os.getenv("DASHSCOPE_MODEL", "qwen3.6-plus")

    body = {
        "model": model,
        "messages": _build_messages(request),
        "temperature": 0.35,
        "response_format": {"type": "json_object"},
    }

    async with httpx.AsyncClient(timeout=_agent_timeout()) as client:
        response = await client.post(
            f"{base_url}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json=body,
        )

    if response.status_code != 200:
        preview = response.text[:300]
        logger.warning("DashScope returned status=%s body=%r", response.status_code, preview)
        raise AgentServiceError(f"DashScope returned status={response.status_code}: {preview}")

    data = response.json()
    return data["choices"][0]["message"]["content"]


async def _call_ollama(request: AgentStyleRequest) -> str:
    """通过本地 Ollama REST API 调用 Qwen 系列本地模型。"""
    base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
    model = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")

    body = {
        "model": model,
        "messages": _build_messages(request),
        "stream": False,
        "format": "json",
        "options": {
            "temperature": 0.35,
        },
    }

    async with httpx.AsyncClient(timeout=_agent_timeout()) as client:
        response = await client.post(f"{base_url}/api/chat", json=body)

    if response.status_code != 200:
        preview = response.text[:300]
        logger.warning("Ollama returned status=%s body=%r", response.status_code, preview)
        raise AgentServiceError(f"Ollama returned status={response.status_code}: {preview}")

    data = response.json()
    return data["message"]["content"]


def _parse_agent_response(content: str) -> AgentStyleResponse:
    """从模型文本中提取 JSON，并用 Pydantic 做最终接口校验。"""
    try:
        raw = json.loads(content)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", content, flags=re.DOTALL)
        if not match:
            raise AgentServiceError("模型没有返回合法 JSON")
        raw = json.loads(match.group(0))

    if "visual_config" not in raw:
        raise AgentServiceError("Model response missing visual_config")
    if "explanation" not in raw:
        raw["explanation"] = "Agent adjusted visual parameters from the current prompt and audio features."

    visual_config = _sanitize_visual_config(raw["visual_config"])
    scene_patch = _sanitize_scene_patch(raw.get("scene_patch", raw.get("scenePatch", {})))
    return AgentStyleResponse(
        visual_config=VisualConfig(**visual_config),
        explanation=str(raw["explanation"]),
        scene_patch=ScenePatch(**scene_patch),
    )


def _fallback_agent_response(
    request: AgentStyleRequest,
    provider: str,
    reason: str,
    error: BaseException,
) -> AgentStyleResponse:
    logger.warning(
        "Agent fallback activated provider=%s reason=%s error_type=%s error=%s",
        provider,
        reason,
        type(error).__name__,
        error,
        exc_info=True,
    )

    features = request.audio_features
    theme = request.current_theme if request.current_theme in ALLOWED_THEMES else "shan_shui_zen"
    volume = features.volume
    bass = features.bass
    mid = features.mid
    treble = features.treble

    config = _sanitize_visual_config(
        {
            "theme": theme,
            "inkDensity": 0.34 + bass * 0.24 + volume * 0.12,
            "diffusionSpeed": 0.22 + volume * 0.18 + treble * 0.1,
            "waveAmplitude": 0.42 + treble * 0.28 + volume * 0.1,
            "mountainAmplitude": 0.32 + mid * 0.32,
            "fogDensity": 0.48 + volume * 0.24 + mid * 0.16,
            "blankRatio": 0.48 + (1 - volume) * 0.18,
            "strokeSpeed": 0.22 + volume * 0.26 + treble * 0.12,
            "mainElements": _fallback_main_elements(theme),
        }
    )

    return AgentStyleResponse(
        visual_config=VisualConfig(**config),
        explanation=FALLBACK_EXPLANATION,
        scene_patch=ScenePatch(**_fallback_scene_patch(request.user_prompt)),
    )


def _fallback_main_elements(theme: str) -> list[str]:
    if theme == "jiangnan_rain":
        return ["rain", "mist", "water", "bridge"]
    if theme == "pomo_shanhe":
        return ["mountain", "ink_splash", "river", "cliff"]
    if theme == "xianxia_cloud":
        return ["cloud", "mist", "water", "light"]
    return ["mountain", "mist", "water", "boat"]


def _fallback_scene_patch(prompt: str) -> dict[str, list[str]]:
    text = prompt.lower()
    add: list[str] = []
    weaken: list[str] = []
    strengthen: list[str] = []
    if "bird" in text or "鸟" in prompt:
        add.append("birdGroup")
    if "cloud" in text or "mist" in text or "云" in prompt or "雾" in prompt:
        add.append("cloudMist")
        strengthen.append("mist")
    if "water" in text or "水" in prompt:
        add.append("localRipple")
        strengthen.append("waterRipple")
    if "弱化" in prompt or "soft" in text:
        weaken.append("inkSplash")
    return {
        "addMotifs": list(dict.fromkeys(add)),
        "removeMotifs": [],
        "weaken": list(dict.fromkeys(weaken)),
        "strengthen": list(dict.fromkeys(strengthen)),
    }


def _sanitize_scene_patch(value: Any) -> dict[str, list[str]]:
    if not isinstance(value, dict):
        value = {}
    return {
        "addMotifs": [str(item) for item in value.get("addMotifs", value.get("add_motifs", []))[:8]],
        "removeMotifs": [str(item) for item in value.get("removeMotifs", value.get("remove_motifs", []))[:8]],
        "weaken": [str(item) for item in value.get("weaken", [])[:8]],
        "strengthen": [str(item) for item in value.get("strengthen", [])[:8]],
    }


def _sanitize_visual_config(config: dict[str, Any]) -> dict[str, Any]:
    """对大模型输出做最小修正，避免非法数值直接进入前端动画。"""
    theme = str(config.get("theme", "shan_shui_zen"))
    if theme not in ALLOWED_THEMES:
        theme = "shan_shui_zen"

    def number(name: str, default: float) -> float:
        try:
            value = float(config.get(name, default))
        except (TypeError, ValueError):
            value = default
        return min(1.0, max(0.0, value))

    main_elements = config.get("mainElements", ["mountain", "mist", "water"])
    if not isinstance(main_elements, list):
        main_elements = ["mountain", "mist", "water"]

    return {
        "theme": theme,
        "inkDensity": number("inkDensity", 0.45),
        "diffusionSpeed": number("diffusionSpeed", 0.4),
        "waveAmplitude": number("waveAmplitude", 0.6),
        "mountainAmplitude": number("mountainAmplitude", 0.5),
        "fogDensity": number("fogDensity", 0.6),
        "blankRatio": number("blankRatio", 0.45),
        "strokeSpeed": number("strokeSpeed", 0.45),
        "mainElements": [str(item) for item in main_elements[:8]],
    }
