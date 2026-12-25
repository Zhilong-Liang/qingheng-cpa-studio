import React, { useEffect, useState } from 'react';
import { Send, Sparkles, X, AlertTriangle, BookOpen } from 'lucide-react';
import {
  buildLocalTutorAnswer,
  callOptionalBYOKTutor,
  TutorContextPayload,
} from '../engine/aiTutor';
import { AIConfig, TutorMessage } from '../types/domain';

interface TutorDrawerProps {
  open: boolean;
  onClose: () => void;
  context: TutorContextPayload;
  initialQuestion?: string;
  aiConfig: AIConfig;
}

export const TutorDrawer: React.FC<TutorDrawerProps> = ({
  open,
  onClose,
  context,
  initialQuestion,
  aiConfig,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<TutorMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        '你好！我是青衡 AI 名师助教。你可以随时针对当前正在读的教材段落、易错分录或法条差异向我提问，我会用“准则依据 + 通俗类比 + 记忆口诀”为你拆解。',
      timestamp: new Date().toISOString(),
    },
  ]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && initialQuestion) {
      void sendQuestion(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialQuestion]);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      contextLabel: `${context.subjectName} · ${context.chapterTitle}`,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    let fallbackNotice: string | undefined;
    let byokText = '';

    if (aiConfig.apiKey.trim() && aiConfig.baseUrl.trim()) {
      const res = await callOptionalBYOKTutor(trimmed, context, aiConfig);
      if (!res.usedFallback && res.text) {
        byokText = res.text;
      } else if (res.fallbackReason) {
        fallbackNotice = res.fallbackReason;
      }
    }

    if (byokText) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: byokText,
          timestamp: new Date().toISOString(),
        },
      ]);
      setLoading(false);
      return;
    }

    // Small realistic delay for smooth UX feel (<250ms)
    await new Promise((r) => setTimeout(r, 180));
    const structured = buildLocalTutorAnswer(trimmed, context);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: structured.conclusion,
        structured,
        fallbackNotice,
        timestamp: new Date().toISOString(),
      },
    ]);
    setLoading(false);
  };

  if (!open) return null;

  const quickPrompts = [
    context.kpTitle
      ? `用大白话解释「${context.kpTitle}」为什么这样处理？`
      : `本节「${context.chapterTitle}」最容易掉进什么出题陷阱？`,
    '帮我总结一条容易记住的考场口诀',
    '这个知识点在中级会计和 CPA 考法上有什么区别？',
  ];

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="青衡智能教师答疑抽屉"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="tutor-drawer">
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--color-surface-paper)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src="/assets/tutor-avatar.jpg"
              alt="青衡智能教师"
              className="tutor-avatar-sm"
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--color-primary)' }}>
                青衡 AI 名师助教
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                当前上下文：{context.subjectName} · {context.chapterTitle}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="关闭智能老师抽屉"
          >
            <X size={18} />
          </button>
        </div>

        {/* Context Snippet Banner */}
        {context.segmentText && (
          <div
            style={{
              padding: '10px 18px',
              background: 'var(--color-primary-soft)',
              borderBottom: '1px solid var(--color-primary-border)',
              fontSize: '0.82rem',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <BookOpen size={15} style={{ marginTop: 3, flexShrink: 0 }} />
            <div>
              <strong>已挂载教材原句：</strong>
              {context.segmentText.slice(0, 76)}
              {context.segmentText.length > 76 ? '...' : ''}
            </div>
          </div>
        )}

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '90%',
                background:
                  m.role === 'user' ? 'var(--color-primary)' : 'var(--color-surface-muted)',
                color: m.role === 'user' ? '#ffffff' : 'var(--color-text)',
                padding: '12px 14px',
                borderRadius: 12,
                fontSize: '0.9rem',
              }}
            >
              {m.fallbackNotice && (
                <div
                  className="alert alert-warn"
                  style={{ marginBottom: 10, padding: '8px 10px', fontSize: '0.78rem' }}
                >
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{m.fallbackNotice}</span>
                </div>
              )}

              {m.structured ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div>
                    <span className="badge badge-primary" style={{ marginBottom: 4 }}>
                      核心结论
                    </span>
                    <p style={{ fontWeight: 500 }}>{m.structured.conclusion}</p>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    <strong>准则依据：</strong>
                    {m.structured.basis}
                  </div>
                  <div
                    style={{
                      fontSize: '0.85rem',
                      background: '#ffffff',
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <strong>通俗类比：</strong>
                    {m.structured.analogy}
                  </div>
                  {m.structured.mnemonic && (
                    <div
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--color-accent)',
                        background: 'var(--color-accent-soft)',
                        padding: '7px 10px',
                        borderRadius: 8,
                        fontWeight: 600,
                      }}
                    >
                      {m.structured.mnemonic}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ whiteSpace: 'pre-wrap' }}>{m.content}</p>
              )}
            </div>
          ))}

          {loading && (
            <div
              style={{
                alignSelf: 'flex-start',
                background: 'var(--color-surface-muted)',
                padding: '10px 14px',
                borderRadius: 12,
                fontSize: '0.85rem',
                color: 'var(--color-text-muted)',
              }}
            >
              智能老师正在翻阅准则条文思考中...
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div
          style={{
            padding: '8px 16px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            gap: 6,
            flexWrap: 'wrap',
            background: '#fafcfb',
          }}
        >
          {quickPrompts.map((qp) => (
            <button
              key={qp}
              type="button"
              className="btn btn-sm"
              style={{ fontSize: '0.76rem', padding: '4px 10px' }}
              onClick={() => void sendQuestion(qp)}
              disabled={loading}
            >
              <Sparkles size={12} color="#0f766e" />
              {qp}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input);
          }}
          style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            gap: 8,
          }}
        >
          <input
            type="text"
            aria-label="向智能老师提问"
            placeholder="输入你的疑问（如：为什么计入营业外收入？）"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={{
              flex: 1,
              padding: '9px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
            }}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !input.trim()}
            aria-label="发送问题"
          >
            <Send size={15} />
            发送
          </button>
        </form>
      </div>
    </div>
  );
};
