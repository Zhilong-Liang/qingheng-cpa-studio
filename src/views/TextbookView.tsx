import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Lightbulb,
  MessageSquarePlus,
  Sparkles,
  Star,
} from 'lucide-react';
import { getSubjectsByTrack } from '../data/subjects';
import { TextbookSegment, UserProgressState } from '../types/domain';

interface TextbookViewProps {
  state: UserProgressState;
  onSelectChapter: (chapterId: string) => void;
  onJumpToQuestion: (questionId: string) => void;
  onAskTutorWithContext: (segmentText: string, kpTitle: string) => void;
}

export const TextbookView: React.FC<TextbookViewProps> = ({
  state,
  onSelectChapter,
  onJumpToQuestion,
  onAskTutorWithContext,
}) => {
  const trackSubjects = getSubjectsByTrack(state.track);
  const subject =
    trackSubjects.find((s) => s.id === state.activeSubjectId) ?? trackSubjects[0];
  const chapter =
    subject.chapters.find((c) => c.id === state.activeChapterId) ?? subject.chapters[0];

  const sections = chapter?.textbookSections ?? [];
  const allAnnotated = sections.flatMap((sec) =>
    sec.segments.filter((seg) => Boolean(seg.annotation))
  );

  const [selectedSegId, setSelectedSegId] = useState<string | null>(
    allAnnotated[0]?.id ?? null
  );

  useEffect(() => {
    setSelectedSegId(allAnnotated[0]?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter?.id]);

  const selectedSegment: TextbookSegment | undefined = sections
    .flatMap((s) => s.segments)
    .find((seg) => seg.id === selectedSegId);

  const chaptersWithText = subject.chapters.filter(
    (c) => c.textbookSections.length > 0
  );

  return (
    <div>
      {/* Top Bar */}
      <div
        className="card"
        style={{
          marginBottom: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <span className="badge badge-accent" style={{ marginBottom: 4 }}>
            AI 交互式课本导学 · 点击琥珀色句段透视命题视角
          </span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem' }}>
            《{subject.name}》— 第 {chapter?.order} 章：{chapter?.title}
          </h1>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <label htmlFor="tb-chapter-select" style={{ fontSize: '0.84rem', color: 'var(--color-text-muted)' }}>
            切换章节：
          </label>
          <select
            id="tb-chapter-select"
            value={chapter?.id ?? ''}
            onChange={(e) => onSelectChapter(e.target.value)}
            style={{
              padding: '7px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: '#ffffff',
            }}
          >
            {subject.chapters.map((c) => (
              <option key={c.id} value={c.id}>
                第 {c.order} 章：{c.title}
                {c.textbookSections.length > 0 ? '（含精读原文）' : '（考纲摘要）'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {sections.length === 0 ? (
        <div className="card" style={{ padding: '36px 24px', textAlign: 'center' }}>
          <BookOpen size={34} color="#0f766e" style={{ marginBottom: 10 }} />
          <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>
            本章当前收录核心考纲摘要，完整逐段导学优先开放以下高频章节
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
            您可先点击下方已上线精读原文的章节体验课本点击透视，或随时召唤智能老师讲解本章任意问题。
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            {chaptersWithText.map((c) => (
              <button
                key={c.id}
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onSelectChapter(c.id)}
              >
                前往第 {c.order} 章：{c.title}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() =>
                onAskTutorWithContext(
                  chapter?.keyPoints[0]?.summary ?? chapter?.title ?? '',
                  chapter?.title ?? '本章导学'
                )
              }
            >
              <Sparkles size={14} />
              召唤智能老师讲解本章
            </button>
          </div>
        </div>
      ) : (
        <div className="grid-2">
          {/* Left: Textbook Paper Reading Surface */}
          <article className="card-paper" aria-label="电子教材正文阅读区">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
                fontSize: '0.82rem',
                color: 'var(--color-text-muted)',
              }}
            >
              <span>官方准则与教材精编原文</span>
              <span>点击带琥珀色底纹的句子查看命题解析</span>
            </div>

            {sections.map((sec) => (
              <div key={sec.id} style={{ marginBottom: 24 }}>
                <h2 className="textbook-section-heading">{sec.heading}</h2>
                {sec.subtitle && (
                  <p
                    style={{
                      fontSize: '0.84rem',
                      color: 'var(--color-text-muted)',
                      marginBottom: 12,
                    }}
                  >
                    {sec.subtitle}
                  </p>
                )}

                <div className="textbook-prose">
                  {sec.segments.map((seg) => {
                    if (!seg.annotation) {
                      return (
                        <p key={seg.id} style={{ marginBottom: 14 }}>
                          {seg.text}
                        </p>
                      );
                    }
                    const isSelected = seg.id === selectedSegId;
                    return (
                      <div
                        key={seg.id}
                        className={seg.isFormulaOrRule ? 'rule-box' : ''}
                        style={{ marginBottom: 14 }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedSegId(seg.id)}
                          className={`annotatable-segment ${isSelected ? 'selected' : ''}`}
                          style={{
                            borderTop: 'none',
                            borderLeft: 'none',
                            borderRight: 'none',
                            textAlign: 'left',
                            fontFamily: 'inherit',
                            fontSize: 'inherit',
                            lineHeight: 'inherit',
                          }}
                          aria-pressed={isSelected}
                        >
                          {seg.text}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </article>

          {/* Right: Examiner Perspective Copilot Card */}
          <aside
            className="card"
            style={{ position: 'sticky', top: 84 }}
            aria-label="命题人视角透视卡"
          >
            {!selectedSegment?.annotation ? (
              <div style={{ textAlign: 'center', padding: '28px 12px' }}>
                <Lightbulb size={28} color="#b45309" style={{ marginBottom: 8 }} />
                <h3 style={{ fontSize: '1rem', marginBottom: 6 }}>开启命题人视角透视</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  点击左侧教材中带有琥珀色下划线的重点句段，即可立即查看命题角度、常见干扰项陷阱，并随时就该段落提问智能老师。
                </p>
              </div>
            ) : (
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 10,
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="badge badge-accent">
                    {Array.from({ length: selectedSegment.annotation.stars }).map((_, i) => (
                      <Star key={i} size={11} fill="#b45309" />
                    ))}
                    命题人透视卡
                  </span>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {selectedSegment.annotation.questionTypes.map((qt) => (
                      <span key={qt} className="badge badge-primary">
                        {qt}
                      </span>
                    ))}
                  </div>
                </div>

                <h3 style={{ fontSize: '1.1rem', marginBottom: 14 }}>
                  {selectedSegment.annotation.title}
                </h3>

                {/* Exam Angles */}
                <div style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.86rem',
                      color: 'var(--color-primary)',
                      marginBottom: 6,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Lightbulb size={15} />
                    常见出题角度
                  </div>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      fontSize: '0.88rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    {selectedSegment.annotation.examAngles.map((ang, i) => (
                      <li key={i}>{ang}</li>
                    ))}
                  </ul>
                </div>

                {/* Traps */}
                <div
                  style={{
                    background: 'var(--color-warn-soft)',
                    border: '1px solid var(--color-accent-border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '12px 14px',
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.86rem',
                      color: 'var(--color-accent)',
                      marginBottom: 6,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <AlertTriangle size={15} />
                    高发命题陷阱与避坑指南
                  </div>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      fontSize: '0.85rem',
                      color: '#78350f',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    {selectedSegment.annotation.traps.map((trap, i) => (
                      <li key={i}>{trap}</li>
                    ))}
                  </ul>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() =>
                      onAskTutorWithContext(
                        selectedSegment.text,
                        selectedSegment.annotation!.title
                      )
                    }
                  >
                    <MessageSquarePlus size={16} />
                    就这段问智能老师
                  </button>
                  <button
                    type="button"
                    className="btn btn-accent"
                    onClick={() =>
                      onJumpToQuestion(selectedSegment.annotation!.sampleQuestionId)
                    }
                  >
                    练对应真题
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
