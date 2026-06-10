# 墨韵随声 —— 基于 Agent 的国风音乐水墨可视化系统

这是一个课程大作业 MVP 项目框架。系统面向国风音频，用户上传本地音乐后，前端使用浏览器 Web Audio API 实时分析音量、低频、中频、高频等特征，并通过 Canvas 2D 生成水墨风动态可视化。右侧 Agent 面板支持自然语言指令，例如“更空灵一点”“改成江南烟雨”“让高潮部分更有气势”，后端通过通义千问 DashScope 或本地 Ollama 调用 Qwen 模型返回视觉参数。

## 技术栈

- 前端：React + TypeScript + Vite
- 样式：Tailwind CSS
- 音频分析：Web Audio API
- 可视化：Canvas 2D 程序化绘制
- 后端：FastAPI + Pydantic
- Agent：通义千问 DashScope OpenAI 兼容接口；也可切换到本地 Ollama

## 后端启动

进入后端目录后，直接运行一键脚本：

```bash
cd ink-music-visualizer/backend
python run_server.py
```

脚本会自动完成这些事：

- 检查并安装 `requirements.txt` 中的后端依赖。
- 如果没有 `.env`，自动从 `.env.example` 复制一份。
- 启动 FastAPI 服务到 `http://localhost:8000`。

健康检查：

```bash
curl http://localhost:8000/api/health
```

如果 `8000` 端口已经被旧后端占用，请先在旧后端终端按 `Ctrl+C`，再重新运行：

```bash
python run_server.py
```

## Agent 配置

使用 DashScope 时，编辑 `backend/.env`：

```env
AGENT_PROVIDER=dashscope
DASHSCOPE_API_KEY=你的通义千问DashScopeKey
DASHSCOPE_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
DASHSCOPE_MODEL=qwen-plus
```

使用本地 Ollama 时：

```bash
ollama pull qwen2.5:7b
ollama serve
```

然后编辑 `backend/.env`：

```env
AGENT_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
```

## 前端启动

新开一个终端：

```bash
cd ink-music-visualizer/frontend
npm install
npm run dev
```

访问：

```text
http://localhost:5173
```

构建检查：

```bash
cd ink-music-visualizer/frontend
npm run build
```

## 当前实现功能

- 本地 mp3 / wav / ogg 上传，并生成 object URL。
- 音频播放、暂停、进度显示。
- Web Audio API 实时提取 `volume`、`bass`、`mid`、`treble`、`beatLike`。
- Canvas 2D 水墨动画：
  - 宣纸质感背景
  - 中频驱动山水轮廓起伏
  - 低频触发墨滴扩散
  - 高频驱动水波纹
  - 音量驱动雾气流动
- 四个可视化预设：
  - 山水禅意 `shan_shui_zen`
  - 江南烟雨 `jiangnan_rain`
  - 泼墨山河 `pomo_shanhe`
  - 仙侠流云 `xianxia_cloud`
- Agent 面板调用 `http://localhost:8000/api/agent/style`。
- 后端 Agent Provider 支持 DashScope 与 Ollama，通过 `.env` 切换。

## Agent 落地方案

当前 Agent 接口固定为：

- `POST /api/agent/style`
- 输入：用户自然语言、当前音频特征、当前主题
- 输出：`visual_config` 和 `explanation`

推荐课程展示优先使用 DashScope 的 `qwen-plus`：配置简单、响应稳定、中文理解好，适合现场演示。若需要完全本地化或离线演示，可切换到 Ollama 的 `qwen2.5:7b`；机器性能较好时可改用更大的 Qwen 模型。

实现位置：

- DashScope / Ollama 调用：`backend/app/agent_service.py`
- 接口 schema：`backend/app/schemas.py`
- 前端调用：`frontend/src/components/AgentPanel.tsx`

## 课程大作业创新点

- 国风水墨视觉表达：用 Canvas 程序化模拟宣纸、墨滴、山水、烟雨与流云。
- 音频特征驱动动画：将频谱能量映射到墨色浓度、山体起伏、水波和雾气。
- Agent 自然语言控制可视化参数：用户用语义指令调整画面意境。
- 信号级可视化与语义级意境表达结合：底层音频信号驱动动态，上层 Agent 负责风格与叙事意图。
