---
name: sdlc-loop
description: End-to-end standard software development lifecycle (SDLC) loop for Antigravity. Activate whenever the user submits a software idea, product requirement, or feature request and wants an automated full cycle covering requirements refinement, UI/UX design, architecture design, implementation (coding), automated testing, root-cause debugging, and acceptance verification in a closed feedback loop. Also use when the user asks to follow a standard dev workflow, resume an in-progress SDLC project under docs/sdlc/, or triage defects/change requests through a structured loop. Triggers on phrases like "我要做一个…", "帮我开发一个系统/应用/功能", "按标准开发流程", "需求到上线闭环", "sdlc-loop", "build me an app end-to-end", "full SDLC loop".
---
# SDLC Loop（软件开发标准闭环流程）

将模糊需求转化为可运行、已验证、可追溯软件的标准闭环工作流：

```text
需求细化 → UI/UX 设计 → 架构设计与任务拆解 → 垂直切片编码 → 测试 / Debug / 验收
    ↑           ↑                 ↑                  ↑              │
    └── 需求变更 ─┴── 体验/交互缺口 ─┴── 3 次修复失败 ──┴── 缺陷回归 ────┘
```

本流程的核心原则：**单一真相源（文档落盘）**、**稳定 ID 可追溯**、**垂直切片交付**、**证据驱动验收（绝不假绿）**、**偏离即上报不私自改规范**。

---

## 启动分流（必做）

### 1. 检查磁盘状态（断点续跑）

如果当前仓库可能已有进行中的 SDLC 项目，先运行状态脚本计算当前阶段（**绝不依赖对话记忆判断进度**）：

```bash
python3 scripts/sdlc_status.py --root .
```

（注意：脚本位于技能安装目录而非业务仓库内，Linux 默认路径为 `~/.gemini/skills/sdlc-loop/scripts/sdlc_status.py`，Windows 为 `%USERPROFILE%\.gemini\skills\sdlc-loop\scripts\sdlc_status.py`，可直接按绝对路径调用，避免全盘 `find`。）

- 已存在 `docs/sdlc/`：从脚本报告的下一个未完成阶段继续执行。
- 变更请求（Change Request）或 Bug 反馈：先登记到 `docs/sdlc/defects.md` 或走对应文档修订（Amendment），再进入编码与验证。
- 新项目 / 新功能：先完成下方 **任务分级** 与 **执行模式** 选择。

### 2. 任务分级（Right-Sizing）

根据需求规模自动选择流程深度，避免小任务过度流程化、大任务缺失设计：

| 级别 | 判定标准 | 执行范围 |
| :--- | :--- | :--- |
| **S（小改动/单 Bug）** | 预计 ≤ 3 个文件、无新页面或架构变更 | 跳过完整 SRS/ADR → 写清目标与验收标准（AC）→ Phase 4 编码 → Phase 5 验证/Debug |
| **M（单 Feature/单页面）** | 新增一个功能模块、页面或接口组 | 在现有 `docs/sdlc/` 上增量补充 FR/AC + 局部 UI 状态 + 接口变更 + 垂直切片编码 + 测试/Browser 验收 |
| **L（新项目/大型模块）** | 从零构建应用、多页面系统或跨模块重构 | 完整执行 Phase 1 → 2 → 3 → 4 → 5（每 `FEAT-NNN` 循环迭代） |

### 3. 执行模式

| 模式 | 触发方式 | 行为 |
| :--- | :--- | :--- |
| **智能闭环模式（默认）** | 用户直接提需求，未要求逐步审批 | 自动连续推进 Phase 1→5 并落盘全部文档；**仅在存在关键歧义、不可逆架构决策、外部凭证/费用或破坏性操作时**用 `ask_question` 确认（附带推荐默认值）。 |
| **里程碑评审模式（Gated）** | 用户明确说“先给我看方案”“逐步确认”“别急着写代码” | 在 Phase 1、Phase 2、Phase 3 完成后分别暂停并展示摘要，获得明确确认后再进入下一阶段。 |

### 4. 多模型分层协同（Orchestrator + Executor 搭配）

当用户配置或要求使用 **Orchestrator（高推理规划/审阅模型） + Executor（高性价比执行模型）** 分层搭配时，按职责精准分工：
- **Orchestrator 层职责**：主导 Phase 1（`srs.md` 边界与 EARS 校验）、Phase 2（`ui-design.md` Tokens 与四态矩阵）、Phase 3（`architecture.md` ADR/契约与 `tasks.md` 垂直切片拆解）、Phase 5（独立冷验收、根因假说审阅与回流决策）。
- **Executor 层职责**：承接明确输入/输出契约与验收命令后的代码库检索（`research`）、按 `FEAT-NNN` 垂直切片编码与测试跑批（`self`）、以及运行时浏览器核验（`browser`）。
- **配额与模型变更铁律**：`browser` 等子智能体若因配额耗尽（`resource_exhausted`）或模型不可用失败，**必须先向用户如实报告并询问重试档位或替代方案**，严禁私自切换模型或伪造通过。

### 5. 进度可视化

开始执行 L/M 级任务时，立即用 `update_steps` 创建阶段清单（需求细化、UI 设计、架构设计、编码实现、测试与 Debug 验收），并在切换阶段时同步更新 `update_steps` 与 `update_focus`。

---

## 核心产物布局与稳定 ID

所有状态与设计产物统一落在项目根目录 `docs/sdlc/`（M/L 级初始化可运行 `python3 <skill_dir>/scripts/sdlc_status.py --init --root .`）：

```text
docs/sdlc/
├── srs.md               # Phase 1: 功能/非功能需求、边界、错误行为、AC
├── ui-design.md         # Phase 2: 信息架构、用户流、Design Tokens、页面与状态矩阵
├── architecture.md      # Phase 3: C4/Mermaid 架构图、ADR、数据与 API 契约、测试策略
├── tasks.md             # Phase 3: 垂直切片清单 (FEAT-NNN) 与验收/验证命令
├── defects.md           # Phase 5: 缺陷台账 (DEF-NNN) 与根因/回归记录
└── verification.md      # Phase 5: 最终验证证据（测试输出、浏览器核验结果、未决风险）
```

**稳定 ID 规则**（只增不改，废弃项标 `Deprecated` 保留行号，绝不复用/重编号）：
- `FR-NNN`（功能需求）、`NFR-NNN`（非功能需求）
- `SCR-NNN`（页面/视图）
- `ADR-NNN`（架构决策记录）
- `FEAT-NNN`（垂直切片特性）
- `DEF-NNN`（缺陷记录）

模板见 [references/templates.md](./references/templates.md)。

---

## 五阶段标准闭环

### Phase 1 — 需求细化（Requirements Refinement）
阅读 [references/01-requirements.md](./references/01-requirements.md)。
- **目标**：把模糊的一句话需求转化为无歧义、可测试、包含异常与边界条件的规格书 `docs/sdlc/srs.md`。
- **关键动作**：目标/非目标界定 → 主动补全遗漏场景（校验、空态、权限、错误恢复、持久化）→ 用 EARS 句式编写 `FR-NNN` 与量化 `NFR-NNN` → 为每条需求绑定可验证的验收标准（AC）。
- **退出门槛**：所有 `Must` 级需求均有明确 AC；关键假设已标注 `[Assumed]` 或已向用户确认。

### Phase 2 — UI/UX 设计（UI Design）
阅读 [references/02-ui-design.md](./references/02-ui-design.md)。
- **目标**：产出可直接指导编码与视觉核验的 `docs/sdlc/ui-design.md`（若无 UI 的纯后端/CLI 项目，记录接口/CLI 交互契约后跳过视觉部分）。
- **关键动作**：页面清单（`SCR-NNN`）与信息架构 → 核心用户流程（Mermaid）→ Design Tokens（色板/字体/间距/圆角/明暗对比度）→ **组件四态矩阵（Loading / Empty / Error / Success）** → 响应式与无障碍约束。
- **Antigravity 协同**：涉及复杂界面时，可按需结合 `web-app-development` 技能；使用 `generate_image` 生成的 Logo/概念图，若用于页面运行时渲染，**必须复制到工程 `public/assets/` 或 `src/assets/` 目录**，严禁代码直接引用会话临时 artifact 路径。
- **退出门槛**：每个前端 `FR-NNN` 都有对应的 `SCR-NNN` 与完整交互/异常状态定义。

### Phase 3 — 架构设计与任务拆解（Architecture & Vertical Plan）
阅读 [references/03-architecture.md](./references/03-architecture.md)。
- **目标**：产出 `docs/sdlc/architecture.md` 和 `docs/sdlc/tasks.md`。
- **关键动作**：探索现有仓库技术栈与约定 → 绘制 Mermaid 系统/容器/时序图 → 记录关键选型 `ADR-NNN` → 定义数据模型与 API 契约 → **一次性确定测试策略**（单测/集成/E2E 框架与运行命令）→ 将需求按**垂直切片**拆解为 `FEAT-NNN`（每个切片打通 UI→API→逻辑→数据，含明确验证命令）。
- **退出门槛**：运行 `sdlc_status.py --check` 无孤立 `Must` 需求；每个 `FEAT-NNN` 都带验收标准与可执行验证步骤。

### Phase 4 — 编码实现与自检（Coding & Self-Review）
阅读 [references/04-coding-and-review.md](./references/04-coding-and-review.md)。
- **目标**：按依赖顺序逐个完成 `FEAT-NNN` 垂直切片，保证每次提交/切片都可构建、可测试。
- **关键动作**：先写/补核心测试（或先定义契约与失败用例）→ 最小化实现切片代码 → 遵循 `ui-design.md` 的 tokens 与四态 → 同步更新配置模板与环境变量说明 → 切片完成后做严格自审（逻辑、边界、安全、架构偏离检查）→ 勾选 `tasks.md`。
- **铁律**：禁止为了过测试而删改/放宽断言、注释用例或降低覆盖率阈值（Anti-Fake-Green）。
- **退出门槛**：对应切片的 lint/typecheck/build/test 全部实际运行并通过。

### Phase 5 — 双环验证、Debug 与闭环回流（Verification & Debug Loop）
阅读 [references/05-debugging-and-loop.md](./references/05-debugging-and-loop.md)。
- **双环反馈机制**：
  1. **确定性验证环（Deterministic Loop）**：实际运行 build / lint / typecheck / 单元测试 / 集成或 API 测试，检查真实输出。
  2. **运行时视觉与交互环（Browser Loop）**：对 Web/UI 项目，启动服务（`IsDaemon: true`）后委托 `browser` 子智能体验证真实渲染、控制台报错、关键用户路径、四态与视觉一致性。若 `browser` 因配额/环境受阻，仅记录服务端静态资源与组件集成测试为部分证据，将 `verification.md` 结论标为 `PENDING`/`BLOCKED` 并询问用户，不得假绿通过。
- **四步根因 Debug 协议**：发现任何失败 → 记入 `docs/sdlc/defects.md`（`DEF-NNN`）→ ①复现并收集证据 → ②根因分析（不猜不改）→ ③单一假设最小修复 → ④回归验证（新增防回归测试 + 全量复跑）。
- **闭环回流路由规则**：
  - 代码/样式/局部逻辑问题 → 回流 Phase 4 修复后重跑 Phase 5。
  - **同一问题连续 3 次修复失败** → 立即停止打补丁，质疑设计/架构假设，**升级回流 Phase 3**（必要时请用户决策）。
  - 发现需求遗漏、自相矛盾或边界未定义 → **先回流修订 Phase 1 `srs.md`**，再同步到 UI/架构/任务，禁止代码与文档分叉。
  - UI 交互/状态/视觉缺陷 → 回流 Phase 2 补充规范或在 Phase 4 对齐 `ui-design.md`。
- **独立验收（L 级推荐）**：完成后可调用 `research` 或 `self` 子智能体对照 `srs.md` 与真实 diff/测试输出做一次独立审计，避免“自己写自己放行”。
- **跨环境迁移交接（Cloud VM ↔ Local Desktop）**：若用户要求将进行中的任务迁移到本地计算机继续（如本地运行桌面版 Orchestrator）：
  1. 如实说明远端沙箱与用户本地磁盘隔离，无法直接写入用户本机路径；
  2. 清理冗余构建产物或打包迁移包（含 `docs/sdlc/`、源码、`public/assets/` 与 `.env.example`），如连接了 GitHub/Google Drive 可协助推送或导出；
  3. 确保 `docs/sdlc/verification.md` 与 `tasks.md` 准确落盘当前状态，并提供本机解压/拉取、安装依赖及运行 `sdlc_status.py` 断点续跑的一键命令。
- **退出门槛**：所有 `Must` 级 `FR-NNN` 均已实现且有实测通过证据，`defects.md` 中无未关闭的 Blocker/Major 缺陷，`verification.md` 已落盘且结论为 `PASS`（含启动/运行命令、验证证据、残余风险）。

---

## 反偷懒检查表（Anti-Rationalization）

当出现以下念头时，立即停下并执行右侧规范：

| 常见借口 | 真实后果与强制要求 |
| :--- | :--- |
| “需求很清楚，直接写代码吧” | 写错的返工成本远高于 3 分钟写清 `srs.md` 与 AC。除 S 级外必须先落盘规格。 |
| “UI 边写边调就行” | 边写边调会导致风格割裂、遗漏 Loading/Empty/Error 态。先写 Tokens 与状态矩阵。 |
| “先建完所有表，再写所有接口，最后写页面” | 水平切片在最后集成时集中爆发问题。必须按 `FEAT-NNN` 垂直切片交付。 |
| “先修个补丁试试看能不能过” | 猜式修补会掩盖根因并引入新 bug。必须执行四步根因 Debug。 |
| “测试报错可能是断言写严了，改一下断言” | 严禁假绿。除非需求变更，否则只修实现不弱化测试。 |
| “代码看起来没问题，应该能跑” | 未运行验证命令或未做浏览器实测前，不得宣称“已完成/已修复”。 |
| “改了 4 次还是挂，再试一种 hack” | 超过 3 次失败说明假设或架构有误，必须停止并升级回流 Phase 3。 |

---

## 最终交付汇报格式

闭环完成后，用简洁结构向用户汇报：
1. **交付摘要**：实现了什么（对应 `FEAT-NNN` / `FR-NNN`）。
2. **文档索引**：指向 `docs/sdlc/` 下产出的规格、UI、架构、任务与验证报告。
3. **验证证据**：实际执行过的构建/测试/浏览器检查命令与通过结果（以及修复过的 `DEF-NNN`）。
4. **已知限制与下一步建议**：任何 `[Assumed]` 假设、未覆盖的 `Should/Could` 项或待用户确认事项。