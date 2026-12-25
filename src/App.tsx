import React, { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  BookOpenCheck,
  BookmarkX,
  Compass,
  FlaskConical,
  PenLine,
  Settings,
} from 'lucide-react';
import { SettingsModal } from './components/SettingsModal';
import { TutorDrawer } from './components/TutorDrawer';
import { getSubjectsByTrack, SUBJECTS } from './data/subjects';
import { TutorContextPayload } from './engine/aiTutor';
import { useStudyStore } from './store/useStudyStore';
import { ActiveTab } from './types/domain';
import { AnalyticsView } from './views/AnalyticsView';
import { MistakesView } from './views/MistakesView';
import { OverviewView } from './views/OverviewView';
import { PracticeView } from './views/PracticeView';
import { SandboxView } from './views/SandboxView';
import { TextbookView } from './views/TextbookView';

export function App() {
  const {
    state,
    storageError,
    setTrack,
    setSubject,
    setChapter,
    toggleMasteredKp,
    toggleBookmarkKp,
    recordAttempt,
    markMistakeResolved,
    updateMistakeFaultTag,
    toggleCloze,
    updateAiConfig,
    updateDaysUntilExam,
    replaceState,
    resetAllProgress,
  } = useStudyStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [focusedQuestionId, setFocusedQuestionId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Tutor Drawer State
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorInitialQuestion, setTutorInitialQuestion] = useState<string | undefined>(
    undefined
  );
  const [tutorSegmentText, setTutorSegmentText] = useState<string | undefined>(undefined);
  const [tutorKpTitle, setTutorKpTitle] = useState<string | undefined>(undefined);

  const trackSubjects = getSubjectsByTrack(state.track);
  const activeSubject =
    trackSubjects.find((s) => s.id === state.activeSubjectId) ?? trackSubjects[0];
  const activeChapter =
    activeSubject.chapters.find((c) => c.id === state.activeChapterId) ??
    activeSubject.chapters[0];

  const openMistakeCount = state.mistakes.filter((m) => !m.resolved).length;

  const tutorContext: TutorContextPayload = {
    subjectName: activeSubject.name,
    chapterTitle: activeChapter?.title ?? '考纲总览',
    segmentText: tutorSegmentText,
    kpTitle: tutorKpTitle,
  };

  const summonTutor = (opts?: {
    segmentText?: string;
    kpTitle?: string;
    question?: string;
  }) => {
    setTutorSegmentText(opts?.segmentText);
    setTutorKpTitle(opts?.kpTitle);
    setTutorInitialQuestion(opts?.question);
    setTutorOpen(true);
  };

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: '章节精学', icon: <Compass size={16} /> },
    { id: 'textbook', label: '课本导学', icon: <BookOpenCheck size={16} /> },
    { id: 'practice', label: '练习题库', icon: <PenLine size={16} /> },
    {
      id: 'mistakes',
      label: '错题集',
      icon: <BookmarkX size={16} />,
      badge: openMistakeCount > 0 ? openMistakeCount : undefined,
    },
    { id: 'sandbox', label: '分录实验室', icon: <FlaskConical size={16} /> },
    { id: 'analytics', label: '学情与口诀', icon: <BarChart3 size={16} /> },
  ];

  return (
    <div className="app-shell">
      {/* Top Header */}
      <header className="top-header">
        <div className="header-inner">
          <div className="brand-group">
            <img
              src="/assets/logo.jpg"
              alt="青衡研习社 Logo"
              className="brand-logo"
            />
            <div>
              <div className="brand-title">青衡研习社</div>
              <div className="brand-subtitle">中级会计 · CPA 智能研习空间</div>
            </div>
          </div>

          <div className="track-switcher" role="group" aria-label="考试类别切换">
            <button
              type="button"
              className={`track-btn ${state.track === 'intermediate' ? 'active' : ''}`}
              onClick={() => setTrack('intermediate')}
            >
              中级会计
            </button>
            <button
              type="button"
              className={`track-btn ${state.track === 'cpa' ? 'active' : ''}`}
              onClick={() => setTrack('cpa')}
            >
              CPA 专业阶段
            </button>
          </div>

          <nav className="nav-tabs" aria-label="主导航">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-tab ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="badge badge-danger tabular-nums" style={{ padding: '1px 6px' }}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setSettingsOpen(true)}
              aria-label="打开档案与AI设置"
            >
              <Settings size={15} />
              档案 / 设置
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {storageError && (
          <div className="alert alert-warn" role="alert" style={{ marginBottom: 16 }}>
            <AlertCircle size={16} />
            <span>{storageError}</span>
          </div>
        )}

        {activeTab === 'overview' && (
          <OverviewView
            state={state}
            onSelectSubject={setSubject}
            onSelectChapter={setChapter}
            onToggleMastered={toggleMasteredKp}
            onToggleBookmark={toggleBookmarkKp}
            onNavigateTab={setActiveTab}
            onSummonTutor={(kpTitle) =>
              summonTutor({ kpTitle, question: `请帮我讲解考点「${kpTitle}」的核心易错点` })
            }
          />
        )}

        {activeTab === 'textbook' && (
          <TextbookView
            state={state}
            onSelectChapter={setChapter}
            onJumpToQuestion={(qId) => {
              setFocusedQuestionId(qId);
              setActiveTab('practice');
            }}
            onAskTutorWithContext={(segmentText, kpTitle) =>
              summonTutor({
                segmentText,
                kpTitle,
                question: `针对教材段落「${kpTitle}」，请告诉我考试最常考的陷阱和助记方法。`,
              })
            }
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            state={state}
            focusedQuestionId={focusedQuestionId}
            onClearFocusedQuestion={() => setFocusedQuestionId(null)}
            onRecordAttempt={recordAttempt}
            onJumpToTextbook={(subId, chapId) => {
              const targetSub = SUBJECTS.find((s) => s.id === subId);
              if (targetSub) {
                setSubject(subId);
                setChapter(chapId);
                setActiveTab('textbook');
              }
            }}
            onSummonTutor={(promptText) => summonTutor({ question: promptText })}
          />
        )}

        {activeTab === 'mistakes' && (
          <MistakesView
            state={state}
            onMarkResolved={markMistakeResolved}
            onUpdateFaultTag={updateMistakeFaultTag}
            onNavigateTab={setActiveTab}
            onJumpToQuestion={(qId) => {
              setFocusedQuestionId(qId);
              setActiveTab('practice');
            }}
          />
        )}

        {activeTab === 'sandbox' && <SandboxView />}

        {activeTab === 'analytics' && (
          <AnalyticsView
            state={state}
            onToggleCloze={toggleCloze}
            onNavigateSprintTask={(tab, subjectId, chapterId) => {
              setSubject(subjectId);
              if (chapterId) setChapter(chapterId);
              setActiveTab(tab);
            }}
          />
        )}
      </main>

      {/* Always-available Floating AI Tutor Summon Button */}
      <button
        type="button"
        className="tutor-fab"
        onClick={() => summonTutor()}
        aria-label="召唤青衡智能老师"
      >
        <img
          src="/assets/tutor-avatar.jpg"
          alt="智能老师头像"
          className="tutor-avatar-sm"
        />
        <span>召唤智能老师</span>
      </button>

      {/* AI Tutor Drawer */}
      <TutorDrawer
        open={tutorOpen}
        onClose={() => {
          setTutorOpen(false);
          setTutorInitialQuestion(undefined);
        }}
        context={tutorContext}
        initialQuestion={tutorInitialQuestion}
        aiConfig={state.aiConfig}
      />

      {/* Settings & Archive Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        state={state}
        onUpdateAiConfig={updateAiConfig}
        onUpdateDays={updateDaysUntilExam}
        onImportState={replaceState}
        onResetAll={resetAllProgress}
      />
    </div>
  );
}

export default App;
