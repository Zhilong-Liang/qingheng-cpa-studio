# Phase 5：双环验证、根因 Debug 与闭环回流指南

目标：用**真实运行证据**而非猜测，验证整个软件是否满足需求、没有回归与 UI 缺陷，并在出现问题时通过结构化根因循环自动修复。

## 一、双环验证（Dual-Loop Verification）

### 环 1：确定性工程验证（Deterministic Loop）
按 `docs/sdlc/architecture.md` 定义的命令逐项执行，保存关键结果到 `docs/sdlc/verification.md`：
1. **静态检查**：lint、formatter check、typecheck（如 `tsc --noEmit` / `mypy` / `ruff`）。
2. **构建验证**：生产级 build 命令（如 `npm run build` / `cargo build` / `go build`），确认零报错。
3. **自动化测试**：单元测试、集成测试、API 契约测试（记录实际通过/失败数）。
4. **冷启动冒烟**：如果项目有后端/CLI/数据库，验证按文档步骤启动并执行核心路径成功。

### 环 2：运行时视觉与交互验证（Browser Loop）
凡涉及 Web/UI 界面，必须做真实浏览器验证（不要只看代码或 curl HTML）：
1. 用 `run_command`（`IsDaemon: true`）启动开发/预览服务器。
2. 委托 `browser` 子智能体访问本地端口（如 `http://localhost:PORT`），检查清单：
   - 控制台（Console）是否有 JS 报错或未捕获异常。
   - 网络请求（Network）是否有 4xx/5xx 或失败请求。
   - 逐项走通核心 `FR-NNN` 交互路径（新增、编辑、筛选、提交、错误提示等）。
   - 验证关键 `SCR-NNN` 的四态（至少正常态、空态/校验错误态、响应式布局不溢出）。
   - 对照 `ui-design.md` 检查排版、对比度、对齐与按钮可见性。
3. 如发现任何视觉或交互缺陷，记入 `docs/sdlc/defects.md` 并进入下方 Debug 协议。
4. **若 `browser` 子智能体因配额耗尽（`resource_exhausted`）或环境限制中断**：严禁私自改用其他模型或假装通过；先运行服务端静态资源冒烟检查与组件集成测试作为部分证据，在 `docs/sdlc/verification.md` 标为 `PENDING` / `BLOCKED` 并向用户确认重试模型档位或本地接管验证。

---

## 二、四步根因 Debug 协议（Root-Cause Debugging）

核心原则：**先找根因，再改代码；治标补丁等同失败。**

遇到任何报错、测试失败或异常行为，先在 `docs/sdlc/defects.md` 登记 `DEF-NNN`（含症状、严重级别 `Blocker/Major/Minor`、关联 `FR-NNN`），然后严格执行：

### Step 1：复现与收集证据
- 用最小命令或操作稳定复现问题。
- 完整阅读报错堆栈、日志、网络响应或浏览器控制台输出。
- 检查最近改动（`git diff` / `git log -n 5`），定位变化点。
- **禁止在未复现或未读全错误前动代码。**

### Step 2：根因分析（Reason First）
- 追踪数据流/调用链，找到**第一次出现错误状态**的位置，而不是只看崩溃的最后一行。
- 对比正常路径与异常路径的差异。
- 必要时添加临时诊断日志确认中间变量（修复后务必清理）。

### Step 3：单一假设与最小修复
- 明确写出假设：*“我认为根因是 X，因为证据 Y。”*
- 针对 X 做**最小、聚焦的改动**；一次只验证一个假设，不要同时乱改 5 处。
- 如果修改后仍失败，**先回滚无效改动**或记录实验结果，再重新回到 Step 1/2。

### Step 4：防回归验证
- 新增或更新一条能精准复现该 Bug 的测试（确认修复前会挂、修复后会过）。
- 重新运行受影响模块及全量测试套件（UI 缺陷需再次用 `browser` 复核）。
- 将 `DEF-NNN` 状态更新为 `Resolved` 并填写根因与验证证据。

---

## 三、闭环回流与熔断升级规则

| 触发条件 | 动作与回流目标 |
| :--- | :--- |
| 普通代码/样式/逻辑缺陷 | 回流 **Phase 4** 修复 → 重跑 **Phase 5** 双环验证 |
| **同一问题连续 3 次修复失败** | **立即熔断停止盲试！** 总结 3 次尝试与证据，质疑当前设计或架构假设，**升级回流 Phase 3**（若涉及重大方案取舍，用 `ask_question` 请求用户决策） |
| 发现需求遗漏、边界矛盾或无法满足 | **先回流 Phase 1** 修订 `docs/sdlc/srs.md`（新增或标 `Deprecated`）→ 同步 UI/架构/任务 → 再实现 |
| UI 布局、交互流程或状态设计缺失 | **回流 Phase 2** 补充 `docs/sdlc/ui-design.md` → Phase 4 对齐实现 → `browser` 复验 |

---

## 四、独立验收（L 级项目推荐）

实现者容易产生盲区。对于 L 级项目，在宣告完成前可启动一个只读 `research` 或 `self` 子智能体执行冷验收：
- 仅读取 `docs/sdlc/srs.md`、`docs/sdlc/architecture.md`、`docs/sdlc/tasks.md`、`docs/sdlc/defects.md` 与实际 `git diff` / 测试输出。
- 逐条核对：`Must` 需求是否全部有实现和测试证据？有没有弱化断言或未关闭的 `Blocker/Major` 缺陷？代码是否偏离 ADR？
- 将独立核查发现的问题登记为 `DEF-NNN` 并完成闭环。

## 五、最终退出门槛（Done Checklist）

- [ ] 所有 `Must` 级 `FR-NNN` 均已实现且有实测通过证据。
- [ ] static check / build / test 全部真实运行通过（记录于 `verification.md`）。
- [ ] Web/UI 项目已通过 `browser` 运行时检查且无未解释的 Console/Network 错误。
- [ ] `docs/sdlc/defects.md` 中无 `Open` 状态的 `Blocker` / `Major` 缺陷。
- [ ] `python3 scripts/sdlc_status.py --check --root .` 通过，无孤立需求或断链 ID。
