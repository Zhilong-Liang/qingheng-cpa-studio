import { UserProgressState } from '../types/domain';

export function exportUserArchive(state: UserProgressState): string {
  // Never export sensitive user API keys in plain backup if user prefers safety,
  // or strip apiKey cleanly while preserving baseUrl/model.
  const safeCopy: UserProgressState = {
    ...state,
    aiConfig: {
      ...state.aiConfig,
      apiKey: '',
    },
  };
  return JSON.stringify(safeCopy, null, 2);
}

export function parseAndValidateArchive(
  rawJson: string,
  fallback: UserProgressState
): { ok: true; data: UserProgressState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: '档案格式校验失败：文件不是有效的 JSON 格式。' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: '档案格式校验失败：根节点必须是对象。' };
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.version !== 1) {
    return { ok: false, error: '档案格式校验失败：不支持的版本号或缺少 version 字段。' };
  }

  if (obj.track !== 'intermediate' && obj.track !== 'cpa') {
    return { ok: false, error: '档案格式校验失败：exam track 字段无效。' };
  }

  if (
    !Array.isArray(obj.masteredKpIds) ||
    !Array.isArray(obj.bookmarkedKpIds) ||
    !Array.isArray(obj.practiceHistory) ||
    !Array.isArray(obj.mistakes)
  ) {
    return { ok: false, error: '档案格式校验失败：缺少必要的学习记录数组字段。' };
  }

  const merged: UserProgressState = {
    ...fallback,
    version: 1,
    track: obj.track,
    activeSubjectId:
      typeof obj.activeSubjectId === 'string'
        ? obj.activeSubjectId
        : fallback.activeSubjectId,
    activeChapterId:
      typeof obj.activeChapterId === 'string'
        ? obj.activeChapterId
        : fallback.activeChapterId,
    masteredKpIds: obj.masteredKpIds.filter((x): x is string => typeof x === 'string'),
    bookmarkedKpIds: obj.bookmarkedKpIds.filter((x): x is string => typeof x === 'string'),
    practiceHistory: obj.practiceHistory,
    mistakes: obj.mistakes,
    clozeRevealedIds: Array.isArray(obj.clozeRevealedIds)
      ? obj.clozeRevealedIds.filter((x): x is string => typeof x === 'string')
      : [],
    daysUntilExam:
      typeof obj.daysUntilExam === 'number' && obj.daysUntilExam > 0
        ? obj.daysUntilExam
        : fallback.daysUntilExam,
    aiConfig: fallback.aiConfig,
  };

  return { ok: true, data: merged };
}
