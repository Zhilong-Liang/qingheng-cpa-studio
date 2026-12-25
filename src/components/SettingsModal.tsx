import React, { useEffect, useState } from 'react';
import { Download, Upload, X, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { AIConfig, UserProgressState } from '../types/domain';
import { exportUserArchive, parseAndValidateArchive } from '../utils/archive';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  state: UserProgressState;
  onUpdateAiConfig: (cfg: AIConfig) => void;
  onUpdateDays: (days: number) => void;
  onImportState: (newState: UserProgressState) => void;
  onResetAll: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  state,
  onUpdateAiConfig,
  onUpdateDays,
  onImportState,
  onResetAll,
}) => {
  const [baseUrl, setBaseUrl] = useState(state.aiConfig.baseUrl);
  const [apiKey, setApiKey] = useState(state.aiConfig.apiKey);
  const [model, setModel] = useState(state.aiConfig.model);
  const [days, setDays] = useState(state.daysUntilExam);
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; msg: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setBaseUrl(state.aiConfig.baseUrl);
    setApiKey(state.aiConfig.apiKey);
    setModel(state.aiConfig.model);
    setDays(state.daysUntilExam);
    setFeedback(null);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, state, onClose]);

  if (!open) return null;

  const handleSaveConfig = () => {
    onUpdateAiConfig({ baseUrl, apiKey, model });
    onUpdateDays(days);
    setFeedback({ type: 'success', msg: '备考倒计时与 AI 引擎配置已保存。' });
  };

  const handleDownloadBackup = () => {
    const json = exportUserArchive(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qingheng-cpa-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'success', msg: '学习档案 JSON 已导出下载。' });
  };

  const handleImportSubmit = () => {
    const result = parseAndValidateArchive(importText, state);
    if (!result.ok) {
      setFeedback({ type: 'error', msg: result.error });
      return;
    }
    onImportState(result.data);
    setImportText('');
    setFeedback({ type: 'success', msg: '学习档案已校验并成功恢复！' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = parseAndValidateArchive(content, state);
      if (!result.ok) {
        setFeedback({ type: 'error', msg: result.error });
      } else {
        onImportState(result.data);
        setFeedback({ type: 'success', msg: `已从文件 ${file.name} 恢复学习档案！` });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="学习档案与 AI 模型设置"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
          }}
        >
          <h2 style={{ fontSize: '1.15rem' }}>备考设置与学习档案管理</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="关闭设置弹窗">
            <X size={18} />
          </button>
        </div>

        {feedback && (
          <div
            className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
            style={{ marginBottom: 14 }}
          >
            {feedback.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
            <span>{feedback.msg}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label htmlFor="days-input" style={{ display: 'block', fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
              距目标考试天数（用于 AI 冲刺微规划）
            </label>
            <input
              id="days-input"
              type="number"
              min={1}
              max={365}
              value={days}
              onChange={(e) => setDays(Number(e.target.value) || 30)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
              }}
            />
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-surface-muted)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4 }}>
              可选：自定义大模型接口（BYOK）
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 10 }}>
              留空则默认使用内置财会名师知识引擎（秒级离线响应）；填入 OpenAI 兼容端点与密钥后可启用自由对话，若连接失败将自动平滑降级。
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                type="text"
                aria-label="API Base URL"
                placeholder="Base URL（如 https://api.openai.com/v1）"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--color-border)', background: '#fff' }}
              />
              <input
                type="password"
                aria-label="API Key"
                placeholder="API Key（仅存本地浏览器）"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--color-border)', background: '#fff' }}
              />
              <input
                type="text"
                aria-label="模型名称"
                placeholder="模型名（如 gpt-4o-mini / deepseek-chat）"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                style={{ padding: '7px 10px', borderRadius: 6, border: '1px solid var(--color-border)', background: '#fff' }}
              />
            </div>
            <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 10 }} onClick={handleSaveConfig}>
              保存设置
            </button>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 8 }}>
              学习档案备份与恢复（JSON）
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <button type="button" className="btn btn-sm" onClick={handleDownloadBackup}>
                <Download size={14} />
                导出学习档案
              </button>
              <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                上传 JSON 恢复
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <button
                type="button"
                className="btn btn-sm"
                style={{ color: 'var(--color-danger)' }}
                onClick={() => {
                  onResetAll();
                  setFeedback({ type: 'success', msg: '已重置为初始学习状态。' });
                }}
              >
                <RotateCcw size={14} />
                重置档案
              </button>
            </div>
            <textarea
              rows={3}
              aria-label="粘贴备份 JSON 内容"
              placeholder="或在此粘贴备份 JSON 文本进行校验导入..."
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              style={{
                width: '100%',
                padding: 8,
                borderRadius: 6,
                border: '1px solid var(--color-border)',
                fontSize: '0.8rem',
                fontFamily: 'var(--font-mono)',
              }}
            />
            <button
              type="button"
              className="btn btn-sm"
              style={{ marginTop: 6 }}
              onClick={handleImportSubmit}
              disabled={!importText.trim()}
            >
              校验并导入文本
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
