import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, FlaskConical, Scale } from 'lucide-react';
import {
  computeJournalSandbox,
  SandboxParams,
  SandboxScenarioId,
  validateSandboxParams,
} from '../engine/journalSandbox';

interface ScenarioPreset {
  id: SandboxScenarioId;
  label: string;
  costLabel: string;
  basisLabel: string;
  rateLabel: string;
  defaults: SandboxParams;
}

const PRESETS: ScenarioPreset[] = [
  {
    id: 'equity-method-initial',
    label: '长期股权投资 · 权益法初始计量（正/负商誉切换）',
    costLabel: '实际支付对价（万元）',
    basisLabel: '被投资方可辨认净资产公允价值（万元）',
    rateLabel: '持股比例（%）',
    defaults: {
      scenarioId: 'equity-method-initial',
      costOrPrice: 850,
      fairValueOrCostBasis: 3000,
      ratioOrRate: 30,
    },
  },
  {
    id: 'fvoci-equity-lifecycle',
    label: '金融工具 · 其他权益工具投资（FVOCI）持有期',
    costLabel: '初始成本（万元）',
    basisLabel: '期末公允价值（万元）',
    rateLabel: '现金股利占初始成本比（%）',
    defaults: {
      scenarioId: 'fvoci-equity-lifecycle',
      costOrPrice: 500,
      fairValueOrCostBasis: 580,
      ratioOrRate: 3,
    },
  },
  {
    id: 'vat-deemed-sale',
    label: '会税协同 · 自产产品发职工（视同销售）',
    costLabel: '产品市场公允售价（万元）',
    basisLabel: '产品账面成本（万元）',
    rateLabel: '增值税适用税率（%）',
    defaults: {
      scenarioId: 'vat-deemed-sale',
      costOrPrice: 100,
      fairValueOrCostBasis: 70,
      ratioOrRate: 13,
    },
  },
  {
    id: 'revenue-returnable-sale',
    label: '收入五步法 · 附有销售退回条款销售',
    costLabel: '合同总售价（万元）',
    basisLabel: '发出商品总成本（万元）',
    rateLabel: '预计退货率（%）',
    defaults: {
      scenarioId: 'revenue-returnable-sale',
      costOrPrice: 200,
      fairValueOrCostBasis: 140,
      ratioOrRate: 15,
    },
  },
];

export const SandboxView: React.FC = () => {
  const [params, setParams] = useState<SandboxParams>(PRESETS[0].defaults);
  const [examLens, setExamLens] = useState<'intermediate' | 'cpa'>('intermediate');

  const activePreset = PRESETS.find((p) => p.id === params.scenarioId) ?? PRESETS[0];
  const validationErr = validateSandboxParams(params);
  const result = validationErr ? null : computeJournalSandbox(params);

  return (
    <div>
      <div
        className="card"
        style={{
          marginBottom: 18,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <span className="badge badge-primary" style={{ marginBottom: 4 }}>
            <FlaskConical size={12} />
            AI 分录实验室 & 考纲深度对比
          </span>
          <h1 style={{ fontSize: '1.25rem' }}>
            动态调整业务参数，实时推演借贷分录与三大报表影响
          </h1>
        </div>

        <div className="track-switcher" aria-label="切换考试视角对比">
          <button
            type="button"
            className={`track-btn ${examLens === 'intermediate' ? 'active' : ''}`}
            onClick={() => setExamLens('intermediate')}
          >
            中级会计考法视角
          </button>
          <button
            type="button"
            className={`track-btn ${examLens === 'cpa' ? 'active' : ''}`}
            onClick={() => setExamLens('cpa')}
          >
            CPA 深度考法视角
          </button>
        </div>
      </div>

      <div className="grid-sidebar">
        {/* Left Controls */}
        <aside className="card">
          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>1. 选择高频业务场景</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setParams(p.defaults)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${
                    params.scenarioId === p.id ? 'var(--color-primary)' : 'var(--color-border)'
                  }`,
                  background:
                    params.scenarioId === p.id ? 'var(--color-primary-soft)' : '#ffffff',
                  fontSize: '0.86rem',
                  fontWeight: params.scenarioId === p.id ? 600 : 500,
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <h2 style={{ fontSize: '1rem', marginBottom: 12 }}>2. 调节核心参数</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label
                htmlFor="sb-cost"
                style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, marginBottom: 4 }}
              >
                {activePreset.costLabel}
              </label>
              <input
                id="sb-cost"
                type="number"
                className="tabular-nums"
                value={params.costOrPrice}
                onChange={(e) =>
                  setParams((prev) => ({ ...prev, costOrPrice: Number(e.target.value) }))
                }
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="sb-basis"
                style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, marginBottom: 4 }}
              >
                {activePreset.basisLabel}
              </label>
              <input
                id="sb-basis"
                type="number"
                className="tabular-nums"
                value={params.fairValueOrCostBasis}
                onChange={(e) =>
                  setParams((prev) => ({
                    ...prev,
                    fairValueOrCostBasis: Number(e.target.value),
                  }))
                }
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="sb-rate"
                style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, marginBottom: 4 }}
              >
                {activePreset.rateLabel}
              </label>
              <input
                id="sb-rate"
                type="number"
                className="tabular-nums"
                value={params.ratioOrRate}
                onChange={(e) =>
                  setParams((prev) => ({ ...prev, ratioOrRate: Number(e.target.value) }))
                }
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                }}
              />
            </div>
          </div>

          {validationErr && (
            <div className="alert alert-error" role="alert" style={{ marginTop: 14 }}>
              <AlertCircle size={16} />
              <span>{validationErr}</span>
            </div>
          )}
        </aside>

        {/* Right Result Simulation */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {result && (
            <>
              <div className="card">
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
                  <h2 style={{ fontSize: '1.1rem' }}>{result.title}</h2>
                  <span
                    className={`badge tabular-nums ${
                      result.isBalanced ? 'badge-success' : 'badge-danger'
                    }`}
                  >
                    <Scale size={13} />
                    {result.isBalanced ? '借贷平衡 ✓' : '借贷不平'}（借 {result.debitTotal} / 贷{' '}
                    {result.creditTotal} 万元）
                  </span>
                </div>

                <p
                  style={{
                    fontSize: '0.92rem',
                    color: 'var(--color-text-muted)',
                    marginBottom: 14,
                  }}
                >
                  {result.summary}
                </p>

                <table className="journal-table" aria-label="会计分录推演表">
                  <thead>
                    <tr>
                      <th>方向</th>
                      <th>会计科目</th>
                      <th>金额（万元）</th>
                      <th>准则要点备注</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.entries.map((entry, idx) => (
                      <tr key={idx}>
                        <td>
                          <span
                            className={`badge ${
                              entry.direction === '借' ? 'badge-primary' : 'badge-accent'
                            }`}
                          >
                            {entry.direction}
                          </span>
                        </td>
                        <td
                          style={{
                            fontWeight: 600,
                            paddingLeft: entry.direction === '贷' ? 28 : 12,
                          }}
                        >
                          {entry.account}
                        </td>
                        <td className="tabular-nums" style={{ fontWeight: 600 }}>
                          {entry.amount.toFixed(2)}
                        </td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                          {entry.note ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Financial Statement Impact */}
              <div className="card">
                <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>对三大财务报表要素影响推演</h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: 12,
                  }}
                >
                  {result.impacts.map((imp, i) => (
                    <div
                      key={i}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--color-surface-muted)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {imp.statement}
                      </div>
                      <div style={{ fontWeight: 600, margin: '4px 0' }}>{imp.item}</div>
                      <div
                        className="tabular-nums"
                        style={{
                          fontWeight: 700,
                          color: imp.direction.startsWith('↑')
                            ? 'var(--color-success)'
                            : imp.direction.startsWith('↓')
                            ? 'var(--color-danger)'
                            : 'var(--color-text-muted)',
                        }}
                      >
                        {imp.direction} {imp.delta > 0 ? `${imp.delta} 万` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Intermediate vs CPA Lens */}
              <div
                className="card"
                style={{
                  background: 'var(--color-surface-paper)',
                  borderColor: '#e7e2d3',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                    color: 'var(--color-primary)',
                    fontWeight: 700,
                  }}
                >
                  <CheckCircle2 size={17} />
                  {examLens === 'intermediate'
                    ? '中级会计职称 · 核心考察深度'
                    : 'CPA 注册会计师 · 拔高考察深度'}
                </div>
                <p style={{ fontSize: '0.92rem', marginBottom: 10 }}>
                  {examLens === 'intermediate'
                    ? result.intermediateVsCpa.intermediate
                    : result.intermediateVsCpa.cpa}
                </p>
                <div className="alert alert-warn">
                  <span>
                    <strong>考场防坑警报：</strong>
                    {result.intermediateVsCpa.trapWarning}
                  </span>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
