/**
 * Core domain types shared across game logic, state management, and UI.
 */

export type Language = 'en' | 'es' | 'fr';

export type ThemeMode = 'system' | 'light' | 'dark';

export type Difficulty = 'easy' | 'hard' | 'mixed';

export type PairDifficulty = 'easy' | 'hard';

export type CategoryId =
  | 'foodDrink'
  | 'animals'
  | 'sports'
  | 'technology'
  | 'nature'
  | 'geography'
  | 'popCulture'
  | 'jobs'
  | 'household'
  | 'mythology'
  | 'science'
  | 'fashion'
  | 'music'
  | 'movies'
  | 'history';

export type Role = 'civilian' | 'undercover' | 'mrWhite' | 'detective' | 'doubleAgent';

/** Teams for win attribution. Detective wins with civilians; Double Agent with undercovers. */
export type Team = 'civilians' | 'undercovers' | 'mrWhite';

export type TimerSetting = 0 | 15 | 30 | 60;

export interface WordPair {
  id: string;
  category: CategoryId;
  difficulty: PairDifficulty;
  /** [civilianWord, undercoverWord] per language. */
  words: Record<Language, [string, string]>;
}

export interface PlayerConfig {
  id: string;
  name: string;
}

export interface GameConfig {
  players: PlayerConfig[];
  undercoverCount: number;
  mrWhiteCount: number;
  detectiveEnabled: boolean;
  doubleAgentEnabled: boolean;
  difficulty: Difficulty;
  categories: CategoryId[];
  timerSeconds: TimerSetting;
}

export interface Player {
  id: string;
  name: string;
  role: Role;
  /** The word shown on this player's card. Null for Mr. White (blank card). */
  word: string | null;
  alive: boolean;
  /** Round in which the player was eliminated, if any. */
  eliminatedRound: number | null;
}

export interface Clue {
  playerId: string;
  round: number;
  text: string;
}

export interface VoteBallot {
  voterId: string;
  /** Null represents a forced abstention (no eligible target). */
  targetId: string | null;
}

export type DetectiveQuestion = 'hadCivilianWord' | 'hadUndercoverWord' | 'hadBlankCard';

export interface DetectiveInquiry {
  targetId: string;
  question: DetectiveQuestion;
  answer: boolean;
}

export interface MrWhiteGuessResult {
  playerId: string;
  guess: string;
  correct: boolean;
}

export type Phase =
  | 'home'
  | 'setup'
  | 'reveal'
  | 'describe'
  | 'detective'
  | 'vote'
  | 'elimination'
  | 'mrWhiteGuess'
  | 'gameOver'
  | 'postGame';

export interface ActivePair {
  pairId: string;
  category: CategoryId;
  civilianWord: string;
  undercoverWord: string;
}

export interface GameState {
  phase: Phase;
  config: GameConfig;
  players: Player[];
  activePair: ActivePair | null;
  round: number;
  /** Index into `players` of the card currently being revealed. */
  revealIndex: number;
  /** Player ids in speaking order for the current round (alive players only). */
  speakerOrder: string[];
  speakerIndex: number;
  clues: Clue[];
  ballots: VoteBallot[];
  voterOrder: string[];
  voterIndex: number;
  isRevote: boolean;
  /** Players tied in the first vote — safe from elimination during the revote. */
  safeIds: string[];
  /** Player eliminated by the last vote; null means the vote ended with no elimination. */
  lastEliminated: Player | null;
  detectiveUsed: boolean;
  /** Transient: current inquiry result, cleared when the detective closes it. */
  detectiveInquiry: DetectiveInquiry | null;
  mrWhiteGuess: MrWhiteGuessResult | null;
  winners: Team[] | null;
  /** MVP voting after the game: voterId -> targetId. */
  mvpBallots: Record<string, string>;
  mvpVoterIndex: number;
  /** Pair ids already played this session, to avoid repeats on Play Again. */
  usedPairIds: string[];
}
