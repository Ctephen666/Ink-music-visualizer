from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .agent_service import AgentServiceError, decide_visual_style, get_agent_runtime
from .schemas import AgentStyleRequest, AgentStyleResponse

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
    return {
        "status": "ok",
        "service": "ink-music-visualizer",
        "agent": get_agent_runtime(),
    }


# 【Agent 接口】前端发送自然语言与音频特征，后端返回可视化参数决策。
@app.post("/api/agent/style", response_model=AgentStyleResponse)
async def agent_style(request: AgentStyleRequest) -> AgentStyleResponse:
    try:
        return await decide_visual_style(request)
    except AgentServiceError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
