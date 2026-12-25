export type ExamTrack = 'intermediate' | 'cpa';

export type QuestionType = 'single' | 'multiple' | 'judge' | 'journal';

export type FaultTag =
  | '概念混淆'
  | '分录借贷错'
  | '公式记忆错'
  | '税率或年限错'
  | '审题遗漏条件';

export interface KnowledgePoint {
  id: string;
  title: string;
  stars: 1 | 2 | 3;
  estimatedMinutes: number;
  summary: string;
  examTips: string;
  intermediateVsCpa?: {
    intermediate: string;
    cpa: string;
    keyDiff: string;
  };
}

export interface TextbookAnnotation {
  kpId: string;
  title: string;
  stars: 1 | 2 | 3;
  questionTypes: string[];
  examAngles: string[];
  traps: string[];
  sampleQuestionId: string;
}

export interface TextbookSegment {
  id: string;
  text: string;
  isFormulaOrRule?: boolean;
  annotation?: TextbookAnnotation;
}

export interface TextbookSection {
  id: string;
  heading: string;
  subtitle?: string;
  segments: TextbookSegment[];
}

export interface Chapter {
  id: string;
  subjectId: string;
  order: number;
  title: string;
  weightPercent: number;
  difficulty: '基础' | '核心' | '攻坚';
  keyPoints: KnowledgePoint[];
  textbookSections: TextbookSection[];
}

export interface Subject {
  id: string;
  track: ExamTrack;
  name: string;
  shortName: string;
  accentHex: string;
  examMinutes: number;
  passScore: number;
  totalScore: number;
  tagline: string;
  chapters: Chapter[];
}

export interface JournalLineInput {
  direction: '借' | '贷';
  account: string;
  amount: string;
}

export interface JournalEntryLine {
  direction: '借' | '贷';
  account: string;
  amount: number;
  note?: string;
}

export interface QuestionOption {
  key: string;
  text: string;
}

export interface Question {
  id: string;
  subjectId: string;
  chapterId: string;
  kpId: string;
  textbookSegmentId?: string;
  type: QuestionType;
  difficulty: '基础' | '进阶' | '真题难度';
  yearTag?: string;
  stem: string;
  options?: QuestionOption[];
  answer: string | string[]; // single/judge: 'A' | 'T', multiple: ['A','C'], journal: serialized key
  journalExpected?: JournalEntryLine[];
  explanation: string;
  defaultFaultTag: FaultTag;
  optionDiagnostics?: Record<string, string>;
  variantTemplate?: {
    factorLabel: string;
    baseAmount: number;
    altAmount: number;
    stemPattern: string;
    explanationPattern: string;
  };
}

export interface MistakeRecord {
  questionId: string;
  wrongCount: number;
  lastWrongAt: string;
  userWrongAnswer: string;
  faultTag: FaultTag;
  diagnosis: string;
  resolved: boolean;
}

export interface PracticeAttempt {
  id: string;
  questionId: string;
  subjectId: string;
  chapterId: string;
  correct: boolean;
  timestamp: string;
}

export interface MnemonicCard {
  id: string;
  subjectId: string;
  track: ExamTrack;
  title: string;
  mnemonic: string;
  ruleParts: Array<{ text: string; cloze?: boolean }>;
  examTip: string;
}

export interface AIConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  structured?: {
    conclusion: string;
    basis: string;
    analogy: string;
    mnemonic?: string;
  };
  contextLabel?: string;
  fallbackNotice?: string;
  timestamp: string;
}

export interface UserProgressState {
  version: 1;
  track: ExamTrack;
  activeSubjectId: string;
  activeChapterId: string;
  masteredKpIds: string[];
  bookmarkedKpIds: string[];
  practiceHistory: PracticeAttempt[];
  mistakes: MistakeRecord[];
  clozeRevealedIds: string[];
  daysUntilExam: number;
  aiConfig: AIConfig;
}

export type ActiveTab =
  | 'overview'
  | 'textbook'
  | 'practice'
  | 'mistakes'
  | 'sandbox'
  | 'analytics';
