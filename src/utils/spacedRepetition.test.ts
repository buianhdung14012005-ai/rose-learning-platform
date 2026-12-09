import { describe, expect, it } from 'vitest';
import { calculateNextReview, isCardDue } from './spacedRepetition';
import { FLASHCARDS } from '../data/flashcards';
import { TOPICS } from '../data/topics';

const BASE_NOW = 1_700_000_000_000;

describe('ROSE Spaced Repetition Engine', () => {
  it('schedules new card intervals accurately for Again / Hard / Good / Easy', () => {
    const again = calculateNextReview(undefined, 'fruits-apple', 'again', BASE_NOW);
    expect(again.intervalMinutes).toBe(1);
    expect(again.status).toBe('learning');

    const hard = calculateNextReview(undefined, 'fruits-apple', 'hard', BASE_NOW);
    expect(hard.intervalMinutes).toBe(6);
    expect(hard.status).toBe('learning');

    const good = calculateNextReview(undefined, 'fruits-apple', 'good', BASE_NOW);
    expect(good.intervalMinutes).toBe(10);
    expect(good.status).toBe('learning');

    const easy = calculateNextReview(undefined, 'fruits-apple', 'easy', BASE_NOW);
    expect(easy.intervalDays).toBe(4);
    expect(easy.status).toBe('review'); // Must NOT jump to mastered after 1 answer
  });

  it('progresses scheduled cards 1d -> 3d -> 7d -> 15d -> 30d and requires multiple recalls for mastery', () => {
    // 1st review: Good (10m)
    let prog = calculateNextReview(undefined, 'fruits-apple', 'good', BASE_NOW);
    expect(prog.status).toBe('learning');

    // 2nd review: Good -> graduates to 1 day
    prog = calculateNextReview(prog, 'fruits-apple', 'good', BASE_NOW + 600_000);
    expect(prog.intervalDays).toBe(1);
    expect(prog.status).toBe('review');

    // 3rd review: Good -> 3 days
    prog = calculateNextReview(prog, 'fruits-apple', 'good', BASE_NOW + 86_400_000);
    expect(prog.intervalDays).toBe(3);
    expect(prog.status).toBe('review');

    // 4th review: Easy -> 15 days + >=3 consecutive correct -> mastered
    prog = calculateNextReview(prog, 'fruits-apple', 'easy', BASE_NOW + 4 * 86_400_000);
    expect(prog.intervalDays).toBe(15);
    expect(prog.status).toBe('mastered');

    // If user clicks Again on a mastered card, reset to learning (10 minutes)
    const lapsed = calculateNextReview(prog, 'fruits-apple', 'again', BASE_NOW + 20 * 86_400_000);
    expect(lapsed.intervalMinutes).toBe(10);
    expect(lapsed.intervalDays).toBe(0);
    expect(lapsed.status).toBe('learning');
    expect(lapsed.consecutiveCorrect).toBe(0);
  });

  it('detects due cards accurately', () => {
    const prog = calculateNextReview(undefined, 'fruits-apple', 'again', BASE_NOW);
    expect(isCardDue(prog, BASE_NOW + 30_000)).toBe(false);
    expect(isCardDue(prog, BASE_NOW + 60_000)).toBe(true);
  });
});

describe('ROSE Curriculum Data Integrity', () => {
  it('has at least 24 unique flashcards across at least 8 topics with complete bilingual & Parent Guide fields', () => {
    expect(TOPICS.length).toBeGreaterThanOrEqual(8);
    expect(FLASHCARDS.length).toBeGreaterThanOrEqual(24);

    const ids = new Set(FLASHCARDS.map((c) => c.id));
    expect(ids.size).toBe(FLASHCARDS.length);

    for (const card of FLASHCARDS) {
      expect(card.word_en.trim().length).toBeGreaterThan(0);
      expect(card.word_zh.trim().length).toBeGreaterThan(0);
      expect(card.pinyin.trim().length).toBeGreaterThan(0);
      expect(card.meaning_vi.trim().length).toBeGreaterThan(0);
      expect(card.example_en.trim().length).toBeGreaterThan(0);
      expect(card.example_zh.trim().length).toBeGreaterThan(0);
      expect(card.example_pinyin.trim().length).toBeGreaterThan(0);
      expect(card.dialogue.length).toBeGreaterThanOrEqual(2);
      expect(card.parentGuide.steps.length).toBeGreaterThanOrEqual(4);
      expect(card.parentGuide.whatChildLearns.length).toBeGreaterThan(10);
    }
  });
});
