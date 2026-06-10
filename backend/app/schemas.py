from pydantic import BaseModel, ConfigDict, Field


# 【接口契约】字段名保持与前端 TypeScript 类型一致，beatLike 使用别名映射。
class AudioFeatures(BaseModel):
    volume: float = Field(ge=0, le=1)
    bass: float = Field(ge=0, le=1)
    mid: float = Field(ge=0, le=1)
    treble: float = Field(ge=0, le=1)
    beat_like: bool = Field(alias="beatLike")

    model_config = ConfigDict(populate_by_name=True)


# 【接口契约】VisualConfig 是 Agent 与 Canvas 之间的唯一风格参数通道。
class VisualConfig(BaseModel):
    theme: str
    ink_density: float = Field(alias="inkDensity", ge=0, le=1)
    diffusion_speed: float = Field(alias="diffusionSpeed", ge=0, le=1)
    wave_amplitude: float = Field(alias="waveAmplitude", ge=0, le=1)
    mountain_amplitude: float = Field(alias="mountainAmplitude", ge=0, le=1)
    fog_density: float = Field(alias="fogDensity", ge=0, le=1)
    blank_ratio: float = Field(alias="blankRatio", ge=0, le=1)
    stroke_speed: float = Field(alias="strokeSpeed", ge=0, le=1)
    main_elements: list[str] = Field(alias="mainElements")

    model_config = ConfigDict(populate_by_name=True)


# 【请求体】包含用户语义指令、实时音频特征和当前主题，便于 Agent 综合判断。
class AgentStyleRequest(BaseModel):
    user_prompt: str
    audio_features: AudioFeatures
    current_theme: str = "shan_shui_zen"


# 【响应体】返回可直接应用到前端的视觉参数，以及用于展示和报告的解释文本。
class AgentStyleResponse(BaseModel):
    visual_config: VisualConfig
    explanation: str
