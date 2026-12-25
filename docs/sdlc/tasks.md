# 垂直切片实施计划

按依赖顺序逐个完成 `FEAT-NNN`；每个切片必须端到端可运行、可验证。

- [x] **FEAT-001：行走骨架、设计系统与定制品牌资产接入**
  - 依赖：无
  - 追溯：FR-001, FR-012, SCR-001, ADR-001, ADR-002
  - 范围：`package.json`, `vite.config.ts`, `index.html`, `.env.example`, `src/styles/tokens.css`, `src/styles/global.css`, `src/types/domain.ts`, `src/store/useStudyStore.ts`, `src/App.tsx`
  - 完成定义：Vite + React + TS + Vitest 项目初始化完成；清新纸感 Design Tokens 落地；定制 Logo 与 AI 头像正常展示；顶部考种（中级/CPA）与科目切换可持久化至 `localStorage`；项目可冷启动构建与运行。
  - 验证：`npm run typecheck && npm run build`

- [x] **FEAT-002：中级与 CPA 考纲知识库与章节学习全链路**
  - 依赖：FEAT-001
  - 追溯：FR-001, FR-002, SCR-001, ADR-001
  - 范围：`src/data/subjects.ts`, `src/data/textbooks.ts`, `src/views/OverviewView.tsx`, `src/components/ChapterTree.tsx`
  - 完成定义：内置中级 3 科 + CPA 6 科完整考纲章节树与核心章节考点详情；支持“标记已掌握”“收藏重点”“搜索筛选”及空态/完成态切换，实时驱动科目与章节进度条计算。
  - 验证：`npm run typecheck && npm run test`

- [x] **FEAT-003：AI 交互式课本导学与随时召唤智能教师**
  - 依赖：FEAT-002
  - 追溯：FR-003, FR-004, SCR-002, SCR-007, ADR-003
  - 范围：`src/views/TextbookView.tsx`, `src/components/TutorDrawer.tsx`, `src/engine/aiTutor.ts`, `src/engine/llmClient.ts`
  - 完成定义：课本正文以学术纸感排版渲染，支持点击高亮知识句段在右侧展开「命题人视角透视卡」（考频、题型、出题角度、陷阱、一键练例题）；「召唤智能老师」浮动按钮与段落「问老师」可带上下文打开抽屉，支持本地名师引擎秒级解答及可选 BYOK 失败自动降级，`Esc` 可关闭抽屉。
  - 验证：`npm run typecheck && npm run test`

- [x] **FEAT-004：多题型练习场、智能错题集与 AI 错因诊断变式生成**
  - 依赖：FEAT-002
  - 追溯：FR-005, FR-006, FR-007, SCR-003, SCR-004, ADR-003
  - 范围：`src/data/questions.ts`, `src/engine/variantGenerator.ts`, `src/views/PracticeView.tsx`, `src/views/MistakesView.tsx`
  - 完成定义：支持单选/多选/判断/交互式会计分录题；空选阻断校验；批改后显示解析与课本跳转，答错自动进入错题集；错题集支持多维筛选、重做消除、已攻克归档与空态引导；点击「AI 错因诊断与举一反三」能诊断认知盲区并现场生成可变数字的新巩固题。
  - 验证：`npm run typecheck && npm run test`

- [x] **FEAT-005：AI 分录实验室与中级/CPA 考纲差异对比沙盘**
  - 依赖：FEAT-002
  - 追溯：FR-008, SCR-005, ADR-003
  - 范围：`src/engine/journalSandbox.ts`, `src/views/SandboxView.tsx`
  - 完成定义：内置长投权益法、收入五步法、固定资产/租赁、增值税视同销售等高频交互场景；支持调节金额/持股比例/税率参数，实时生成借贷分录、校验借贷恒等平衡并展示三表影响方向；支持一键切换「中级 vs CPA 深度对比」。
  - 验证：`npm run typecheck && npm run test`

- [x] **FEAT-006：学情分析、AI 30分钟冲刺规划、背诵工坊与档案导入导出**
  - 依赖：FEAT-004, FEAT-005
  - 追溯：FR-009, FR-010, FR-011, SCR-006, SCR-007, ADR-002
  - 范围：`src/engine/studyPlanner.ts`, `src/data/mnemonics.ts`, `src/views/AnalyticsView.tsx`, `src/components/SettingsModal.tsx`, `src/utils/archive.ts`
  - 完成定义：动态统计各科掌握度、薄弱章节、错题病因分布并生成 AI 今日 30 分钟冲刺清单（空记录安全展示无 NaN）；背诵工坊支持法条关键词遮罩主动回忆；设置弹窗支持 JSON 导出、严格校验导入（损坏 JSON 拦截报错）及可选 BYOK AI 配置。
  - 验证：`npm run typecheck && npm run test && npm run build`
