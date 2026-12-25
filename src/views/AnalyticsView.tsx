import React, { useState } from 'react';
import { ArrowRight, BarChart3, Brain, Clock, Eye, EyeOff } from 'lucide-react';
import { MNEMONIC_CARDS } from '../data/mnemonics';
import { computeAnalyticsSnapshot } from '../engine/studyPlanner';
import { ActiveTab, UserProgressState } from '../types/domain';

interface AnalyticsViewProps {
  state: UserProgressState;
  onToggleCloze: (id: string) => void;
  onNavigateSprintTask: (tab: ActiveTab, subjectId: string, chapterId?: string) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  state,
  onToggleCloze,
  onNavigateSprintTask,
}) => {
  const [clozeMode, setClozeMode] = useState(true);
  const snapshot = computeAnalyticsSnapshot(state);

  const trackMnemonics = MNEMONIC_CARDS.filter((m) => m.track === state.track);

  return (
    <div>
      {/* Top KPI Stats */}
      <div className="grid-stats">
        <div className="card">
          <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
            考纲考点掌握率
          </div>
          <div
            className="tabular-nums"
            style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--color-primary)' }}
          >
            {snapshot.overallMasteryRate}%
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
            已掌握 {snapshot.totalMasteredKps} / {snapshot.totalKps} 个核心考点
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
            累计刷题正确率
          </div>
          <div
            className="tabular-nums"
            style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--color-info)' }}
          >
            {snapshot.overallAccuracyRate}%
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
            累计作答 {snapshot.totalAttempts} 题次
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
            待攻克错题数
          </div>
          <div
            className="tabular-nums"
            style={{
              fontSize: '1.85rem',
              fontWeight: 700,
              color:
                snapshot.openMistakeCount > 0 ? 'var(--color-danger)' : 'var(--color-success)',
            }}
          >
            {snapshot.openMistakeCount}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
            消灭错题是短期提分最高效路径
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
            距目标考试倒计时
          </div>
          <div
            className="tabular-nums"
            style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--color-accent)' }}
          >
            {state.daysUntilExam} 天
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
            可在右上角档案设置随时调整
          </div>
        </div>
      </div>

      {/* Middle: Subject Mastery + AI 30-Min Sprint Plan */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <BarChart3 size={18} color="#0f766e" />
            <h2 style={{ fontSize: '1.05rem' }}>各科目掌握度与薄弱点分布</h2>
          </div>

          {snapshot.totalAttempts === 0 && snapshot.totalMasteredKps === 0 && (
            <div className="alert alert-info" style={{ marginBottom: 14 }}>
              <span>
                小贴士：在“章节学习”点亮考点掌握或在“练习场”完成做题后，此处各科薄弱点热力指标将自动实时亮起。
              </span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {snapshot.subjectStats.map((st) => (
              <div key={st.subjectId}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.88rem',
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{st.subjectName}</span>
                  <span className="tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
                    掌握 {st.masteryRate}% · 正确率 {st.accuracyRate}% · 错题 {st.openMistakes}
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${st.masteryRate}%`,
                      background: st.accentHex,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {snapshot.faultBreakdown.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 600, marginBottom: 8 }}>
                高频错因诊断画像
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {snapshot.faultBreakdown.map((fb) => (
                  <span key={fb.tag} className="badge badge-danger tabular-nums">
                    {fb.tag}：{fb.count} 题
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Clock size={18} color="#b45309" />
            <h2 style={{ fontSize: '1.05rem' }}>AI 今日 30 分钟冲刺微规划</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {snapshot.sprintPlan.map((task) => (
              <div
                key={task.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-surface-paper)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                    <span
                      className={`badge ${
                        task.priority === '高优急救' ? 'badge-danger' : 'badge-accent'
                      }`}
                    >
                      {task.priority}
                    </span>
                    <span className="badge badge-muted tabular-nums">
                      {task.durationMinutes} 分钟
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>{task.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {task.reason}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ flexShrink: 0 }}
                  onClick={() =>
                    onNavigateSprintTask(task.targetTab, task.subjectId, task.chapterId)
                  }
                >
                  立即开始
                  <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom: Active Recall Cloze & Mnemonic Forge */}
      <section className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Brain size={19} color="#0f766e" />
            <div>
              <h2 style={{ fontSize: '1.08rem' }}>AI 记忆口诀工坊 · 法条关键词遮罩自测</h2>
              <p style={{ fontSize: '0.83rem', color: 'var(--color-text-muted)' }}>
                开启遮罩后，先在脑中主动回忆挖空处法条关键词，再点击色块核对答案。
              </p>
            </div>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${clozeMode ? 'btn-primary' : ''}`}
            onClick={() => setClozeMode((v) => !v)}
          >
            {clozeMode ? <EyeOff size={14} /> : <Eye size={14} />}
            {clozeMode ? '背诵遮罩已开启' : '展示全部原文'}
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 14,
          }}
        >
          {trackMnemonics.map((card) => (
            <article
              key={card.id}
              style={{
                padding: 16,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface-paper)',
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{card.title}</div>
              <div
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: 'var(--color-accent)',
                  background: 'var(--color-accent-soft)',
                  padding: '6px 10px',
                  borderRadius: 6,
                  marginBottom: 10,
                }}
              >
                速记口诀：{card.mnemonic}
              </div>

              <div style={{ fontSize: '0.92rem', lineHeight: 1.9, marginBottom: 10 }}>
                {card.ruleParts.map((part, idx) => {
                  if (!part.cloze) return <span key={idx}>{part.text}</span>;
                  const clozeId = `${card.id}-${idx}`;
                  const revealed = !clozeMode || state.clozeRevealedIds.includes(clozeId);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onToggleCloze(clozeId)}
                      className={`cloze-blank ${revealed ? '' : 'hidden-text'}`}
                      aria-label={revealed ? `隐藏关键词 ${part.text}` : '点击揭示法条关键词'}
                    >
                      {part.text}
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                <strong>考场贴士：</strong>
                {card.examTip}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
