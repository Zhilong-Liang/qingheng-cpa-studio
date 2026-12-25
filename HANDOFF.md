# 本地桌面版 Orchestrator 交接与断点续跑指南

本项目已通过 Phase 1–4 开发与确定性工程验证，当前仅余 Phase 5 **运行时 Browser 实测** 待在本地环境最终签发 `PASS`。

## 1. 本地目录放置与初始化（Windows PowerShell）

假设您已通过 GitHub `git clone` 或解压迁移包将项目置于：
`C:\Users\liang\Documents\anti\会计`

```powershell
cd C:\Users\liang\Documents\anti\会计
npm install
npm run typecheck
npm run test
npm run build
```

## 2. 断点续跑 SDLC 状态检查

```powershell
# 若已将更新后的 sdlc-loop 技能同步至本地技能目录，可直接运行：
python "$env:USERPROFILE\.gemini\skills\sdlc-loop\scripts\sdlc_status.py" --root .
python "$env:USERPROFILE\.gemini\skills\sdlc-loop\scripts\sdlc_status.py" --check --root .
```

## 3. 启动本地预览并由桌面版 Orchestrator 完成最终核验

```powershell
npm run preview -- --port 4173 --host 127.0.0.1
```

在本地桌面版 Orchestrator 中发送如下指令即可继续 Phase 5 最终验收：
> 「请基于 `docs/sdlc/` 检查项目进度，打开 `http://localhost:4173` 完成 Phase 5 浏览器交互与响应式验收，确认无误后将 `docs/sdlc/verification.md` 更新为 `PASS`。」
