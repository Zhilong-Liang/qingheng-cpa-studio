# `docs/sdlc/` 标准产物模板

以下模板用于初始化精简、高信息密度且可机器校验的 SDLC 文档。保持 ID 稳定（`FR-`, `NFR-`, `SCR-`, `ADR-`, `FEAT-`, `DEF-`），废弃项标 `Deprecated`，绝不复用编号。

---

## 1. `docs/sdlc/srs.md`

```markdown
# 软件需求规格说明（SRS）

- **项目/功能**：<名称>
- **级别**：S / M / L
- **状态**：Draft / Approved / Living
- **更新日期**：YYYY-MM-DD

## 1. 产品快照
- **目标用户**：
- **核心痛点**：
- **预期结果**：
- **本次不做（Out of Scope）**：

## 2. 功能需求（FR）

| ID | 优先级 | 需求描述（EARS 句式） | 验收标准（AC） | 状态 |
| :--- | :--- | :--- | :--- | :--- |
| FR-001 | Must | 当用户提交有效表单时，系统应持久化记录并返回成功反馈。 | Given ... When ... Then ... | Active |
| FR-002 | Must | 如果输入缺失必填字段，系统应阻止提交并就地显示错误提示。 | Given ... When ... Then ... | Active |

## 3. 非功能需求（NFR）

| ID | 维度 | 量化目标 | 验证方式 |
| :--- | :--- | :--- | :--- |
| NFR-001 | 性能 | 首屏核心内容渲染 ≤ 2.5s | Browser / Lighthouse |
| NFR-002 | 无障碍 | 正文对比度 ≥ 4.5:1，核心表单支持键盘操作 | Browser 实测 |

## 4. 关键假设与待确认项
- `[Assumed]` <默认决策与依据>
- `[Open]` <需用户拍板的问题>
```

---

## 2. `docs/sdlc/ui-design.md`

```markdown
# UI/UX 设计文档

- **设计风格**：<3 个关键词>
- **反模式（避免）**：<不应出现的设计问题>
- **关联 SRS**：`docs/sdlc/srs.md`

## 1. 页面清单与信息架构

| ID | 路由/名称 | 关联 FR | 类型 | 说明 |
| :--- | :--- | :--- | :--- | :--- |
| SCR-001 | `/` 首页 | FR-001 | Signature | 核心入口与主要操作区 |

## 2. 核心用户流

```mermaid
flowchart LR
    A[进入 SCR-001] --> B{有无数据?}
    B -- 无 --> C[Empty 态 + 创建 CTA]
    B -- 有 --> D[展示列表/内容]
```

## 3. Design Tokens

| 类别 | Token | 值 | 用途 |
| :--- | :--- | :--- | :--- |
| Color | `--color-bg` | `#...` | 页面背景 |
| Color | `--color-surface` | `#...` | 卡片/面板背景 |
| Color | `--color-primary` | `#...` | 主操作与强调 |
| Color | `--color-text` | `#...` | 主文字（对比度 ≥ 4.5:1） |
| Color | `--color-danger` | `#...` | 错误/危险操作 |
| Font | `--font-sans` | `...` | 正文字体栈 |
| Space | `--radius-md` | `8px` | 卡片与输入框圆角 |

## 4. 四态矩阵

| SCR / 组件 | Loading | Empty | Error | Success |
| :--- | :--- | :--- | :--- | :--- |
| SCR-001 | 骨架屏/禁用按钮 | 引导文案 + 主 CTA | 内联错误 + 重试按钮 | 正常渲染 + Toast |

## 5. 响应式与无障碍约束
- Desktop (≥1280px) / Tablet (768px) / Mobile (375px)：<重排规则>
- 键盘导航与焦点样式：<约束>
```

---

## 3. `docs/sdlc/architecture.md`

```markdown
# 架构设计文档

- **关联 SRS**：`docs/sdlc/srs.md`
- **关联 UI**：`docs/sdlc/ui-design.md`

## 1. 系统与容器视图

```mermaid
flowchart TD
    UI[Frontend / UI] --> API[API / Service Layer]
    API --> DB[(Database / Storage)]
```

## 2. 关键时序图

```mermaid
sequenceDiagram
    participant U as User
    participant UI as Frontend
    participant S as Service
    U->>UI: 触发操作
    UI->>S: 校验并请求
    S-->>UI: 成功/错误响应
```

## 3. 架构决策记录（ADR）

### ADR-001：<决策标题>
- **结论**：
- **驱动需求**：FR-001, NFR-001
- **备选方案与取舍**：

## 4. 数据模型与接口契约
- 核心实体/Schema：
- API / 函数签名与统一错误结构：
- 配置模板（`.env.example`）：

## 5. 测试策略（全流程统一遵守）
- **静态检查命令**：`<lint / typecheck / build>`
- **单测/集成测试命令**：`<test command>`
- **Browser / E2E 必测路径**：`<FR-001, FR-002 ...>`
```

---

## 4. `docs/sdlc/tasks.md`

```markdown
# 垂直切片实施计划

按依赖顺序逐个完成 `FEAT-NNN`；每个切片必须端到端可运行、可验证。

- [ ] **FEAT-001：行走骨架与基础配置**
  - 依赖：无
  - 追溯：FR-001, SCR-001, ADR-001
  - 范围：`<涉及文件>`
  - 完成定义：项目可冷启动构建，最小端到端路径跑通
  - 验证：`<build/test 命令>`

- [ ] **FEAT-002：<核心功能垂直切片>**
  - 依赖：FEAT-001
  - 追溯：FR-001, FR-002, SCR-001
  - 范围：`<涉及文件>`
  - 完成定义：<对应 AC 勾选清单>
  - 验证：`<test/browser 检查>`
```

---

## 5. `docs/sdlc/defects.md`

```markdown
# 缺陷台账（Defects Ledger）

| ID | 级别 | 关联 FR/FEAT | 症状与复现步骤 | 根因分析 | 修复与防回归验证 | 尝试次数 | 状态 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| DEF-001 | Major | FR-002 | <症状> | <根因> | <单测/复验> | 1/3 | Open / Resolved |
```

---

## 6. `docs/sdlc/verification.md`

```markdown
# 验收验证报告

- **验证日期**：YYYY-MM-DD
- **结论**：PASS / PASS WITH NOTES / BLOCKED

## 1. 确定性工程检查

| 检查项 | 命令 | 结果 | 摘要 |
| :--- | :--- | :--- | :--- |
| Lint / Typecheck | `...` | PASS | ... |
| Build | `...` | PASS | ... |
| Unit / Integration Tests | `...` | PASS | X passed, 0 failed |

## 2. Browser / 视觉与交互核验
- **验证地址**：`http://localhost:<PORT>`
- **Console / Network 错误**：无 / 列表
- **已验证路径与四态**：<逐条列出>

## 3. 需求覆盖核对
- FR-001 (Must)：已实现 + 已验证（证据：...）
- DEF-001：已修复并回归通过

## 4. 残余风险与 `[Assumed]` 假设
- <列出>
```
