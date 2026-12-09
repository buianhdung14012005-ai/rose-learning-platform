export type ThemeId = 'pastel-pink' | 'pastel-sky-blue';

export type LearningLanguage = 'en' | 'zh';

export type AgeGroup = '6-7' | '8-9' | '10-11';

export type CardLevel = 'starter' | 'beginner' | 'elementary';

export type CardStatus = 'new' | 'learning' | 'review' | 'mastered';

export type DifficultyRating = 'again' | 'hard' | 'good' | 'easy';

export interface DialogueTurn {
  speaker: string;
  en: string;
  zh: string;
  pinyin: string;
  vi: string;
}

export interface ParentGuideContent {
  whatChildLearns: string;
  goal: string;
  steps: string[];
  practiceTogether: string[];
  checkMemory: string[];
  parentTips: string[];
}

export interface CardPracticeData {
  fillBlankEn: {
    sentenceWithBlank: string;
    answer: string;
    hintVi: string;
  };
  fillBlankZh: {
    sentenceWithBlank: string;
    pinyinWithBlank: string;
    answer: string;
    answerPinyin: string;
    hintVi: string;
  };
  situationVi: string;
  situationDistractorsEn: string[];
  situationDistractorsZh: { zh: string; pinyin: string; vi: string }[];
}

export interface Flashcard {
  id: string;
  topic: string;
  level: CardLevel;
  word_en: string;
  word_zh: string;
  pinyin: string;
  meaning_vi: string;
  pronunciation_tip_vi: string;
  example_en: string;
  example_zh: string;
  example_pinyin: string;
  example_vi: string;
  context_vi: string;
  dialogue: DialogueTurn[];
  image: string; // semantic SVG illustration key (not a fake URL)
  audio: {
    source: 'web-speech-fallback';
    note_vi: string;
  };
  tags: string[];
  parentGuide: ParentGuideContent;
  practice: CardPracticeData;
}

export interface Topic {
  id: string;
  name_en: string;
  name_zh: string;
  pinyin: string;
  name_vi: string;
  description_vi: string;
  level: CardLevel;
  illustrationKey: string;
  accentTint: string;
}

export interface ParentUser {
  uid: string;
  email: string | null;
  phoneNumber: string | null;
  displayName: string | null;
  provider: 'google' | 'phone';
  createdAt: number;
  updatedAt: number;
}

export interface ChildProfile {
  id: string;
  nickname: string;
  ageGroup: AgeGroup;
  preferredTheme: ThemeId;
  learningLanguages: LearningLanguage[];
  createdAt: number;
  updatedAt: number;
}

export interface CardProgress {
  cardId: string;
  status: CardStatus;
  intervalMinutes: number;
  intervalDays: number;
  reviewCount: number;
  correctCount: number;
  incorrectCount: number;
  consecutiveCorrect: number;
  lastReviewedAt: number;
  nextReviewAt: number;
  difficultyRating: DifficultyRating;
  updatedAt: number;
}

export type PracticeActivityType =
  | 'flashcard-review'
  | 'multiple-choice'
  | 'match-image'
  | 'listen-choose'
  | 'image-recall'
  | 'fill-blank'
  | 'sentence-order'
  | 'situation-choice'
  | 'dialogue-practice'
  | 'mixed-practice';

export interface LearningActivity {
  id: string;
  activityType: PracticeActivityType;
  topicId: string;
  language: LearningLanguage | 'both';
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  completedAt: number;
}

export interface UserPreferences {
  theme: ThemeId;
  soundEnabled: boolean;
  preferredLanguage: LearningLanguage;
  speechRate: number;
  updatedAt: number;
}

export type SyncState =
  | 'local-only'
  | 'loading'
  | 'synced'
  | 'syncing'
  | 'offline-queued'
  | 'error';
