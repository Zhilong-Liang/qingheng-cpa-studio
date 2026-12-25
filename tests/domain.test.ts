import { describe, expect, it, vi } from 'vitest';
import { QUESTIONS } from '../src/data/questions';
import { buildLocalTutorAnswer, callOptionalBYOKTutor } from '../src/engine/aiTutor';
import {
  computeJournalSandbox,
  SandboxScenarioId,
  validateSandboxParams,
} from '../src/engine/journalSandbox';
import { computeAnalyticsSnapshot } from '../src/engine/studyPlanner';
import { diagnoseMistake, generateVariantQuestion } from '../src/engine/variantGenerator';
import { createInitialState } from '../src/store/useStudyStore';
import { exportUserArchive, parseAndValidateArchive } from '../src/utils/archive';

describe('AI Journal Sandbox Engine (FR-008 & NFR-003)', () => {
  const scenarios: SandboxScenarioId[] = [
    'equity-method-initial',
    'fvoci-equity-lifecycle',
    'vat-deemed-sale',
    'revenue-returnable-sale',
  ];

  it('maintains strict debit === credit balance across all scenarios', () => {
    for (const scenarioId of scenarios) {
      const res = computeJournalSandbox({
        scenarioId,
        costOrPrice: 850,
        fairValueOrCostBasis: 3000,
        ratioOrRate: 30,
      });
      expect(res.isBalanced).toBe(true);
      expect(res.debitTotal).toBeCloseTo(res.creditTotal, 2);
      expect(res.entries.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('switches between negative goodwill (营业外收入) and positive goodwill correctly', () => {
    const negGoodwill = computeJournalSandbox({
      scenarioId: 'equity-method-initial',
      costOrPrice: 820,
      fairValueOrCostBasis: 3000,
      ratioOrRate: 30,
    });
    expect(negGoodwill.entries.some((e) => e.account.includes('营业外收入') && e.amount === 80)).toBe(
      true
    );

    const posGoodwill = computeJournalSandbox({
      scenarioId: 'equity-method-initial',
      costOrPrice: 1100,
      fairValueOrCostBasis: 3000,
      ratioOrRate: 30,
    });
    expect(posGoodwill.entries.some((e) => e.account.includes('营业外收入'))).toBe(false);
    expect(posGoodwill.entries[0].amount).toBe(1100);
  });

  it('rejects invalid numeric parameters gracefully', () => {
    expect(
      validateSandboxParams({
        scenarioId: 'vat-deemed-sale',
        costOrPrice: -10,
        fairValueOrCostBasis: 50,
        ratioOrRate: 13,
      })
    ).toBeTruthy();

    expect(
      validateSandboxParams({
        scenarioId: 'vat-deemed-sale',
        costOrPrice: 100,
        fairValueOrCostBasis: 50,
        ratioOrRate: 120,
      })
    ).toBeTruthy();
  });
});

describe('AI Tutor & BYOK Graceful Fallback (FR-004)', () => {
  it('generates structured local tutoring responses with standard basis and mnemonic', () => {
    const ans = buildLocalTutorAnswer('为什么负商誉计入营业外收入？', {
      subjectName: '中级会计实务',
      chapterTitle: '长期股权投资',
      kpTitle: '权益法下初始投资成本的调整',
    });
    expect(ans.conclusion).toContain('营业外收入');
    expect(ans.basis).toContain('企业会计准则');
    expect(ans.mnemonic).toBeTruthy();
  });

  it('falls back cleanly when BYOK endpoint fails or returns HTTP error', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 401 }));

    const result = await callOptionalBYOKTutor(
      '讲解视同销售',
      { subjectName: '税法', chapterTitle: '增值税' },
      { baseUrl: 'https://invalid.example.com/v1', apiKey: 'bad-key', model: 'gpt-4o-mini' }
    );

    expect(result.usedFallback).toBe(true);
    expect(result.fallbackReason).toContain('401');
    fetchSpy.mockRestore();
  });
});

describe('Mistake Diagnosis & Variant Generator (FR-007)', () => {
  it('diagnoses specific wrong options and creates solvable variant questions', () => {
    const q = QUESTIONS.find((x) => x.id === 'q-acc-1')!;
    const diag = diagnoseMistake(q, 'A');
    expect(diag.diagnosis).toContain('900 万');

    const variant = generateVariantQuestion(q);
    expect(variant.options.length).toBe(4);
    expect(variant.options.some((o) => o.key === variant.answer)).toBe(true);
  });
});

describe('Analytics & Archive Validation (FR-009 & FR-011)', () => {
  it('never produces NaN when initial progress is empty', () => {
    const state = createInitialState();
    const snap = computeAnalyticsSnapshot(state);
    expect(snap.overallMasteryRate).toBe(0);
    expect(snap.overallAccuracyRate).toBe(0);
    expect(Number.isNaN(snap.overallAccuracyRate)).toBe(false);
    expect(snap.sprintPlan.length).toBeGreaterThan(0);
  });

  it('rejects corrupted JSON and safely imports valid backups without leaking apiKey', () => {
    const state = createInitialState();
    state.aiConfig.apiKey = 'secret-test-key';
    const exported = exportUserArchive(state);
    expect(exported).not.toContain('secret-test-key');

    const badJson = parseAndValidateArchive('{broken json', state);
    expect(badJson.ok).toBe(false);

    const wrongVersion = parseAndValidateArchive('{"version": 99}', state);
    expect(wrongVersion.ok).toBe(false);

    const validImport = parseAndValidateArchive(exported, state);
    expect(validImport.ok).toBe(true);
  });
});
