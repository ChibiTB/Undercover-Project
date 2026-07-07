import { LIMITS } from '../constants/limits';
import { ALL_CATEGORIES, getFilteredPairs, pickPair } from '../data/wordBank';
import type {
  ActivePair,
  DetectiveQuestion,
  GameConfig,
  Language,
  Player,
  PlayerConfig,
  Role,
  Team,
  VoteBallot,
} from '../types/game';

/* ------------------------------ text helpers ------------------------------ */

/** Case-, accent- and whitespace-insensitive canonical form for word comparison. */
export function normalizeWord(input: string): string {
  let s = input.trim().toLowerCase().replace(/\s+/g, ' ');
  try {
    s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  } catch {
    // Older JS engines without String.normalize: fall back to plain lowercase.
  }
  return s;
}

/* ----------------------------- random helpers ----------------------------- */

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/* ------------------------------ configuration ----------------------------- */

export type ValidationError =
  | 'errPlayerCount'
  | 'errEmptyName'
  | 'errDuplicateName'
  | 'errUndercoverCount'
  | 'errMrWhiteCount'
  | 'errBalance'
  | 'errNeedCivilian'
  | 'errNoCategories'
  | 'errNoPairs';

let playerIdCounter = 0;

export function newPlayerConfig(name: string): PlayerConfig {
  playerIdCounter += 1;
  return { id: `player-${playerIdCounter}`, name };
}

export function makeDefaultConfig(defaultPlayerName: string): GameConfig {
  return {
    players: Array.from({ length: 5 }, (_, i) => newPlayerConfig(`${defaultPlayerName} ${i + 1}`)),
    undercoverCount: 1,
    mrWhiteCount: 0,
    detectiveEnabled: false,
    doubleAgentEnabled: false,
    difficulty: 'mixed',
    categories: [...ALL_CATEGORIES],
    timerSeconds: 0,
  };
}

/** Grows or shrinks the player list while keeping existing names and ids. */
export function resizePlayers(
  players: PlayerConfig[],
  count: number,
  defaultPlayerName: string
): PlayerConfig[] {
  const clamped = Math.max(LIMITS.minPlayers, Math.min(LIMITS.maxPlayers, count));
  if (clamped <= players.length) return players.slice(0, clamped);
  const grown = [...players];
  while (grown.length < clamped) {
    grown.push(newPlayerConfig(`${defaultPlayerName} ${grown.length + 1}`));
  }
  return grown;
}

export function countPlainCivilians(config: GameConfig): number {
  return (
    config.players.length -
    config.undercoverCount -
    config.mrWhiteCount -
    (config.detectiveEnabled ? 1 : 0) -
    (config.doubleAgentEnabled ? 1 : 0)
  );
}

export function validateConfig(config: GameConfig): ValidationError[] {
  const errors: ValidationError[] = [];
  const playerCount = config.players.length;

  if (playerCount < LIMITS.minPlayers || playerCount > LIMITS.maxPlayers) {
    errors.push('errPlayerCount');
  }
  if (config.players.some((player) => player.name.trim().length === 0)) {
    errors.push('errEmptyName');
  }
  const names = config.players.map((player) => normalizeWord(player.name));
  if (new Set(names).size !== names.length) {
    errors.push('errDuplicateName');
  }
  if (
    config.undercoverCount < LIMITS.minUndercover ||
    config.undercoverCount > LIMITS.maxUndercover
  ) {
    errors.push('errUndercoverCount');
  }
  if (config.mrWhiteCount < LIMITS.minMrWhite || config.mrWhiteCount > LIMITS.maxMrWhite) {
    errors.push('errMrWhiteCount');
  }

  const plainCivilians = countPlainCivilians(config);
  const civilianTeam = plainCivilians + (config.detectiveEnabled ? 1 : 0);
  const undercoverTeam =
    config.undercoverCount + config.mrWhiteCount + (config.doubleAgentEnabled ? 1 : 0);
  if (plainCivilians < 1) {
    errors.push('errNeedCivilian');
  }
  if (civilianTeam <= undercoverTeam) {
    errors.push('errBalance');
  }

  if (config.categories.length === 0) {
    errors.push('errNoCategories');
  } else if (getFilteredPairs(config.categories, config.difficulty).length === 0) {
    errors.push('errNoPairs');
  }
  return errors;
}

/* ------------------------------- game start ------------------------------- */

export interface GameStart {
  players: Player[];
  activePair: ActivePair;
}

/**
 * Picks a word pair and deals roles + words. The pair's two words are
 * randomly swapped so neither side is predictably the civilian word.
 * Assumes the config has already been validated.
 */
export function startGame(config: GameConfig, language: Language, usedPairIds: string[]): GameStart {
  const pair = pickPair(config.categories, config.difficulty, usedPairIds);
  const [wordA, wordB] = pair.words[language];
  const swap = Math.random() < 0.5;
  const activePair: ActivePair = {
    pairId: pair.id,
    category: pair.category,
    civilianWord: swap ? wordB : wordA,
    undercoverWord: swap ? wordA : wordB,
  };

  const roles: Role[] = [];
  for (let i = 0; i < config.undercoverCount; i++) roles.push('undercover');
  for (let i = 0; i < config.mrWhiteCount; i++) roles.push('mrWhite');
  if (config.detectiveEnabled) roles.push('detective');
  if (config.doubleAgentEnabled) roles.push('doubleAgent');
  while (roles.length < config.players.length) roles.push('civilian');

  const dealt = shuffle(roles);
  const players: Player[] = config.players.map((player, index) => {
    const role = dealt[index];
    let word: string | null;
    switch (role) {
      case 'undercover':
        word = activePair.undercoverWord;
        break;
      case 'mrWhite':
        word = null;
        break;
      default:
        // civilian, detective, and doubleAgent all hold the civilian word
        word = activePair.civilianWord;
        break;
    }
    return {
      id: player.id,
      name: player.name.trim(),
      role,
      word,
      alive: true,
      eliminatedRound: null,
    };
  });

  return { players, activePair };
}

/* ------------------------------ round helpers ----------------------------- */

/**
 * Speaking order for a round: seating order rotated to a random start.
 * In round 1 Mr. White never speaks first (he has nothing to go on).
 */
export function buildSpeakerOrder(players: Player[], round: number): string[] {
  const alive = players.filter((player) => player.alive);
  if (alive.length === 0) return [];
  let candidates = alive;
  if (round === 1) {
    const nonWhite = alive.filter((player) => player.role !== 'mrWhite');
    if (nonWhite.length > 0) candidates = nonWhite;
  }
  const first = candidates[Math.floor(Math.random() * candidates.length)];
  const startIndex = alive.findIndex((player) => player.id === first.id);
  return [...alive.slice(startIndex), ...alive.slice(0, startIndex)].map((player) => player.id);
}

export function alivePlayers(players: Player[]): Player[] {
  return players.filter((player) => player.alive);
}

/* --------------------------------- voting --------------------------------- */

export function eligibleVoteTargets(
  voterId: string,
  players: Player[],
  safeIds: string[]
): Player[] {
  const safe = new Set(safeIds);
  return players.filter(
    (player) => player.alive && player.id !== voterId && !safe.has(player.id)
  );
}

export interface VoteTally {
  counts: Record<string, number>;
  /** Target ids sharing the highest vote count; empty when every ballot abstained. */
  top: string[];
}

export function tallyVotes(ballots: VoteBallot[]): VoteTally {
  const counts: Record<string, number> = {};
  for (const ballot of ballots) {
    if (ballot.targetId !== null) {
      counts[ballot.targetId] = (counts[ballot.targetId] ?? 0) + 1;
    }
  }
  let max = 0;
  for (const id of Object.keys(counts)) {
    if (counts[id] > max) max = counts[id];
  }
  const top = max === 0 ? [] : Object.keys(counts).filter((id) => counts[id] === max);
  return { counts, top };
}

/* ----------------------------- win conditions ----------------------------- */

/**
 * Returns the winning team(s), or null while the game continues.
 * - Civilians win once every Undercover and Mr. White is eliminated
 *   (the Double Agent does not block a civilian win — they simply lose).
 * - If 2 or fewer players remain, any surviving Undercover team and/or
 *   Mr. White wins (a joint win is possible).
 * - Mr. White's correct-guess instant win is handled by the reducer.
 */
export function computeWinners(players: Player[]): Team[] | null {
  const alive = alivePlayers(players);
  const aliveUndercovers = alive.filter((player) => player.role === 'undercover').length;
  const aliveWhites = alive.filter((player) => player.role === 'mrWhite').length;

  if (aliveUndercovers === 0 && aliveWhites === 0) {
    return ['civilians'];
  }
  if (alive.length <= 2) {
    const winners: Team[] = [];
    if (aliveUndercovers > 0) winners.push('undercovers');
    if (aliveWhites > 0) winners.push('mrWhite');
    return winners;
  }
  return null;
}

const TEAM_OF_ROLE: Record<Role, Team> = {
  civilian: 'civilians',
  detective: 'civilians',
  undercover: 'undercovers',
  doubleAgent: 'undercovers',
  mrWhite: 'mrWhite',
};

export function winningPlayers(players: Player[], winners: Team[]): Player[] {
  const winnerSet = new Set(winners);
  return players.filter((player) => winnerSet.has(TEAM_OF_ROLE[player.role]));
}

/* ------------------------------ special roles ----------------------------- */

export function answerDetectiveQuestion(target: Player, question: DetectiveQuestion): boolean {
  switch (question) {
    case 'hadCivilianWord':
      return target.role === 'civilian' || target.role === 'detective' || target.role === 'doubleAgent';
    case 'hadUndercoverWord':
      return target.role === 'undercover';
    case 'hadBlankCard':
      return target.role === 'mrWhite';
  }
}

export function checkMrWhiteGuess(guess: string, civilianWord: string): boolean {
  const normalized = normalizeWord(guess);
  return normalized.length > 0 && normalized === normalizeWord(civilianWord);
}

/* ------------------------------- clue checks ------------------------------ */

export type ClueError = 'errClueEmpty' | 'errClueTooLong' | 'errClueIsWord' | null;

export function validateClue(text: string, secretWord: string | null): ClueError {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 'errClueEmpty';
  if (trimmed.length > LIMITS.maxClueLength) return 'errClueTooLong';
  if (secretWord !== null) {
    const clue = normalizeWord(trimmed);
    const word = normalizeWord(secretWord);
    if (word.length > 0 && clue.includes(word)) return 'errClueIsWord';
  }
  return null;
}

/* ---------------------------------- MVP ----------------------------------- */

export function computeMvp(mvpBallots: Record<string, string>): { top: string[]; counts: Record<string, number> } {
  const counts: Record<string, number> = {};
  for (const targetId of Object.values(mvpBallots)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }
  let max = 0;
  for (const id of Object.keys(counts)) {
    if (counts[id] > max) max = counts[id];
  }
  const top = max === 0 ? [] : Object.keys(counts).filter((id) => counts[id] === max);
  return { top, counts };
}
