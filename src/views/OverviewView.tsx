import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Bookmark,
  CheckCircle2,
  Clock,
  FlaskConical,
  PenLine,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { getSubjectsByTrack } from '../data/subjects';
import { ActiveTab, Chapter, Subject, UserProgressState } from '../types/domain';

interface OverviewViewProps {
  state: UserProgressState;
  onSelectSubject: (id: string) => void;
  onSelectChapter: (id: string) => void;
  onToggleMastered: (kpId: string) => void;
  onToggleBookmark: (kpId: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onSummonTutor: (kpTitle: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  onSelectSubject,
  onSelectChapter,
  onToggleMastered,
  onToggleBookmark,
  onNavigateTab,
  onSummonTutor,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const trackSubjects: Subject[] = getSubjectsByTrack(state.track);
  const currentSubject =
    trackSubjects.find((s) => s.id === state.activeSubjectId) ?? trackSubjects[0];
  const currentChapter: Chapter | undefined =
    currentSubject?.chapters.find((c) => c.id === state.activeChapterId) ??
    currentSubject?.chapters[0];

  const subjectAllKps = currentSubject.chapters.flatMap((c) => c.keyPoints);
  const subjectMasteredCount = subjectAllKps.filter((k) =>
    state.masteredKpIds.includes(k.id)
  ).length;
  const subjectProgress =
    subjectAllKps.length === 0
      ? 0
      : Math.round((subjectMasteredCount / subjectAllKps.length) * 100);

  const filteredKps = useMemo(() => {
    const kps = currentChapter?.keyPoints ?? [];
    return kps.filter((kp) => {
      if (onlyBookmarked && !state.bookmarkedKpIds.includes(kp.id)) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.trim().toLowerCase();
      return (
        kp.title.toLowerCase().includes(q) ||
        kp.summary.toLowerCase().includes(q) ||
        kp.examTips.toLowerCase().includes(q)
      );
    });
  }, [currentChapter, onlyBookmarked, searchQuery, state.bookmarkedKpIds]);

  return (
    <div>
      {/* Hero Banner */}
      <section
        className="card"
        style={{
          marginBottom: 20,
          background:
            'linear-gradient(120deg, rgba(230,247,244,0.88) 0%, rgba(252,251,247,0.95) 60%, rgba(254,243,199,0.5) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 20,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span className="badge badge-primary">
              {state.track === 'intermediate' ? '中级会计职称备考通道' : 'CPA 注册会计师专业阶段'}
            </span>
            <span className="badge badge-accent tabular-nums">
              距考试 {state.daysUntilExam} 天
            </span>
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.55rem',
              marginBottom: 6,
            }}
          >
            {currentSubject.name} · 考纲精研与智能伴学
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
            {currentSubject.tagline}（考试时长{' '}
            <span className="tabular-nums">{currentSubject.examMinutes}</span> 分钟 · 合格线{' '}
            <span className="tabular-nums">
              {currentSubject.passScore}/{currentSubject.totalScore}
            </span>
            ）
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigateTab('textbook')}
          >
            <BookOpenCheck size={16} />
            进入 AI 课本导学
          </button>
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => onNavigateTab('sandbox')}
          >
            <FlaskConical size={16} />
            分录实验室
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onNavigateTab('practice')}
          >
            <PenLine size={16} />
            章节刷题
          </button>
        </div>
      </section>

      {/* Subject Strip */}
      <div className="subject-strip" role="tablist" aria-label="科目列表">
        {trackSubjects.map((sub) => {
          const active = sub.id === currentSubject.id;
          return (
            <button
              key={sub.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`subject-chip ${active ? 'active' : ''}`}
              onClick={() => onSelectSubject(sub.id)}
            >
              <span className="subject-dot" style={{ background: sub.accentHex }} />
              {sub.name}
            </button>
          );
        })}
      </div>

      {/* Main Sidebar + Key Points */}
      <div className="grid-sidebar">
        {/* Chapter Tree Sidebar */}
        <aside className="card" aria-label="章节目录">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 10,
            }}
          >
            <h2 style={{ fontSize: '1rem' }}>考纲章节目录</h2>
            <span className="tabular-nums" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-primary)' }}>
              {subjectProgress}%
            </span>
          </div>
          <div className="progress-track" style={{ marginBottom: 16 }}>
            <div className="progress-fill" style={{ width: `${subjectProgress}%` }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {currentSubject.chapters.map((ch) => {
              const chTotal = ch.keyPoints.length;
              const chDone = ch.keyPoints.filter((k) =>
                state.masteredKpIds.includes(k.id)
              ).length;
              const isSelected = ch.id === currentChapter?.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch.id)}
                  style={{
                    textAlign: 'left',
                    padding: '11px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${
                      isSelected ? 'var(--color-primary)' : 'var(--color-border)'
                    }`,
                    background: isSelected ? 'var(--color-primary-soft)' : '#ffffff',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.75rem',
                      color: 'var(--color-text-muted)',
                      marginBottom: 3,
                    }}
                  >
                    <span>第 {ch.order} 章 · {ch.difficulty}</span>
                    <span className="tabular-nums">
                      占分 ~{ch.weightPercent}% · {chDone}/{chTotal}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text)' }}>
                    {ch.title}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Key Points Main Panel */}
        <section>
          <div
            className="card"
            style={{
              marginBottom: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.1rem' }}>
                {currentChapter ? `第 ${currentChapter.order} 章：${currentChapter.title}` : '章节考点'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
                点亮“已掌握”后将实时同步至全科进度与学情分析雷达。
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-subtle)',
                  }}
                />
                <input
                  type="search"
                  aria-label="搜索本章考点"
                  placeholder="搜索考点关键词..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    padding: '6px 10px 6px 32px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--color-border)',
                    fontSize: '0.85rem',
                  }}
                />
              </div>
              <button
                type="button"
                className={`btn btn-sm ${onlyBookmarked ? 'btn-accent' : ''}`}
                onClick={() => setOnlyBookmarked((v) => !v)}
              >
                <Bookmark size={14} />
                仅看收藏
              </button>
            </div>
          </div>

          {filteredKps.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '42px 20px' }}>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: 12 }}>
                当前筛选条件下未找到匹配考点。
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setOnlyBookmarked(false);
                }}
              >
                重置筛选条件
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {filteredKps.map((kp) => {
                const isMastered = state.masteredKpIds.includes(kp.id);
                const isBookmarked = state.bookmarkedKpIds.includes(kp.id);

                return (
                  <article
                    key={kp.id}
                    className="card"
                    style={{
                      borderLeft: isMastered
                        ? '4px solid var(--color-success)'
                        : '4px solid var(--color-primary)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 12,
                        flexWrap: 'wrap',
                        marginBottom: 10,
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <span
                            className="badge badge-accent"
                            title={`考频 ${kp.stars} 星`}
                          >
                            {Array.from({ length: kp.stars }).map((_, idx) => (
                              <Star key={idx} size={11} fill="#b45309" />
                            ))}
                            高频考点
                          </span>
                          <span
                            className="badge badge-muted tabular-nums"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            <Clock size={11} />
                            约 {kp.estimatedMinutes} 分钟
                          </span>
                          {isMastered && (
                            <span className="badge badge-success">✓ 已掌握</span>
                          )}
                        </div>
                        <h3 style={{ fontSize: '1.05rem' }}>{kp.title}</h3>
                      </div>

                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${isBookmarked ? 'btn-accent' : ''}`}
                          onClick={() => onToggleBookmark(kp.id)}
                          aria-pressed={isBookmarked}
                        >
                          <Bookmark size={14} />
                          {isBookmarked ? '已收藏' : '收藏'}
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${isMastered ? 'btn-primary' : ''}`}
                          onClick={() => onToggleMastered(kp.id)}
                          aria-pressed={isMastered}
                        >
                          <CheckCircle2 size={14} />
                          {isMastered ? '已掌握' : '标记已掌握'}
                        </button>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.94rem', marginBottom: 10 }}>{kp.summary}</p>

                    <div className="rule-box">
                      <strong style={{ color: 'var(--color-primary)' }}>命题提示：</strong>
                      {kp.examTips}
                    </div>

                    {kp.intermediateVsCpa && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: '10px 12px',
                          background: '#f8fafc',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--color-border)',
                          fontSize: '0.84rem',
                        }}
                      >
                        <strong style={{ color: 'var(--color-info)' }}>中级 vs CPA 深度对比：</strong>
                        <span>{kp.intermediateVsCpa.keyDiff}</span>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onNavigateTab('textbook')}
                      >
                        <BookOpenCheck size={14} />
                        查看课本导学原文
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onSummonTutor(kp.title)}
                      >
                        <Sparkles size={14} color="#0f766e" />
                        就该考点问智能老师
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
