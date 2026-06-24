from __future__ import annotations

from typing import Any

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
    scene_blueprint: dict[str, Any] | None = None
    audio_summary: dict[str, Any] | None = None


# 【响应体】返回可直接应用到前端的视觉参数，以及用于展示和报告的解释文本。
class AgentStyleResponse(BaseModel):
    visual_config: VisualConfig
    explanation: str
    scene_patch: "ScenePatch | None" = None


class AudioSegment(BaseModel):
    start: float
    end: float
    label: str
    energy: float = Field(ge=0, le=1)


class AudioAnalysisResponse(BaseModel):
    duration: float
    avg_volume: float = Field(alias="avgVolume", ge=0, le=1)
    avg_bass: float = Field(alias="avgBass", ge=0, le=1)
    avg_mid: float = Field(alias="avgMid", ge=0, le=1)
    avg_treble: float = Field(alias="avgTreble", ge=0, le=1)
    tempo: int
    brightness: float = Field(ge=0, le=1)
    energy_trend: str = Field(alias="energyTrend")
    estimated_mood: str = Field(alias="estimatedMood")
    segments: list[AudioSegment]
    summary_text: str = Field(alias="summaryText")

    model_config = ConfigDict(populate_by_name=True)


AudioSummary = AudioAnalysisResponse


class SceneRecommendationRequest(BaseModel):
    user_prompt: str = ""
    audio_summary: AudioAnalysisResponse | dict[str, Any] | None = Field(default=None, alias="audio_summary")
    current_theme: str = "shan_shui_zen"

    model_config = ConfigDict(populate_by_name=True)


class SceneRecommendationResponse(BaseModel):
    recommended_theme: str = Field(alias="recommendedTheme")
    recommended_scene_type: str = Field(alias="recommendedSceneType")
    scene_name: str = Field(alias="sceneName")
    mood_tags: list[str] = Field(alias="moodTags")
    recommended_motifs: list[str] = Field(alias="recommendedMotifs")
    reason: str

    model_config = ConfigDict(populate_by_name=True)


class PathPoint(BaseModel):
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)


class Zone(BaseModel):
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)
    width: float = Field(ge=0, le=1)
    height: float = Field(ge=0, le=1)


class Route(BaseModel):
    points: list[PathPoint]


class WaterfallAnchor(BaseModel):
    id: str = "waterfall"
    source: PathPoint
    mouth: PathPoint
    parent_mountain_id: str = Field(default="mainMountain", alias="parentMountainId")

    model_config = ConfigDict(populate_by_name=True)


class Composition(BaseModel):
    horizon_y: float = Field(alias="horizonY", ge=0, le=1)
    mountain_layout: str = Field(alias="mountainLayout")
    river_direction: str = Field(alias="riverDirection")
    blank_area: Zone | str = Field(alias="blankArea")

    model_config = ConfigDict(populate_by_name=True)


class Anchors(BaseModel):
    mountain_zones: list[Zone] = Field(default_factory=list, alias="mountainZones")
    forest_zones: list[Zone] = Field(default_factory=list, alias="forestZones")
    waterfall: WaterfallAnchor | dict[str, Any] | None = None
    river_path: list[PathPoint] = Field(default_factory=list, alias="riverPath")
    water_zones: list[Zone] = Field(default_factory=list, alias="waterZones")
    shore_zones: list[Zone] = Field(default_factory=list, alias="shoreZones")
    cloud_zones: list[Zone] = Field(default_factory=list, alias="cloudZones")
    boat_routes: list[list[PathPoint]] = Field(default_factory=list, alias="boatRoutes")
    bird_routes: list[list[PathPoint]] = Field(default_factory=list, alias="birdRoutes")

    model_config = ConfigDict(populate_by_name=True)


class SceneMood(BaseModel):
    stillness: float = Field(ge=0, le=1)
    grandeur: float = Field(ge=0, le=1)
    mistiness: float = Field(ge=0, le=1)
    brightness: float = Field(ge=0, le=1)


class SceneBlueprint(BaseModel):
    scene_type: str = Field(alias="sceneType")
    scene_name: str = Field(alias="sceneName")
    composition: Composition
    anchors: Anchors
    required_motifs: list[str] = Field(default_factory=list, alias="requiredMotifs")
    allowed_motifs: list[str] = Field(default_factory=list, alias="allowedMotifs")
    mood: SceneMood | dict[str, Any]

    model_config = ConfigDict(populate_by_name=True)


class SceneBlueprintRequest(BaseModel):
    user_prompt: str = ""
    audio_summary: AudioAnalysisResponse | dict[str, Any] | None = Field(default=None, alias="audio_summary")
    current_theme: str = "shan_shui_zen"
    recommended_scene_type: str | None = None

    model_config = ConfigDict(populate_by_name=True)


class SceneBlueprintResponse(BaseModel):
    scene_blueprint: SceneBlueprint = Field(alias="sceneBlueprint")
    explanation: str

    model_config = ConfigDict(populate_by_name=True)


class ScenePatch(BaseModel):
    add_motifs: list[str] = Field(default_factory=list, alias="addMotifs")
    remove_motifs: list[str] = Field(default_factory=list, alias="removeMotifs")
    weaken: list[str] = Field(default_factory=list)
    strengthen: list[str] = Field(default_factory=list)

    model_config = ConfigDict(populate_by_name=True)


class ReportRequest(BaseModel):
    audio_summary: AudioAnalysisResponse | dict[str, Any] | None = Field(default=None, alias="audio_summary")
    scene_blueprint: SceneBlueprint | dict[str, Any] | None = Field(default=None, alias="scene_blueprint")
    visual_config: VisualConfig | dict[str, Any] | None = Field(default=None, alias="visual_config")
    motif_plan: list[dict[str, Any]] | None = Field(default=None, alias="motif_plan")
    user_prompt: str = ""

    model_config = ConfigDict(populate_by_name=True)


class ReportResponse(BaseModel):
    title: str
    summary: str
    audio_analysis_text: str = Field(alias="audioAnalysisText")
    scene_design_text: str = Field(alias="sceneDesignText")
    mapping_text: str = Field(alias="mappingText")
    agent_role_text: str = Field(alias="agentRoleText")
    innovation_text: str = Field(alias="innovationText")

    model_config = ConfigDict(populate_by_name=True)


class MotifDefinition(BaseModel):
    type: str
    display_name: str = Field(alias="displayName")
    layer: int
    required_anchors: list[str] = Field(default_factory=list, alias="requiredAnchors")
    trigger_features: list[str] = Field(default_factory=list, alias="triggerFeatures")

    model_config = ConfigDict(populate_by_name=True)


class MotifPlan(BaseModel):
    type: str
    display_name: str = Field(alias="displayName")
    enabled: bool
    layer: int
    required_anchors: list[str] = Field(default_factory=list, alias="requiredAnchors")
    matched_anchors: list[str] = Field(default_factory=list, alias="matchedAnchors")
    trigger_features: list[str] = Field(default_factory=list, alias="triggerFeatures")
    reason: str

    model_config = ConfigDict(populate_by_name=True)


class DisabledMotif(BaseModel):
    type: str
    reason: str


class MotifMatchRequest(BaseModel):
    scene_blueprint: SceneBlueprint | dict[str, Any] = Field(alias="scene_blueprint")
    theme: str = "shan_shui_zen"

    model_config = ConfigDict(populate_by_name=True)


class MotifMatchResponse(BaseModel):
    motif_plan: list[MotifPlan] = Field(alias="motifPlan")
    disabled_motifs: list[DisabledMotif] = Field(default_factory=list, alias="disabledMotifs")

    model_config = ConfigDict(populate_by_name=True)


class ProjectSaveRequest(BaseModel):
    project_name: str = Field(alias="projectName")
    audio_file_name: str | None = Field(default=None, alias="audioFileName")
    audio_summary: AudioAnalysisResponse | dict[str, Any] | None = Field(default=None, alias="audioSummary")
    scene_blueprint: SceneBlueprint | dict[str, Any] | None = Field(default=None, alias="sceneBlueprint")
    visual_config: VisualConfig | dict[str, Any] | None = Field(default=None, alias="visualConfig")
    motif_plan: list[dict[str, Any]] | None = Field(default=None, alias="motifPlan")
    report: ReportResponse | dict[str, Any] | None = None
    created_at: str | None = Field(default=None, alias="createdAt")
    updated_at: str | None = Field(default=None, alias="updatedAt")

    model_config = ConfigDict(populate_by_name=True)


class ProjectMeta(BaseModel):
    project_id: str = Field(alias="projectId")
    project_name: str = Field(alias="projectName")
    audio_file_name: str | None = Field(default=None, alias="audioFileName")
    created_at: str = Field(alias="createdAt")
    updated_at: str = Field(alias="updatedAt")

    model_config = ConfigDict(populate_by_name=True)


class ProjectSaveResponse(BaseModel):
    project_id: str = Field(alias="projectId")
    saved: bool
    project: dict[str, Any]

    model_config = ConfigDict(populate_by_name=True)


AgentStyleResponse.model_rebuild()
