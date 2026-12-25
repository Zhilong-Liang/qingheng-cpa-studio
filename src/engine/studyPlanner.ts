import { QUESTIONS } from '../data/questions';
import { SUBJECTS } from '../data/subjects';
import { FaultTag, Subject, UserProgressState } from '../types/domain';

export interface SubjectMasteryStat {
  subjectId: string;
  subjectName: string;
  shortName: string;
  accentHex: string;
  totalKps: number;
  masteredKps: number;
  masteryRate: number;
  accuracyRate: number;
  attemptCount: number;
  openMistakes: number;
}

export interface SprintTask {
  id: string;
  priority: '高优急救' | '巩固提升' | '保持手感';
  title: string;
  reason: string;
  durationMinutes: number;
  targetTab: 'textbook' | 'practice' | 'mistakes' | 'sandbox';
  subjectId: string;
  chapterId?: string;
}

export interface AnalyticsSnapshot {
  overallMasteryRate: number;
  overallAccuracyRate: number;
  totalMasteredKps: number;
  totalKps: number;
  totalAttempts: number;
  openMistakeCount: number;
  subjectStats: SubjectMasteryStat[];
  faultBreakdown: Array<{ tag: FaultTag; count: number }>;
  sprintPlan: SprintTask[];
}

export function computeAnalyticsSnapshot(state: UserProgressState): AnalyticsSnapshot {
  const trackSubjects: Subject[] = SUBJECTS.filter((s) => s.track === state.track);
  const questionById = new Map(QUESTIONS.map((q) => [q.id, q]));

  const subjectStats: SubjectMasteryStat[] = trackSubjects.map((sub) => {
    const allKpIds = sub.chapters.flatMap((c) => c.keyPoints.map((k) => k.id));
    const masteredCount = allKpIds.filter((id) => state.masteredKpIds.includes(id)).length;
    const totalKps = allKpIds.length;
    const masteryRate = totalKps === 0 ? 0 : Math.round((masteredCount / totalKps) * 100);

    const subAttempts = state.practiceHistory.filter((a) => a.subjectId === sub.id);
    const correctCount = subAttempts.filter((a) => a.correct).length;
    const accuracyRate =
      subAttempts.length === 0 ? 0 : Math.round((correctCount / subAttempts.length) * 100);

    const openMistakes = state.mistakes.filter((m) => {
      if (m.resolved) return false;
      const q = questionById.get(m.questionId);
      return q?.subjectId === sub.id;
    }).length;

    return {
      subjectId: sub.id,
      subjectName: sub.name,
      shortName: sub.shortName,
      accentHex: sub.accentHex,
      totalKps,
      masteredKps: masteredCount,
      masteryRate,
      accuracyRate,
      attemptCount: subAttempts.length,
      openMistakes,
    };
  });

  const totalKps = subjectStats.reduce((s, x) => s + x.totalKps, 0);
  const totalMasteredKps = subjectStats.reduce((s, x) => s + x.masteredKps, 0);
  const overallMasteryRate = totalKps === 0 ? 0 : Math.round((totalMasteredKps / totalKps) * 100);

  const trackSubjectIds = new Set(trackSubjects.map((s) => s.id));
  const trackAttempts = state.practiceHistory.filter((a) => trackSubjectIds.has(a.subjectId));
  const totalAttempts = trackAttempts.length;
  const correctAttempts = trackAttempts.filter((a) => a.correct).length;
  const overallAccuracyRate =
    totalAttempts === 0 ? 0 : Math.round((correctAttempts / totalAttempts) * 100);

  const openMistakes = state.mistakes.filter((m) => !m.resolved);

  // Fault breakdown
  const faultMap = new Map<FaultTag, number>();
  for (const m of openMistakes) {
    faultMap.set(m.faultTag, (faultMap.get(m.faultTag) ?? 0) + 1);
  }
  const faultBreakdown = Array.from(faultMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count);

  // AI 30-Minute Sprint Plan
  const sprintPlan: SprintTask[] = [];
  if (openMistakes.length > 0) {
    sprintPlan.push({
      id: 'sprint-mistakes',
      priority: '高优急救',
      title: `消灭 ${openMistakes.length} 道待复习错题与 AI 变式巩固`,
      reason: faultBreakdown[0]
        ? `当前最高频病因为「${faultBreakdown[0].tag}」，先堵漏再刷题提分最快。`
        : '存在未攻克错题，优先重做形成闭环。',
      durationMinutes: 10,
      targetTab: 'mistakes',
      subjectId: state.activeSubjectId,
    });
  }

  const weakestSubject = [...subjectStats].sort((a, b) => a.masteryRate - b.masteryRate)[0];
  if (weakestSubject) {
    const subjObj = trackSubjects.find((s) => s.id === weakestSubject.subjectId);
    const firstChapter = subjObj?.chapters[0];
    sprintPlan.push({
      id: 'sprint-weak-textbook',
      priority: weakestSubject.masteryRate < 50 ? '高优急救' : '巩固提升',
      title: `精读《${weakestSubject.shortName}》高频章节课本导学`,
      reason: `该科当前考点掌握率 ${weakestSubject.masteryRate}%，点击课本琥珀色标注段落可快速抓出题陷阱。`,
      durationMinutes: 12,
      targetTab: 'textbook',
      subjectId: weakestSubject.subjectId,
      chapterId: firstChapter?.id,
    });
  }

  sprintPlan.push({
    id: 'sprint-sandbox',
    priority: '保持手感',
    title: '分录实验室 8 分钟账务推演与平衡校验',
    reason: `距考试还有 ${state.daysUntilExam} 天，用动态调参巩固分录对资产负债表/利润表的影响方向。`,
    durationMinutes: 8,
    targetTab: 'sandbox',
    subjectId: state.activeSubjectId,
  });

  return {
    overallMasteryRate,
    overallAccuracyRate,
    totalMasteredKps,
    totalKps,
    totalAttempts,
    openMistakeCount: openMistakes.length,
    subjectStats,
    faultBreakdown,
    sprintPlan,
  };
}
