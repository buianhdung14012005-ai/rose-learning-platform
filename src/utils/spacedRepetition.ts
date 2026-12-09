import type { CardProgress, CardStatus, DifficultyRating } from '../types';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export interface SrsSchedulePreview {
  rating: DifficultyRating;
  labelVi: string;
  descriptionVi: string;
  nextIntervalTextVi: string;
  intervalMinutes: number;
  intervalDays: number;
  nextStatus: CardStatus;
}

/**
 * Compute next spaced repetition schedule using ROSE MVP experimental intervals (Section X.3):
 *
 * New card (or learning card with 0 day interval):
 * - Again: 1 minute
 * - Hard: 6 minutes
 * - Good: 10 minutes (subsequent Good graduates to 1 day)
 * - Easy: 4 days
 *
 * Scheduled card (>= 1 day):
 * - 1 day  -> Again: 10 min | Hard: 1 day  | Good: 3 days  | Easy: 7 days
 * - 3 days -> Again: 10 min | Hard: 3 days | Good: 7 days  | Easy: 15 days
 * - 7 days -> Again: 10 min | Hard: 7 days | Good: 15 days | Easy: 30 days
 * - 15+ d  -> Again: 10 min | Hard: 15 d   | Good: 30 days | Easy: 30 days
 *
 * Mastery rule: never move to 'mastered' after a single correct answer.
 * Requires >= 3 reviews, >= 3 consecutive correct answers, and interval >= 15 days.
 */
export function calculateNextReview(
  existing: CardProgress | undefined,
  cardId: string,
  rating: DifficultyRating,
  now: number = Date.now(),
): CardProgress {
  const prevReviews = existing?.reviewCount ?? 0;
  const prevCorrect = existing?.correctCount ?? 0;
  const prevIncorrect = existing?.incorrectCount ?? 0;
  const prevConsecutive = existing?.consecutiveCorrect ?? 0;
  const currentDays = existing?.intervalDays ?? 0;
  const isNew = !existing || existing.status === 'new';

  const isCorrect = rating !== 'again';
  const reviewCount = prevReviews + 1;
  const correctCount = prevCorrect + (isCorrect ? 1 : 0);
  const incorrectCount = prevIncorrect + (isCorrect ? 0 : 1);
  const consecutiveCorrect = isCorrect ? prevConsecutive + 1 : 0;

  let intervalMinutes = 10;
  let intervalDays = 0;

  if (isNew) {
    switch (rating) {
      case 'again':
        intervalMinutes = 1;
        intervalDays = 0;
        break;
      case 'hard':
        intervalMinutes = 6;
        intervalDays = 0;
        break;
      case 'good':
        intervalMinutes = 10;
        intervalDays = 0;
        break;
      case 'easy':
        intervalDays = 4;
        intervalMinutes = 4 * 24 * 60;
        break;
    }
  } else if (currentDays < 1) {
    // Card is in short-term learning steps (< 1 day)
    switch (rating) {
      case 'again':
        intervalMinutes = 1;
        intervalDays = 0;
        break;
      case 'hard':
        intervalMinutes = 6;
        intervalDays = 0;
        break;
      case 'good':
        intervalDays = 1;
        intervalMinutes = 24 * 60;
        break;
      case 'easy':
        intervalDays = 4;
        intervalMinutes = 4 * 24 * 60;
        break;
    }
  } else {
    // Scheduled card (>= 1 day)
    if (rating === 'again') {
      intervalMinutes = 10;
      intervalDays = 0;
    } else if (currentDays <= 1) {
      intervalDays = rating === 'hard' ? 1 : rating === 'good' ? 3 : 7;
      intervalMinutes = intervalDays * 24 * 60;
    } else if (currentDays <= 3) {
      intervalDays = rating === 'hard' ? 3 : rating === 'good' ? 7 : 15;
      intervalMinutes = intervalDays * 24 * 60;
    } else if (currentDays <= 7) {
      intervalDays = rating === 'hard' ? 7 : rating === 'good' ? 15 : 30;
      intervalMinutes = intervalDays * 24 * 60;
    } else {
      // 15+ days (capped at 30 days)
      intervalDays = rating === 'hard' ? 15 : 30;
      intervalMinutes = intervalDays * 24 * 60;
    }
  }

  let status: CardStatus;
  if (!isCorrect || intervalDays < 1) {
    status = 'learning';
  } else if (intervalDays >= 15 && consecutiveCorrect >= 3 && reviewCount >= 3) {
    status = 'mastered';
  } else {
    status = 'review';
  }

  const nextReviewAt =
    intervalDays >= 1 ? now + intervalDays * DAY_MS : now + intervalMinutes * MINUTE_MS;

  return {
    cardId,
    status,
    intervalMinutes,
    intervalDays,
    reviewCount,
    correctCount,
    incorrectCount,
    consecutiveCorrect,
    lastReviewedAt: now,
    nextReviewAt,
    difficultyRating: rating,
    updatedAt: now,
  };
}

export function isCardDue(progress: CardProgress | undefined, now: number = Date.now()): boolean {
  if (!progress || progress.status === 'new') return false;
  return progress.nextReviewAt <= now;
}

export function formatIntervalVi(intervalMinutes: number, intervalDays: number): string {
  if (intervalDays >= 1) {
    return `${intervalDays} ngày`;
  }
  return `${intervalMinutes} phút`;
}

export function formatNextReviewRelativeVi(nextReviewAt: number, now: number = Date.now()): string {
  const diff = nextReviewAt - now;
  if (diff <= 0) return 'Đến hạn ôn ngay';
  const mins = Math.ceil(diff / MINUTE_MS);
  if (mins < 60) return `Sau ${mins} phút`;
  const hours = Math.ceil(mins / 60);
  if (hours < 24) return `Sau ${hours} giờ`;
  const days = Math.ceil(diff / DAY_MS);
  return `Sau ${days} ngày`;
}

export function getRatingPreviews(
  existing: CardProgress | undefined,
  cardId: string,
  now: number = Date.now(),
): SrsSchedulePreview[] {
  const meta: { rating: DifficultyRating; labelVi: string; descriptionVi: string }[] = [
    {
      rating: 'again',
      labelVi: 'Again – Chưa nhớ',
      descriptionVi: 'Con quên hoặc trả lời nhầm, xem lại sớm nhé',
    },
    {
      rating: 'hard',
      labelVi: 'Hard – Nhớ hơi khó',
      descriptionVi: 'Con cần gợi ý hoặc suy nghĩ lâu',
    },
    {
      rating: 'good',
      labelVi: 'Good – Nhớ đúng',
      descriptionVi: 'Con nhớ chính xác sau khi suy nghĩ',
    },
    {
      rating: 'easy',
      labelVi: 'Easy – Nhớ rất nhanh',
      descriptionVi: 'Con trả lời ngay và thật tự tin',
    },
  ];

  return meta.map((item) => {
    const next = calculateNextReview(existing, cardId, item.rating, now);
    return {
      ...item,
      nextIntervalTextVi: formatIntervalVi(next.intervalMinutes, next.intervalDays),
      intervalMinutes: next.intervalMinutes,
      intervalDays: next.intervalDays,
      nextStatus: next.status,
    };
  });
}

export function getCardStatusLabelVi(status: CardStatus): string {
  switch (status) {
    case 'new':
      return 'Chưa học';
    case 'learning':
      return 'Đang học';
    case 'review':
      return 'Đang ôn tập';
    case 'mastered':
      return 'Đã ghi nhớ ổn định';
  }
}
