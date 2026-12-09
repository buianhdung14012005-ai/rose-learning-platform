import type { Flashcard } from '../types';
import { FLASHCARDS_PART_1 } from './flashcardsPart1';
import { FLASHCARDS_PART_2 } from './flashcardsPart2';

export const FLASHCARDS: Flashcard[] = [...FLASHCARDS_PART_1, ...FLASHCARDS_PART_2];

export function getCardById(cardId: string): Flashcard | undefined {
  return FLASHCARDS.find((card) => card.id === cardId);
}

export function getCardsByTopic(topicId: string): Flashcard[] {
  return FLASHCARDS.filter((card) => card.topic === topicId);
}
