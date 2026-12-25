# 架构设计文档

- **关联 SRS**：`docs/sdlc/srs.md`
- **关联 UI**：`docs/sdlc/ui-design.md`

## 1. 系统与容器视图

```mermaid
flowchart TD
    User[考生 / 学习者] --> UI[React + TypeScript SPA<br/>Vite + Vanilla CSS Design System]
    UI --> Curriculum[内置考纲教材与题库图谱<br/>中级3科 + CPA6科]
    UI --> AIEngine[本地智能推理引擎<br/>导学透视 / 错因诊断 / 分录沙盘 / 规划]
    UI --> BYOK[可选 BYOK OpenAI 兼容适配层<br/>超时自动降级至本地引擎]
    UI --> Store[持久化状态管理<br/>localStorage + JSON 导入导出校验]
```

## 2. 关键时序图：课本导学与智能教师召唤

```mermaid
sequenceDiagram
    participant U as 考生
    participant TB as 课本导学视图 (SCR-002)
    participant T as 智能老师抽屉 (SCR-007)
    participant LLM as BYOK API (可选)
    participant Local as 本地知识推理引擎

    U->>TB: 点击高亮课本段落
    TB-->>U: 展开命题人透视卡 (考频/出题角度/陷阱/例题)
    U->>T: 点击「问老师」并输入疑难问题
    T->>T: 注入当前科目/章节/段落上下文
    alt 已配置外部 API Key
        T->>LLM: 发起带上下文的 Chat 请求 (超时 8s)
        alt 请求成功
            LLM-->>T: 返回解答
        else 网络异常/鉴权失败
            LLM-->>T: Error
            T->>Local: 自动降级并提示“已切换内置名师引擎”
            Local-->>T: 返回结构化解答(依据+类比+口诀)
        end
    else 默认开箱模式
        T->>Local: 执行本地上下文推理
        Local-->>T: 返回结构化解答(依据+类比+口诀)
    end
```

## 3. 架构决策记录（ADR）

### ADR-001：React 19 + TypeScript + Vite + Vanilla CSS 设计系统
- **结论**：采用 React 19 + TypeScript + Vite 构建单页应用，样式严格使用 Vanilla CSS 变量与模块化样式表（不使用 Tailwind），图标使用 `lucide-react`。
- **驱动需求**：FR-001, FR-012, NFR-001
- **备选方案与取舍**：纯原生 JS 在多视图联动（课本导学、分录沙盘、错题变式、学情聚合）上状态同步易出错；Next.js SSR 在无后端持久化需求下增加启动复杂度。Vite + TS 在类型安全与开发测试效率间最优。

### ADR-002：纯前端 `localStorage` 持久化 + 严格校验的 JSON 备份
- **结论**：所有学习进度、收藏、错题集、做题记录、记忆卡片状态与设置统一存储在 `localStorage`（key: `qingheng_cpa_state_v1`），并提供结构化 Schema 校验的 JSON 导入/导出。
- **驱动需求**：FR-011, NFR-004
- **备选方案与取舍**：引入后端 SQLite/Express 会要求多进程运维。本地状态+备份导入导出可实现零依赖秒开，且便于在个人设备上离线备考。

### ADR-003：内置领域推理引擎为主、可选 BYOK 为辅的双轨 AI 架构
- **结论**：内置结构化财会推理引擎（`aiTutor`、`journalSandbox`、`variantGenerator`、`studyPlanner`），保证无任何外部 Key 时全部 AI 辅助功能即刻可用；同时支持用户可选配置 OpenAI 兼容端点，并在失败时自动平滑降级。
- **驱动需求**：FR-003, FR-004, FR-007, FR-008, NFR-004
- **备选方案与取舍**：强依赖外部 LLM API 会导致无 Key 用户或离线场景功能瘫痪；双轨模式兼顾开箱即用稳定性与自由问答上限。

## 4. 数据模型与模块契约

### 4.1 核心领域实体（`src/types/domain.ts`）
- `ExamTrack`: `'intermediate' | 'cpa'`（中级会计 / CPA专业阶段）
- `Subject`: `{ id, track, name, shortName, badgeColor, examHours, passScore, chapters: Chapter[] }`
- `Chapter`: `{ id, subjectId, order, title, weightPercent, difficulty, keyPoints: KnowledgePoint[], textbookSections: TextbookSection[] }`
- `KnowledgePoint`: `{ id, title, stars: 1|2|3, summary, examTips, intermediateVsCpa?: { intermediate: string; cpa: string } }`
- `TextbookSegment`: `{ id, text, annotation?: { kpId, title, stars, questionTypes, examAngles, traps, sampleQuestionId } }`
- `Question`: `{ id, subjectId, chapterId, type: 'single'|'multiple'|'judge'|'journal', stem, options?, answer, journalTemplate?, explanation, kpId, textbookSegmentId?, faultTags }`
- `MistakeRecord`: `{ questionId, wrongCount, lastWrongAt, userWrongAnswer, faultTag, diagnosis, resolved: boolean }`
- `UserProgressState`: `{ version: 1, track, activeSubjectId, activeChapterId, masteredKpIds, bookmarkedKpIds, practiceHistory, mistakes, clozeRevealedIds, studyMinutesToday, aiConfig }`

### 4.2 统一 AI 配置与 `.env.example`
- 纯前端运行无需必填环境变量；提供 `.env.example` 仅作可选默认端点占位（`VITE_DEFAULT_AI_BASE_URL=`），绝不硬编码任何真实密钥。

## 5. 测试策略（全流程统一遵守）
- **静态检查与构建命令**：
  - `npm run typecheck`（`tsc --noEmit`）
  - `npm run build`（`vite build`）
- **单测与集成测试命令**：
  - `npm run test`（`vitest run`）：校验分录沙盘借贷恒等式、错题诊断与变式生成、判题与掌握度重算、智能老师降级回退、JSON 备份导入异常拦截。
- **Browser / E2E 必测路径**：
  - 启动 `npm run preview -- --port 4173 --host`（或 dev server）后由 `browser` 子智能体实测：
    - `FR-001` & `FR-012`：Logo 渲染、考种与科目切换、Desktop/Mobile 响应式无溢出
    - `FR-002` & `FR-003` & `FR-004`：标记考点掌握、课本点击高亮段落查看命题透视卡、召唤智能老师提问并收到解答
    - `FR-005` & `FR-006` & `FR-007`：空提交拦截提示、做错自动收录错题集、AI 错因诊断与变式巩固题作答
    - `FR-008` & `FR-009` & `FR-010`：分录实验室参数重算与借贷平衡、学情分析真实数值、背诵遮罩点击切换
