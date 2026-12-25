# 本地桌面版 Orchestrator 交接与断点续跑指南

本项目已推送至 GitHub 仓库：`https://github.com/Zhilong-Liang/qingheng-cpa-studio`
已内置更新后的工作区技能 `.agents/skills/sdlc-loop/`，桌面版 Antigravity 打开该文件夹后即可直接识别最新规则继续 Phase 5 验收！

## 一键落地到 `C:\Users\liang\Documents\anti\会计`（Windows PowerShell）

```powershell
git clone https://github.com/Zhilong-Liang/qingheng-cpa-studio.git "C:\Users\liang\Documents\anti\会计"
cd "C:\Users\liang\Documents\anti\会计"
npm install
npm run typecheck
npm run test
npm run build
python ".\.agents\skills\sdlc-loop\scripts\sdlc_status.py" --root .
```

## 启动本地预览并让桌面版 Orchestrator 续跑

```powershell
npm run preview -- --port 4173 --host 127.0.0.1
```

在本地桌面版 Antigravity 打开 `C:\Users\liang\Documents\anti\会计`，直接发送：
> 「请基于 `docs/sdlc/` 检查项目进度，打开 `http://localhost:4173` 完成 Phase 5 浏览器交互与响应式验收，确认无误后将 `docs/sdlc/verification.md` 更新为 `PASS`。」
