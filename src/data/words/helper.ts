import type { CategoryId, PairDifficulty, WordPair } from '../../types/game';

/**
 * Compact factory for word pairs. Each language tuple is
 * [civilianWord, undercoverWord]; the engine may swap them at game start
 * so neither side of a pair is predictably the civilian word.
 */
export function p(
  id: string,
  category: CategoryId,
  difficulty: PairDifficulty,
  en: [string, string],
  es: [string, string],
  fr: [string, string]
): WordPair {
  return { id, category, difficulty, words: { en, es, fr } };
}
