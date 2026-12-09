import type { CardProgress, Flashcard, LearningActivity, Topic } from '../types';
import { isCardDue } from './spacedRepetition';

export interface ChildLearningSummary {
  totalCards: number;
  learnedCount: number;
  dueCount: number;
  learningCount: number;
  masteredCount: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalActivities: number;
  lastActiveAt: number | null;
  completedTopics: Topic[];
  topicProgress: {
    topic: Topic;
    total: number;
    learned: number;
    mastered: number;
    percent: number;
  }[];
  weakCards: {
    card: Flashcard;
    progress: CardProgress;
    accuracy: number;
  }[];
  dueCards: {
    card: Flashcard;
    progress: CardProgress;
  }[];
  ruleBasedSuggestionVi: string;
}

/**
 * Pure rule-based progress analytics (MVP Stage 1).
 * Never fabricates statistics for new profiles.
 */
export function buildChildLearningSummary(
  cards: Flashcard[],
  topics: Topic[],
  progressMap: Record<string, CardProgress>,
  activities: LearningActivity[],
  now: number = Date.now(),
): ChildLearningSummary {
  const progressList = Object.values(progressMap);
  const learnedCount = progressList.filter((p) => p.status !== 'new').length;
  const dueCards = cards
    .filter((c) => isCardDue(progressMap[c.id], now))
    .map((card) => ({ card, progress: progressMap[card.id] }))
    .sort((a, b) => a.progress.nextReviewAt - b.progress.nextReviewAt);

  const learningCount = progressList.filter((p) => p.status === 'learning').length;
  const masteredCount = progressList.filter((p) => p.status === 'mastered').length;

  let totalCorrect = 0;
  let totalIncorrect = 0;
  let lastActiveAt: number | null = null;

  for (const p of progressList) {
    totalCorrect += p.correctCount;
    totalIncorrect += p.incorrectCount;
    if (p.lastReviewedAt && (!lastActiveAt || p.lastReviewedAt > lastActiveAt)) {
      lastActiveAt = p.lastReviewedAt;
    }
  }
  for (const act of activities) {
    if (act.completedAt && (!lastActiveAt || act.completedAt > lastActiveAt)) {
      lastActiveAt = act.completedAt;
    }
  }

  const topicProgress = topics.map((topic) => {
    const topicCards = cards.filter((c) => c.topic === topic.id);
    const learned = topicCards.filter(
      (c) => progressMap[c.id] && progressMap[c.id].status !== 'new',
    ).length;
    const mastered = topicCards.filter((c) => progressMap[c.id]?.status === 'mastered').length;
    const percent = topicCards.length > 0 ? Math.round((learned / topicCards.length) * 100) : 0;
    return {
      topic,
      total: topicCards.length,
      learned,
      mastered,
      percent,
    };
  });

  const completedTopics = topicProgress
    .filter((tp) => tp.total > 0 && tp.learned === tp.total)
    .map((tp) => tp.topic);

  const weakCards = cards
    .filter((card) => {
      const p = progressMap[card.id];
      return p && (p.incorrectCount > 0 || p.difficultyRating === 'again' || p.difficultyRating === 'hard');
    })
    .map((card) => {
      const progress = progressMap[card.id];
      const total = progress.correctCount + progress.incorrectCount;
      const accuracy = total > 0 ? Math.round((progress.correctCount / total) * 100) : 0;
      return { card, progress, accuracy };
    })
    .sort((a, b) => b.progress.incorrectCount - a.progress.incorrectCount || a.accuracy - b.accuracy);

  let ruleBasedSuggestionVi =
    'Chưa có dữ liệu học tập. Ba mẹ hãy cùng con chọn một chủ đề quen thuộc như “Trái cây” hoặc “Gia đình” và học 2–3 thẻ đầu tiên nhé.';

  if (dueCards.length > 0) {
    ruleBasedSuggestionVi = `Hôm nay có ${dueCards.length} thẻ đến hạn ôn tập. Ba mẹ nên cho con ôn lại những thẻ này trước (chỉ mất 3–5 phút) để giữ trí nhớ bền hơn.`;
  } else if (weakCards.length > 0) {
    const topWeak = weakCards[0].card;
    ruleBasedSuggestionVi = `Con đang cần luyện thêm từ “${topWeak.word_en} / ${topWeak.word_zh} (${topWeak.meaning_vi})”. Ba mẹ có thể bấm loa cho con nghe và chơi trò chỉ hình đoán từ.`;
  } else if (learnedCount > 0) {
    ruleBasedSuggestionVi =
      'Con đang giữ nhịp học rất tốt và không có thẻ trễ hạn. Hôm nay ba mẹ có thể cùng con khám phá thêm 1–2 thẻ mới hoặc làm một bài luyện tập ngắn.';
  }

  return {
    totalCards: cards.length,
    learnedCount,
    dueCount: dueCards.length,
    learningCount,
    masteredCount,
    totalCorrect,
    totalIncorrect,
    totalActivities: activities.length,
    lastActiveAt,
    completedTopics,
    topicProgress,
    weakCards,
    dueCards,
    ruleBasedSuggestionVi,
  };
}
