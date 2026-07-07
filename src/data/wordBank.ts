import type { CategoryId, Difficulty, WordPair } from '../types/game';
import { animalPairs } from './words/animals';
import { fashionPairs } from './words/fashion';
import { foodDrinkPairs } from './words/foodDrink';
import { geographyPairs } from './words/geography';
import { historyPairs } from './words/history';
import { householdPairs } from './words/household';
import { jobsPairs } from './words/jobs';
import { moviesPairs } from './words/movies';
import { musicPairs } from './words/music';
import { mythologyPairs } from './words/mythology';
import { naturePairs } from './words/nature';
import { popCulturePairs } from './words/popCulture';
import { sciencePairs } from './words/science';
import { sportsPairs } from './words/sports';
import { technologyPairs } from './words/technology';

export const ALL_CATEGORIES: CategoryId[] = [
  'foodDrink',
  'animals',
  'sports',
  'technology',
  'nature',
  'geography',
  'popCulture',
  'jobs',
  'household',
  'mythology',
  'science',
  'fashion',
  'music',
  'movies',
  'history',
];

export const ALL_PAIRS: WordPair[] = [
  ...foodDrinkPairs,
  ...animalPairs,
  ...sportsPairs,
  ...technologyPairs,
  ...naturePairs,
  ...geographyPairs,
  ...popCulturePairs,
  ...jobsPairs,
  ...householdPairs,
  ...mythologyPairs,
  ...sciencePairs,
  ...fashionPairs,
  ...musicPairs,
  ...moviesPairs,
  ...historyPairs,
];

/** Pairs matching the selected categories and difficulty ('mixed' accepts both). */
export function getFilteredPairs(categories: CategoryId[], difficulty: Difficulty): WordPair[] {
  const categorySet = new Set(categories);
  return ALL_PAIRS.filter(
    (pair) =>
      categorySet.has(pair.category) && (difficulty === 'mixed' || pair.difficulty === difficulty)
  );
}

/**
 * Picks a random pair from the filtered pool, avoiding pairs already used
 * this session. Falls back gracefully: first re-admits used pairs, then
 * relaxes the difficulty filter, so it never returns undefined as long as
 * at least one category is selected.
 */
export function pickPair(
  categories: CategoryId[],
  difficulty: Difficulty,
  usedPairIds: string[]
): WordPair {
  const used = new Set(usedPairIds);
  const pools = [
    getFilteredPairs(categories, difficulty).filter((pair) => !used.has(pair.id)),
    getFilteredPairs(categories, difficulty),
    getFilteredPairs(categories, 'mixed').filter((pair) => !used.has(pair.id)),
    getFilteredPairs(categories, 'mixed'),
    ALL_PAIRS,
  ];
  const pool = pools.find((candidates) => candidates.length > 0) ?? ALL_PAIRS;
  return pool[Math.floor(Math.random() * pool.length)];
}
