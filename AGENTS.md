# AGENTS.md

## 项目开发规范

1. 保持代码模块化，避免把音频分析、可视化绘制、Agent 调度写在同一个文件中。
2. 前端组件不要过大；页面布局、上传、播放、特征显示、预设切换、Agent 面板和 Canvas 绘制应保持职责清晰。
3. 音频分析、视觉映射、Agent 逻辑必须分离，分别放在 `hooks/`、`utils/`、`components/` 或后端服务模块中。
4. 所有可视化参数必须通过 `VisualConfig` 控制，不要在组件中散落不可追踪的风格常量。
5. Agent 已接入真实 LLM Provider；切换 DashScope / Ollama 时不要破坏 `POST /api/agent/style` 的请求和响应结构。
6. 修改前端代码后请保证 `npm run build` 可以通过。
7. 后端接口需要保持 Pydantic schema 清晰，新增字段时同步更新前端 TypeScript 类型。
8. Canvas 第一阶段优先使用程序化绘制，不引入复杂图片资源；若后续加入素材，需要说明来源和版权。
9. 新增视觉风格时，应同时补充前端 `presets.ts`、Agent system prompt 和后端 schema 校验，保持主题名一致。
10. 课程报告相关注释应解释关键算法思路，避免堆砌无意义注释。
