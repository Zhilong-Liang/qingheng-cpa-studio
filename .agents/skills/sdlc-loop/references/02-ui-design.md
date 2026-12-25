# Phase 2：UI/UX 设计指南（UI Design）

目标：产出可直接指导前端实现与视觉验收的 `docs/sdlc/ui-design.md`（若为纯后端/CLI/库项目，改为定义 API/CLI 交互契约、输出格式与错误文案后进入 Phase 3）。

## 执行步骤

1. **信息架构与页面清单（`SCR-NNN`）**
   - 列出所有页面/弹窗/抽屉，为每个界面分配稳定 ID（`SCR-001`...），并关联对应的 `FR-NNN`。
   - 标明导航层级（顶栏/侧栏/Tab/面包屑）与 URL 路由约定。
   - 标记 1–2 个 **核心展示页（Signature Screen）**（决定整体气质与第一印象）。

2. **关键用户流（Mermaid）**
   使用 `flowchart LR` 或 `stateDiagram-v2` 描述主流程与异常分支（如未登录拦截、提交失败重试、删除二次确认）。

3. **设计语言与 Design Tokens**
   定义单一视觉基线，禁止编码时随意硬编码散落颜色与像素：
   - **风格定位**：3 个关键词 + 明确“避免什么”（如避免过度霓虹渐变、避免信息堆砌）。
   - **色彩系统**：主色/辅色/背景/表面/文字/边框/语义色（success/warn/error/info）的精确色值与用途（确保正文文字对比度 ≥ 4.5:1）。
   - **字体与层级**：字体栈、字号阶梯（标题/正文/辅助/等宽数字）、字重与行高。
   - **间距、圆角与阴影**：4px/8px 栅格、圆角层级、海拔/边框策略。

4. **组件与四态矩阵（必做）**
   对每个 `SCR-NNN` 与核心交互组件明确以下状态，避免漏写边界 UI：
   - **Default / Success**：正常数据展示与主操作布局。
   - **Loading**：骨架屏 / Spinner / 按钮禁用防连点。
   - **Empty**：无数据或筛选无结果时的插图/文案/引导操作（CTA）。
   - **Error**：接口失败/校验错误时的就地提示与重试入口。
   - **Interaction Feedback**：hover / focus-visible / active / disabled / 选中态 / 提交成功反馈（Toast 或内联状态）。

5. **响应式与无障碍基线**
   - 明确目标断点（如 Desktop ≥ 1280px、Tablet 768px、Mobile 375px）及布局重排规则（侧栏折叠、表格横滚或卡片化）。
   - 语义化标签、表单 `label` 关联、`Esc` 关闭弹窗、焦点可见与键盘可达。

6. **Antigravity 工具协同**
   - 复杂视觉设计或重构时，主动配合 `web-app-development` 技能执行美学与排版准则。
   - 在里程碑评审模式或用户想提前看风格时，可调用 `generate_image` 为 Signature Screen 生成 UI 概念图（**注意：不要套设备外框**，只生成界面本身）。

## 完成自检

- [ ] 所有前端 `FR-NNN` 均有对应的 `SCR-NNN` 覆盖。
- [ ] 每个核心界面都完整定义了 Loading / Empty / Error / Success 四态。
- [ ] Design Tokens 可直接映射为 CSS 变量或 Tailwind/theme 配置。
- [ ] 存在明确的视觉验收标准（供 Phase 5 `browser` 检查对照）。
