import { useEffect, useState } from 'react';
import { getSubjectsByTrack, SUBJECTS } from '../data/subjects';
import { diagnoseMistake } from '../engine/variantGenerator';
import {
  AIConfig,
  ExamTrack,
  FaultTag,
  Question,
  UserProgressState,
} from '../types/domain';

export const STORAGE_KEY = 'qingheng_cpa_state_v1';

export function createInitialState(): UserProgressState {
  return {
    version: 1,
    track: 'intermediate',
    activeSubjectId: 'acc-mid',
    activeChapterId: 'acc-mid-ch1',
    masteredKpIds: [],
    bookmarkedKpIds: [],
    practiceHistory: [],
    mistakes: [],
    clozeRevealedIds: [],
    daysUntilExam: 45,
    aiConfig: {
      baseUrl: import.meta.env.VITE_DEFAULT_AI_BASE_URL ?? '',
      apiKey: '',
      model: 'gpt-4o-mini',
    },
  };
}

export function loadPersistedState(): { state: UserProgressState; storageError: string | null } {
  const fallback = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: fallback, storageError: null };
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    if (!parsed || parsed.version !== 1) {
      return { state: fallback, storageError: null };
    }
    return {
      state: {
        ...fallback,
        ...parsed,
        aiConfig: {
          ...fallback.aiConfig,
          ...(parsed.aiConfig ?? {}),
        },
      },
      storageError: null,
    };
  } catch {
    return {
      state: fallback,
      storageError: '本地学习档案读取异常，已自动为您恢复安全初始状态。',
    };
  }
}

export function useStudyStore() {
  const [{ state, storageError }, setLoaded] = useState(() => loadPersistedState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  const setState = (updater: (prev: UserProgressState) => UserProgressState) => {
    setLoaded((prev) => ({ ...prev, state: updater(prev.state) }));
  };

  const setTrack = (track: ExamTrack) => {
    const trackSubjects = getSubjectsByTrack(track);
    const firstSub = trackSubjects[0];
    setState((prev) => ({
      ...prev,
      track,
      activeSubjectId: firstSub?.id ?? prev.activeSubjectId,
      activeChapterId: firstSub?.chapters[0]?.id ?? prev.activeChapterId,
    }));
  };

  const setSubject = (subjectId: string) => {
    const sub = SUBJECTS.find((s) => s.id === subjectId);
    if (!sub) return;
    setState((prev) => ({
      ...prev,
      track: sub.track,
      activeSubjectId: sub.id,
      activeChapterId: sub.chapters[0]?.id ?? '',
    }));
  };

  const setChapter = (chapterId: string) => {
    setState((prev) => ({ ...prev, activeChapterId: chapterId }));
  };

  const toggleMasteredKp = (kpId: string) => {
    setState((prev) => {
      const exists = prev.masteredKpIds.includes(kpId);
      return {
        ...prev,
        masteredKpIds: exists
          ? prev.masteredKpIds.filter((id) => id !== kpId)
          : [...prev.masteredKpIds, kpId],
      };
    });
  };

  const toggleBookmarkKp = (kpId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedKpIds.includes(kpId);
      return {
        ...prev,
        bookmarkedKpIds: exists
          ? prev.bookmarkedKpIds.filter((id) => id !== kpId)
          : [...prev.bookmarkedKpIds, kpId],
      };
    });
  };

  const recordAttempt = (question: Question, userAnswerStr: string, isCorrect: boolean) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const nextHistory = [
        ...prev.practiceHistory,
        {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          questionId: question.id,
          subjectId: question.subjectId,
          chapterId: question.chapterId,
          correct: isCorrect,
          timestamp: now,
        },
      ];

      let nextMistakes = [...prev.mistakes];
      if (!isCorrect) {
        const diag = diagnoseMistake(question, userAnswerStr);
        const existingIdx = nextMistakes.findIndex((m) => m.questionId === question.id);
        if (existingIdx >= 0) {
          nextMistakes[existingIdx] = {
            ...nextMistakes[existingIdx],
            wrongCount: nextMistakes[existingIdx].wrongCount + 1,
            lastWrongAt: now,
            userWrongAnswer: userAnswerStr,
            diagnosis: diag.diagnosis,
            resolved: false,
          };
        } else {
          nextMistakes.unshift({
            questionId: question.id,
            wrongCount: 1,
            lastWrongAt: now,
            userWrongAnswer: userAnswerStr,
            faultTag: diag.faultTag,
            diagnosis: diag.diagnosis,
            resolved: false,
          });
        }
      }

      return {
        ...prev,
        practiceHistory: nextHistory,
        mistakes: nextMistakes,
      };
    });
  };

  const markMistakeResolved = (questionId: string, resolved: boolean) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) =>
        m.questionId === questionId ? { ...m, resolved } : m
      ),
    }));
  };

  const updateMistakeFaultTag = (questionId: string, faultTag: FaultTag) => {
    setState((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) =>
        m.questionId === questionId ? { ...m, faultTag } : m
      ),
    }));
  };

  const toggleCloze = (clozeId: string) => {
    setState((prev) => {
      const exists = prev.clozeRevealedIds.includes(clozeId);
      return {
        ...prev,
        clozeRevealedIds: exists
          ? prev.clozeRevealedIds.filter((id) => id !== clozeId)
          : [...prev.clozeRevealedIds, clozeId],
      };
    });
  };

  const updateAiConfig = (aiConfig: AIConfig) => {
    setState((prev) => ({ ...prev, aiConfig }));
  };

  const updateDaysUntilExam = (days: number) => {
    setState((prev) => ({ ...prev, daysUntilExam: Math.max(1, Math.min(365, days)) }));
  };

  const replaceState = (newState: UserProgressState) => {
    setLoaded({ state: newState, storageError: null });
  };

  const resetAllProgress = () => {
    setLoaded({ state: createInitialState(), storageError: null });
  };

  return {
    state,
    storageError,
    setTrack,
    setSubject,
    setChapter,
    toggleMasteredKp,
    toggleBookmarkKp,
    recordAttempt,
    markMistakeResolved,
    updateMistakeFaultTag,
    toggleCloze,
    updateAiConfig,
    updateDaysUntilExam,
    replaceState,
    resetAllProgress,
  };
}
