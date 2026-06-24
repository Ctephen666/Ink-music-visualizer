from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from .agent_service import AgentServiceError, decide_visual_style, get_agent_runtime
from .schemas import (
    AgentStyleRequest,
    AgentStyleResponse,
    AudioAnalysisResponse,
    MotifMatchRequest,
    MotifMatchResponse,
    ProjectMeta,
    ProjectSaveRequest,
    ProjectSaveResponse,
    ReportRequest,
    ReportResponse,
    SceneBlueprintRequest,
    SceneBlueprintResponse,
    SceneRecommendationRequest,
    SceneRecommendationResponse,
)
from .services.audio_analysis_service import analyze_audio_request
from .services.motif_match_service import match_motifs
from .services.project_service import delete_project, list_projects, load_project, save_project
from .services.recommendation_service import recommend_scene
from .services.report_service import generate_report
from .services.scene_blueprint_service import generate_scene_blueprint

app = FastAPI(
    title="墨韵随声 API",
    description="Qwen Agent backend for an ink-style music visualizer.",
    version="0.1.0",
)

# 【跨域配置】允许 Vite 开发服务器访问 FastAPI，生产环境可按部署域名收紧。
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 【健康检查】用于确认后端服务是否启动，也方便前端或部署脚本探活。
@app.get("/api/health")
def health_check() -> dict[str, object]:
    agent = get_agent_runtime()
    return {
        "status": "ok",
        "service": "ink-music-visualizer",
        "agent": agent,
        "agent_provider": agent.get("provider"),
        "model": agent.get("model"),
        "has_api_key": agent.get("api_key_configured"),
        "enabled_features": {
            "audio_analyze": True,
            "scene_blueprint": True,
            "recommend_scene": True,
            "report": True,
            "project_storage": True,
        },
    }


# 【Agent 接口】前端发送自然语言与音频特征，后端返回可视化参数决策。
@app.post("/api/agent/style", response_model=AgentStyleResponse)
async def agent_style(request: AgentStyleRequest) -> AgentStyleResponse:
    try:
        return await decide_visual_style(request)
    except AgentServiceError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error


@app.post("/api/audio/analyze", response_model=AudioAnalysisResponse)
async def audio_analyze(request: Request) -> AudioAnalysisResponse:
    return await analyze_audio_request(request)


@app.post("/api/agent/recommend-scene", response_model=SceneRecommendationResponse)
async def agent_recommend_scene(request: SceneRecommendationRequest) -> SceneRecommendationResponse:
    return recommend_scene(request)


@app.post("/api/agent/scene-blueprint", response_model=SceneBlueprintResponse)
async def agent_scene_blueprint(request: SceneBlueprintRequest) -> SceneBlueprintResponse:
    return generate_scene_blueprint(request)


@app.post("/api/agent/report", response_model=ReportResponse)
async def agent_report(request: ReportRequest) -> ReportResponse:
    return generate_report(request)


@app.post("/api/motifs/match", response_model=MotifMatchResponse)
async def motifs_match(request: MotifMatchRequest) -> MotifMatchResponse:
    return match_motifs(request)


@app.post("/api/projects/save", response_model=ProjectSaveResponse)
async def project_save(request: ProjectSaveRequest) -> ProjectSaveResponse:
    return save_project(request)


@app.get("/api/projects", response_model=list[ProjectMeta])
async def projects_list() -> list[ProjectMeta]:
    return list_projects()


@app.get("/api/projects/{project_id}")
async def project_load(project_id: str) -> dict[str, object]:
    try:
        return load_project(project_id)
    except FileNotFoundError as error:
        raise HTTPException(status_code=404, detail="Project not found") from error


@app.delete("/api/projects/{project_id}")
async def project_delete(project_id: str) -> dict[str, object]:
    try:
        return delete_project(project_id)
    except FileNotFoundError as error:
        raise HTTPException(status_code=404, detail="Project not found") from error
