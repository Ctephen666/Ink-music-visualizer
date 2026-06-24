# 墨韵随声 - 基于 Agent 的国风音乐水墨可视化系统

`Ink-music-visualizer` 是一个面向国风音乐的水墨可视化创作工作台。系统支持本地音乐上传与播放、Web Audio 实时音频特征分析、Canvas 2D 程序化水墨渲染，并通过后端 Agent 将自然语言、音频摘要和场景蓝图转换为可执行的视觉参数。

项目从单一实时可视化 Demo 扩展为完整工作流：音频分析、意境推荐、SceneBlueprint 生成、Motif 匹配、Agent 视觉导演、报告生成和项目保存/加载。

## 功能特性

- 音乐上传与播放：支持本地音频文件，前端实时提取 volume、bass、mid、treble、beatLike 等特征。
- Canvas 水墨渲染：程序化绘制宣纸、山体、水面、瀑布、云雾、小舟、飞鸟、墨迹等元素。
- 三层云雾系统：天空云团、山腰烟岚、前景薄雾分层绘制，使用中性淡墨灰，避免黄绿色脏块。
- 四种国风主题：山水禅意、江南烟雨、泼墨山河、仙侠流云。
- Agent 视觉导演：支持 DashScope 或 Ollama，根据自然语言与音频特征生成 `VisualConfig`。
- 后端兜底机制：DashScope/Ollama 超时、网络错误、状态码异常或 JSON 解析失败时自动回退到本地规则，不让接口直接 500。
- 音频整体分析：后端可分析整首音乐的时长、能量、频段、亮度、节奏和段落结构，失败时使用 mock 分析。
- 场景创作工作流：自动推荐场景、生成 SceneBlueprint、匹配 Motif、生成课程报告说明。
- 项目存储：支持保存、列表、加载和删除本地 JSON 项目文件。

## 技术栈

- 前端：React 18 + TypeScript + Vite
- 样式：Tailwind CSS
- 音频：Web Audio API，后端可选 librosa / soundfile / numpy
- 渲染：Canvas 2D 程序化水墨绘制
- 后端：FastAPI + Pydantic + httpx
- Agent Provider：DashScope OpenAI 兼容接口 / 本地 Ollama
- 存储：本地 JSON 文件存储项目数据

## 项目结构

```text
ink-music-visualizer/
├─ backend/
│  ├─ app/
│  │  ├─ main.py                    # FastAPI 路由入口
│  │  ├─ schemas.py                 # Pydantic 请求/响应模型
│  │  ├─ agent_service.py           # DashScope/Ollama 调用与 fallback
│  │  ├─ data/
│  │  │  ├─ motif_registry.py       # Motif 定义
│  │  │  └─ scene_templates.py      # SceneBlueprint 模板
│  │  ├─ services/
│  │  │  ├─ audio_analysis_service.py
│  │  │  ├─ recommendation_service.py
│  │  │  ├─ scene_blueprint_service.py
│  │  │  ├─ motif_match_service.py
│  │  │  ├─ report_service.py
│  │  │  └─ project_service.py
│  │  └─ storage/projects/          # 本地项目 JSON，默认不提交
│  ├─ requirements.txt
│  └─ .env.example
├─ frontend/
│  ├─ src/
│  │  ├─ api/backendClient.ts       # 前端统一后端 API client
│  │  ├─ components/                # UI 组件
│  │  ├─ rendering/                 # Canvas 渲染系统
│  │  ├─ state/                     # 全局工作流状态
│  │  └─ types/                     # TypeScript 类型
│  └─ package.json
├─ AGENTS.md
├─ README.md
└─ .gitignore
```

## 后端启动

建议使用 Python 3.11+。

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

macOS / Linux 可将激活命令替换为：

```bash
source .venv/bin/activate
cp .env.example .env
```

健康检查：

```bash
curl http://localhost:8000/api/health
```

## Agent 配置

### DashScope

编辑 `backend/.env`：

```env
AGENT_PROVIDER=dashscope
AGENT_TIMEOUT_SECONDS=60
DASHSCOPE_API_KEY=your_dashscope_api_key_here
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DASHSCOPE_MODEL=qwen-plus
```

### Ollama

先启动本地模型：

```bash
ollama pull qwen2.5:7b
ollama serve
```

然后编辑 `backend/.env`：

```env
AGENT_PROVIDER=ollama
AGENT_TIMEOUT_SECONDS=60
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
```

即使没有配置 DashScope API Key 或 Ollama 不可用，后端也会使用本地规则 fallback，前端仍可继续渲染。

## 前端启动

建议使用 Node.js 18+。

```bash
cd frontend
npm install
npm run dev
```

默认访问：

```text
http://localhost:5173
```

生产构建检查：

```bash
cd frontend
npm run build
```

## 后端接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 健康检查，返回 Agent Provider、模型、API Key 状态和启用功能 |
| POST | `/api/audio/analyze` | 上传音频并返回整首音乐摘要，失败时 fallback |
| POST | `/api/agent/recommend-scene` | 根据音频摘要和提示词推荐主题与场景 |
| POST | `/api/agent/scene-blueprint` | 生成归一化坐标的 SceneBlueprint |
| POST | `/api/agent/style` | Agent 视觉导演，输出 VisualConfig 和可选 ScenePatch |
| POST | `/api/motifs/match` | 根据蓝图和音频摘要匹配 Motif |
| POST | `/api/agent/report` | 生成课程报告说明文本 |
| POST | `/api/projects/save` | 保存项目 JSON |
| GET | `/api/projects` | 获取项目列表 |
| GET | `/api/projects/{id}` | 加载项目 |
| DELETE | `/api/projects/{id}` | 删除项目 |

## 视觉主题

- `shan_shui_zen`：山水禅意，留白、淡墨、低速、克制。
- `jiangnan_rain`：江南烟雨，细雨、水波、淡青灰。
- `pomo_shanhe`：泼墨山河，强山体、高墨色、扩散更明显。
- `xianxia_cloud`：仙侠流云，高空感、流云、瀑布、飞鸟。

## GitHub 提交注意事项

不要提交以下内容：

- `backend/.env` 和任何真实 API Key。
- `backend/.venv/`、`node_modules/`、`frontend/dist/`。
- `__pycache__/`、`*.pyc`、`.pytest_cache/` 等缓存。
- `backend/app/storage/projects/*.json` 本地项目存档。
- `logs/` 和本机调试日志。

如果这些文件之前已经被 Git 跟踪，更新 `.gitignore` 后还需要从索引移除一次：

```bash
git rm --cached backend/.env
git rm --cached -r frontend/dist
git rm --cached -r backend/app/__pycache__
git rm --cached -r backend/app/data/__pycache__ backend/app/services/__pycache__
```

以上命令只取消 Git 跟踪，不会删除本地文件。

## 开发验证

```bash
# 后端语法检查示例
python -B -m py_compile app/main.py app/schemas.py app/agent_service.py

# 前端构建
cd frontend
npm run build
```

当前项目的核心验收目标是：前端构建通过，后端可启动，DashScope/Ollama 不可用时接口仍返回合法 fallback，Canvas 渲染和工作流 UI 可以继续使用。
