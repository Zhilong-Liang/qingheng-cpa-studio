import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { GeneratedVariant, generateVariantQuestion } from '../engine/variantGenerator';
import { ActiveTab, FaultTag, UserProgressState } from '../types/domain';

interface MistakesViewProps {
  state: UserProgressState;
  onMarkResolved: (questionId: string, resolved: boolean) => void;
  onUpdateFaultTag: (questionId: string, tag: FaultTag) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onJumpToQuestion: (questionId: string) => void;
}

const FAULT_TAGS: FaultTag[] = [
  '概念混淆',
  '分录借贷错',
  '公式记忆错',
  '税率或年限错',
  '审题遗漏条件',
];

export const MistakesView: React.FC<MistakesViewProps> = ({
  state,
  onMarkResolved,
  onUpdateFaultTag,
  onNavigateTab,
  onJumpToQuestion,
}) => {
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'open' | 'resolved' | 'all'>('open');
  const [faultFilter, setFaultFilter] = useState<'all' | FaultTag>('all');
  const [activeVariant, setActiveVariant] = useState<{
    qId: string;
    variant: GeneratedVariant;
    selected?: string;
  } | null>(null);

  const trackSubjects = SUBJECTS.filter((s) => s.track === state.track);
  const trackSubjectIds = new Set(trackSubjects.map((s) => s.id));
  const questionById = new Map(QUESTIONS.map((q) => [q.id, q]));

  const filteredMistakes = useMemo(() => {
    return state.mistakes.filter((m) => {
      const q = questionById.get(m.questionId);
      if (!q || !trackSubjectIds.has(q.subjectId)) return false;
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (statusFilter === 'open' && m.resolved) return false;
      if (statusFilter === 'resolved' && !m.resolved) return false;
      if (faultFilter !== 'all' && m.faultTag !== faultFilter) return false;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.mistakes, subjectFilter, statusFilter, faultFilter, state.track]);

  return (
    <div>
      <div
        className="card"
        style={{
          marginBottom: 18,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.2rem' }}>智能错题集与 AI 病因诊疗</h1>
          <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
            按错因标签聚类薄弱环节，支持一键生成变式巩固题并重做消除。
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select
            aria-label="按科目筛选错题"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: '#fff',
            }}
          >
            <option value="all">全部科目</option>
            {trackSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="按错因筛选"
            value={faultFilter}
            onChange={(e) => setFaultFilter(e.target.value as 'all' | FaultTag)}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: '#fff',
            }}
          >
            <option value="all">全部病因</option>
            {FAULT_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="按掌握状态筛选"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'open' | 'resolved' | 'all')}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: '#fff',
            }}
          >
            <option value="open">待复习</option>
            <option value="resolved">已攻克</option>
            <option value="all">全部状态</option>
          </select>
        </div>
      </div>

      {filteredMistakes.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px 24px' }}>
          <Trophy size={38} color="#0f766e" style={{ marginBottom: 10 }} />
          <h2 style={{ fontSize: '1.1rem', marginBottom: 6 }}>当前筛选下暂无待复习错题</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
            保持良好手感！去练习场做几道高频真题检验掌握情况吧。
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigateTab('practice')}
          >
            前往题库练习
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredMistakes.map((m) => {
            const q = questionById.get(m.questionId);
            if (!q) return null;
            const sub = SUBJECTS.find((s) => s.id === q.subjectId);
            const showVar = activeVariant?.qId === m.questionId ? activeVariant : null;

            return (
              <article key={m.questionId} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 10,
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="badge badge-primary">{sub?.shortName}</span>
                    <span className="badge badge-danger tabular-nums">
                      错 {m.wrongCount} 次
                    </span>
                    <select
                      aria-label="修改错因标签"
                      value={m.faultTag}
                      onChange={(e) =>
                        onUpdateFaultTag(m.questionId, e.target.value as FaultTag)
                      }
                      style={{
                        padding: '2px 8px',
                        borderRadius: 999,
                        border: '1px solid var(--color-accent-border)',
                        background: 'var(--color-accent-soft)',
                        color: 'var(--color-accent)',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}
                    >
                      {FAULT_TAGS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    {m.resolved && <span className="badge badge-success">✓ 已攻克</span>}
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onJumpToQuestion(m.questionId)}
                    >
                      <RotateCcw size={14} />
                      重做此题
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-accent"
                      onClick={() =>
                        setActiveVariant({
                          qId: m.questionId,
                          variant: generateVariantQuestion(q),
                        })
                      }
                    >
                      <Sparkles size={14} />
                      生成变式巩固题
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${m.resolved ? '' : 'btn-primary'}`}
                      onClick={() => onMarkResolved(m.questionId, !m.resolved)}
                    >
                      <CheckCircle2 size={14} />
                      {m.resolved ? '重新激活' : '标记已攻克'}
                    </button>
                  </div>
                </div>

                <h3 style={{ fontSize: '1rem', lineHeight: 1.7, marginBottom: 10 }}>{q.stem}</h3>

                <div className="alert alert-warn" style={{ marginBottom: 10 }}>
                  <div>
                    <strong>你的错选：</strong>
                    <span className="tabular-nums">{m.userWrongAnswer}</span> ｜{' '}
                    <strong>{m.diagnosis}</strong>
                  </div>
                </div>

                <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  <strong>标准解析：</strong>
                  {q.explanation}
                </p>

                {showVar && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: 16,
                      borderRadius: 'var(--radius-sm)',
                      background: '#f8fafc',
                      border: '1px solid var(--color-primary-border)',
                    }}
                  >
                    <p style={{ fontWeight: 600, marginBottom: 10 }}>{showVar.variant.stem}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {showVar.variant.options.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setActiveVariant({ ...showVar, selected: opt.key })
                          }
                          style={{
                            textAlign: 'left',
                            padding: '8px 12px',
                            borderRadius: 6,
                            border: `1px solid ${
                              showVar.selected === opt.key
                                ? 'var(--color-primary)'
                                : 'var(--color-border)'
                            }`,
                            background:
                              showVar.selected === opt.key ? 'var(--color-primary-soft)' : '#fff',
                          }}
                        >
                          <strong>{opt.key}.</strong> {opt.text}
                        </button>
                      ))}
                    </div>
                    {showVar.selected && (
                      <div
                        className={`alert ${
                          showVar.selected === showVar.variant.answer
                            ? 'alert-success'
                            : 'alert-error'
                        }`}
                        style={{ marginTop: 10 }}
                      >
                        <span>
                          {showVar.selected === showVar.variant.answer
                            ? '✓ 变式巩固答对！'
                            : `答案应为 ${showVar.variant.answer}。`}
                          {showVar.variant.explanation}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
