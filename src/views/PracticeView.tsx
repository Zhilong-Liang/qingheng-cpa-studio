import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  Plus,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import { getSubjectsByTrack } from '../data/subjects';
import {
  diagnoseMistake,
  GeneratedVariant,
  generateVariantQuestion,
} from '../engine/variantGenerator';
import {
  JournalLineInput,
  Question,
  QuestionType,
  UserProgressState,
} from '../types/domain';

interface PracticeViewProps {
  state: UserProgressState;
  focusedQuestionId: string | null;
  onClearFocusedQuestion: () => void;
  onRecordAttempt: (question: Question, userAnswerStr: string, isCorrect: boolean) => void;
  onJumpToTextbook: (subjectId: string, chapterId: string) => void;
  onSummonTutor: (promptText: string) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  state,
  focusedQuestionId,
  onClearFocusedQuestion,
  onRecordAttempt,
  onJumpToTextbook,
  onSummonTutor,
}) => {
  const trackSubjects = getSubjectsByTrack(state.track);
  const trackSubjectIds = useMemo(
    () => new Set(trackSubjects.map((s) => s.id)),
    [trackSubjects]
  );

  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [currentIdx, setCurrentIdx] = useState(0);

  // Answer state
  const [singleChoice, setSingleChoice] = useState<string>('');
  const [multiChoice, setMultiChoice] = useState<string[]>([]);
  const [journalLines, setJournalLines] = useState<JournalLineInput[]>([
    { direction: '借', account: '长期股权投资', amount: '' },
    { direction: '贷', account: '银行存款', amount: '' },
    { direction: '贷', account: '营业外收入', amount: '' },
  ]);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    correct: boolean;
    userAnswerStr: string;
    diagnosis?: string;
  } | null>(null);

  // Variant state
  const [variant, setVariant] = useState<GeneratedVariant | null>(null);
  const [variantChoice, setVariantChoice] = useState('');
  const [variantSubmitted, setVariantSubmitted] = useState<boolean | null>(null);

  const filteredQuestions = useMemo(() => {
    return QUESTIONS.filter((q) => {
      if (!trackSubjectIds.has(q.subjectId)) return false;
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
  }, [trackSubjectIds, subjectFilter, typeFilter]);

  useEffect(() => {
    if (!focusedQuestionId) return;
    const idx = filteredQuestions.findIndex((q) => q.id === focusedQuestionId);
    if (idx >= 0) {
      setCurrentIdx(idx);
    } else {
      setSubjectFilter('all');
      setTypeFilter('all');
      const globalIdx = QUESTIONS.findIndex((q) => q.id === focusedQuestionId);
      if (globalIdx >= 0) {
        setCurrentIdx(0);
      }
    }
  }, [focusedQuestionId, filteredQuestions]);

  const currentQuestion: Question | undefined =
    (focusedQuestionId
      ? QUESTIONS.find((q) => q.id === focusedQuestionId)
      : undefined) ?? filteredQuestions[currentIdx] ?? filteredQuestions[0];

  const resetInputs = () => {
    setSingleChoice('');
    setMultiChoice([]);
    setJournalLines([
      { direction: '借', account: '长期股权投资', amount: '' },
      { direction: '贷', account: '银行存款', amount: '' },
      { direction: '贷', account: '营业外收入', amount: '' },
    ]);
    setValidationError(null);
    setSubmittedResult(null);
    setVariant(null);
    setVariantChoice('');
    setVariantSubmitted(null);
  };

  useEffect(() => {
    resetInputs();
  }, [currentQuestion?.id]);

  const handleSubmit = () => {
    if (!currentQuestion) return;
    setValidationError(null);

    if (currentQuestion.type === 'single' || currentQuestion.type === 'judge') {
      if (!singleChoice) {
        setValidationError('请先选择一个答案选项后再提交。');
        return;
      }
      const isCorrect = singleChoice === currentQuestion.answer;
      const diag = !isCorrect ? diagnoseMistake(currentQuestion, singleChoice).diagnosis : undefined;
      onRecordAttempt(currentQuestion, singleChoice, isCorrect);
      setSubmittedResult({ correct: isCorrect, userAnswerStr: singleChoice, diagnosis: diag });
      return;
    }

    if (currentQuestion.type === 'multiple') {
      if (multiChoice.length === 0) {
        setValidationError('多选题请至少勾选一个选项后再提交。');
        return;
      }
      const sortedUser = [...multiChoice].sort();
      const sortedAns = [...(currentQuestion.answer as string[])].sort();
      const isCorrect =
        sortedUser.length === sortedAns.length &&
        sortedUser.every((v, i) => v === sortedAns[i]);
      const userStr = sortedUser.join(',');
      const diag = !isCorrect
        ? diagnoseMistake(currentQuestion, sortedUser[0]).diagnosis
        : undefined;
      onRecordAttempt(currentQuestion, userStr, isCorrect);
      setSubmittedResult({ correct: isCorrect, userAnswerStr: userStr, diagnosis: diag });
      return;
    }

    // Journal interactive grading
    const cleaned = journalLines.filter((l) => l.account.trim() || l.amount.trim());
    if (cleaned.length < 2) {
      setValidationError('请至少填写一借一贷两条完整分录记录。');
      return;
    }
    for (const row of cleaned) {
      const num = Number(row.amount);
      if (!row.account.trim() || !Number.isFinite(num) || num <= 0) {
        setValidationError('每条分录均需填写合法会计科目名称及大于 0 的数字金额。');
        return;
      }
    }

    const debitSum = cleaned
      .filter((l) => l.direction === '借')
      .reduce((s, l) => s + Number(l.amount), 0);
    const creditSum = cleaned
      .filter((l) => l.direction === '贷')
      .reduce((s, l) => s + Number(l.amount), 0);

    if (Math.abs(debitSum - creditSum) > 0.01) {
      setValidationError(
        `当前分录借贷不平！借方合计 ${debitSum} 万元 ≠ 贷方合计 ${creditSum} 万元，请检查后再提交。`
      );
      return;
    }

    const expected = currentQuestion.journalExpected ?? [];
    const matchesExpected =
      expected.length === cleaned.length &&
      expected.every((exp) =>
        cleaned.some(
          (u) =>
            u.direction === exp.direction &&
            u.account.trim().includes(exp.account.split('—')[0]) &&
            Math.abs(Number(u.amount) - exp.amount) < 0.01
        )
      );

    const serialized = cleaned
      .map((l) => `${l.direction}:${l.account.trim()}:${l.amount}`)
      .join('|');
    const diag = !matchesExpected
      ? '错因诊断：借贷虽已平衡，但会计科目名称或金额分配与准则要求不符，请对照解析复核长投公允份额与负商誉营业外收入金额。'
      : undefined;
    onRecordAttempt(currentQuestion, serialized, matchesExpected);
    setSubmittedResult({ correct: matchesExpected, userAnswerStr: serialized, diagnosis: diag });
  };

  const debitPreview = journalLines
    .filter((l) => l.direction === '借')
    .reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const creditPreview = journalLines
    .filter((l) => l.direction === '贷')
    .reduce((s, l) => s + (Number(l.amount) || 0), 0);

  return (
    <div>
      {/* Filter Bar */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ fontSize: '1.15rem' }}>多题型智能练习场</h1>
          <select
            aria-label="按科目筛选题目"
            value={subjectFilter}
            onChange={(e) => {
              onClearFocusedQuestion();
              setSubjectFilter(e.target.value);
              setCurrentIdx(0);
            }}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: '#fff',
            }}
          >
            <option value="all">当前考种全部科目</option>
            {trackSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="按题型筛选题目"
            value={typeFilter}
            onChange={(e) => {
              onClearFocusedQuestion();
              setTypeFilter(e.target.value as 'all' | QuestionType);
              setCurrentIdx(0);
            }}
            style={{
              padding: '6px 10px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: '#fff',
            }}
          >
            <option value="all">全部题型</option>
            <option value="single">单选题</option>
            <option value="multiple">多选题</option>
            <option value="judge">判断题</option>
            <option value="journal">分录编制题</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {focusedQuestionId && (
            <button type="button" className="btn btn-sm" onClick={onClearFocusedQuestion}>
              返回章节列表
            </button>
          )}
          <span className="badge badge-primary tabular-nums">
            共 {filteredQuestions.length} 题
          </span>
        </div>
      </div>

      {!currentQuestion ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 14 }}>
            该筛选条件下暂无题目，您可以切换“全部科目”或“全部题型”继续刷题。
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setSubjectFilter('all');
              setTypeFilter('all');
              onClearFocusedQuestion();
            }}
          >
            查看全部题目
          </button>
        </div>
      ) : (
        <div className="card">
          {/* Question Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="badge badge-primary">
                {currentQuestion.type === 'single'
                  ? '单选题'
                  : currentQuestion.type === 'multiple'
                  ? '多选题'
                  : currentQuestion.type === 'judge'
                  ? '判断题'
                  : '交互分录题'}
              </span>
              <span className="badge badge-accent">{currentQuestion.difficulty}</span>
              {currentQuestion.yearTag && (
                <span className="badge badge-muted">{currentQuestion.yearTag}</span>
              )}
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="btn btn-sm"
                disabled={currentIdx <= 0}
                onClick={() => {
                  onClearFocusedQuestion();
                  setCurrentIdx((i) => Math.max(0, i - 1));
                }}
              >
                上一题
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={currentIdx >= filteredQuestions.length - 1}
                onClick={() => {
                  onClearFocusedQuestion();
                  setCurrentIdx((i) => Math.min(filteredQuestions.length - 1, i + 1));
                }}
              >
                下一题
              </button>
            </div>
          </div>

          <h2 style={{ fontSize: '1.08rem', lineHeight: 1.75, marginBottom: 18 }}>
            {currentQuestion.stem}
          </h2>

          {/* Options or Journal Input */}
          {currentQuestion.options && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
              {currentQuestion.options.map((opt) => {
                const isSelected =
                  currentQuestion.type === 'multiple'
                    ? multiChoice.includes(opt.key)
                    : singleChoice === opt.key;

                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={Boolean(submittedResult)}
                    onClick={() => {
                      setValidationError(null);
                      if (currentQuestion.type === 'multiple') {
                        setMultiChoice((prev) =>
                          prev.includes(opt.key)
                            ? prev.filter((k) => k !== opt.key)
                            : [...prev, opt.key]
                        );
                      } else {
                        setSingleChoice(opt.key);
                      }
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1.5px solid ${
                        isSelected ? 'var(--color-primary)' : 'var(--color-border)'
                      }`,
                      background: isSelected ? 'var(--color-primary-soft)' : '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <span
                      className="tabular-nums"
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        background: isSelected ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                        color: isSelected ? '#ffffff' : 'var(--color-text)',
                        flexShrink: 0,
                      }}
                    >
                      {opt.key}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.type === 'journal' && (
            <div
              style={{
                background: 'var(--color-surface-paper)',
                border: '1px solid #e7e2d3',
                borderRadius: 'var(--radius-md)',
                padding: 16,
                marginBottom: 16,
              }}
            >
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
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  请编制会计分录（单位：万元）
                </span>
                <span
                  className={`badge tabular-nums ${
                    Math.abs(debitPreview - creditPreview) < 0.01 && debitPreview > 0
                      ? 'badge-success'
                      : 'badge-warn'
                  }`}
                >
                  借方合计 {debitPreview} ｜ 贷方合计 {creditPreview}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {journalLines.map((line, idx) => (
                  <div
                    key={idx}
                    style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}
                  >
                    <select
                      aria-label={`第 ${idx + 1} 行借贷方向`}
                      value={line.direction}
                      disabled={Boolean(submittedResult)}
                      onChange={(e) => {
                        const val = e.target.value as '借' | '贷';
                        setJournalLines((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, direction: val } : r))
                        );
                      }}
                      style={{
                        padding: '7px 10px',
                        borderRadius: 6,
                        border: '1px solid var(--color-border)',
                        background: '#fff',
                      }}
                    >
                      <option value="借">借</option>
                      <option value="贷">贷</option>
                    </select>
                    <input
                      type="text"
                      aria-label={`第 ${idx + 1} 行会计科目`}
                      placeholder="输入会计科目（如 长期股权投资）"
                      value={line.account}
                      disabled={Boolean(submittedResult)}
                      onChange={(e) => {
                        const val = e.target.value;
                        setJournalLines((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, account: val } : r))
                        );
                      }}
                      style={{
                        flex: 1,
                        minWidth: 180,
                        padding: '7px 10px',
                        borderRadius: 6,
                        border: '1px solid var(--color-border)',
                        background: '#fff',
                      }}
                    />
                    <input
                      type="number"
                      aria-label={`第 ${idx + 1} 行金额`}
                      placeholder="金额(万元)"
                      value={line.amount}
                      disabled={Boolean(submittedResult)}
                      onChange={(e) => {
                        const val = e.target.value;
                        setJournalLines((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, amount: val } : r))
                        );
                      }}
                      className="tabular-nums"
                      style={{
                        width: 120,
                        padding: '7px 10px',
                        borderRadius: 6,
                        border: '1px solid var(--color-border)',
                        background: '#fff',
                      }}
                    />
                    {journalLines.length > 2 && !submittedResult && (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        aria-label="删除该分录行"
                        onClick={() =>
                          setJournalLines((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {!submittedResult && (
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ marginTop: 10 }}
                  onClick={() =>
                    setJournalLines((prev) => [
                      ...prev,
                      { direction: '贷', account: '', amount: '' },
                    ])
                  }
                >
                  <Plus size={14} />
                  添加一行分录
                </button>
              )}
            </div>
          )}

          {validationError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 14 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{validationError}</span>
            </div>
          )}

          {!submittedResult ? (
            <button type="button" className="btn btn-primary" onClick={handleSubmit}>
              提交答案
            </button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                className={`alert ${submittedResult.correct ? 'alert-success' : 'alert-error'}`}
              >
                {submittedResult.correct ? (
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                ) : (
                  <XCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                )}
                <div>
                  <strong>
                    {submittedResult.correct
                      ? '回答正确！已同步更新正确率统计。'
                      : `回答有误（已自动收录至错题集）。标准答案：${
                          Array.isArray(currentQuestion.answer)
                            ? currentQuestion.answer.join('、')
                            : currentQuestion.answer
                        }`}
                  </strong>
                  <p style={{ marginTop: 6 }}>{currentQuestion.explanation}</p>
                </div>
              </div>

              {submittedResult.diagnosis && (
                <div className="alert alert-warn">
                  <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>AI 错因诊断：</strong>
                    {submittedResult.diagnosis}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={() => {
                    setVariant(generateVariantQuestion(currentQuestion));
                    setVariantChoice('');
                    setVariantSubmitted(null);
                  }}
                >
                  <Sparkles size={15} />
                  AI 错因诊断与变式巩固
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    onJumpToTextbook(currentQuestion.subjectId, currentQuestion.chapterId)
                  }
                >
                  <BookOpenCheck size={15} />
                  回看对应课本原文
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    onSummonTutor(`请详细拆解这道题为什么选 ${currentQuestion.answer}：${currentQuestion.stem}`)
                  }
                >
                  问智能老师
                </button>
              </div>

              {/* AI Variant Question Panel */}
              {variant && (
                <div
                  style={{
                    marginTop: 6,
                    padding: 18,
                    borderRadius: 'var(--radius-md)',
                    background: '#f8fafc',
                    border: '1px solid var(--color-primary-border)',
                  }}
                >
                  <span className="badge badge-primary" style={{ marginBottom: 8 }}>
                    AI 举一反三即时变式题
                  </span>
                  <p style={{ fontWeight: 600, marginBottom: 10 }}>{variant.stem}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    {variant.options.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setVariantChoice(opt.key);
                          setVariantSubmitted(opt.key === variant.answer);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '9px 12px',
                          borderRadius: 8,
                          border: `1px solid ${
                            variantChoice === opt.key ? 'var(--color-primary)' : 'var(--color-border)'
                          }`,
                          background: variantChoice === opt.key ? 'var(--color-primary-soft)' : '#fff',
                        }}
                      >
                        <strong>{opt.key}.</strong> {opt.text}
                      </button>
                    ))}
                  </div>
                  {variantSubmitted !== null && (
                    <div className={`alert ${variantSubmitted ? 'alert-success' : 'alert-warn'}`}>
                      <span>
                        {variantSubmitted ? '✓ 变式题攻克成功！' : `正确答案是 ${variant.answer}。`}
                        {variant.explanation}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
