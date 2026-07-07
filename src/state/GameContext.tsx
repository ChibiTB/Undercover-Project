import React, { createContext, useContext, useMemo, useReducer } from 'react';

import {
  alivePlayers,
  answerDetectiveQuestion,
  buildSpeakerOrder,
  checkMrWhiteGuess,
  computeWinners,
  eligibleVoteTargets,
  makeDefaultConfig,
  resizePlayers,
  startGame,
  tallyVotes,
  validateClue,
  validateConfig,
} from '../logic/engine';
import type {
  DetectiveQuestion,
  GameConfig,
  GameState,
  Language,
  Team,
} from '../types/game';

export type GameAction =
  | { type: 'GO_HOME' }
  | { type: 'GO_SETUP'; defaultPlayerName: string }
  | { type: 'PATCH_CONFIG'; patch: Partial<GameConfig> }
  | { type: 'SET_PLAYER_COUNT'; count: number; defaultPlayerName: string }
  | { type: 'RENAME_PLAYER'; id: string; name: string }
  | { type: 'START_GAME'; language: Language }
  | { type: 'CARD_DONE' }
  | { type: 'SUBMIT_CLUE'; text: string }
  | { type: 'DETECTIVE_ASK'; targetId: string; question: DetectiveQuestion }
  | { type: 'DETECTIVE_CLOSE' }
  | { type: 'DETECTIVE_SKIP' }
  | { type: 'CAST_VOTE'; targetId: string }
  | { type: 'ELIMINATION_CONTINUE' }
  | { type: 'MR_WHITE_GUESS'; guess: string }
  | { type: 'MR_WHITE_CONTINUE' }
  | { type: 'GO_POSTGAME' }
  | { type: 'CAST_MVP_VOTE'; targetId: string }
  | { type: 'PLAY_AGAIN'; language: Language }
  | { type: 'ABANDON_GAME' };

function makeInitialState(): GameState {
  return {
    phase: 'home',
    config: makeDefaultConfig('Player'),
    players: [],
    activePair: null,
    round: 0,
    revealIndex: 0,
    speakerOrder: [],
    speakerIndex: 0,
    clues: [],
    ballots: [],
    voterOrder: [],
    voterIndex: 0,
    isRevote: false,
    safeIds: [],
    lastEliminated: null,
    detectiveUsed: false,
    detectiveInquiry: null,
    mrWhiteGuess: null,
    winners: null,
    mvpBallots: {},
    mvpVoterIndex: 0,
    usedPairIds: [],
  };
}

/** Names still matching a default pattern get re-localized when setup opens. */
const DEFAULT_NAME_PATTERN = /^(Player|Jugador|Joueur) \d+$/;

function startRound(state: GameState, round: number): GameState {
  return {
    ...state,
    phase: 'describe',
    round,
    speakerOrder: buildSpeakerOrder(state.players, round),
    speakerIndex: 0,
    ballots: [],
    voterOrder: [],
    voterIndex: 0,
    isRevote: false,
    safeIds: [],
    lastEliminated: null,
  };
}

function initVotePhase(state: GameState, isRevote: boolean, safeIds: string[]): GameState {
  const next: GameState = {
    ...state,
    phase: 'vote',
    voterOrder: alivePlayers(state.players).map((player) => player.id),
    voterIndex: 0,
    ballots: [],
    isRevote,
    safeIds,
  };
  return autoAdvanceVoters(next);
}

/** Skips voters with no eligible target (forced abstention); resolves when done. */
function autoAdvanceVoters(state: GameState): GameState {
  let voterIndex = state.voterIndex;
  const ballots = [...state.ballots];
  while (voterIndex < state.voterOrder.length) {
    const voterId = state.voterOrder[voterIndex];
    if (eligibleVoteTargets(voterId, state.players, state.safeIds).length > 0) break;
    ballots.push({ voterId, targetId: null });
    voterIndex += 1;
  }
  const next = { ...state, ballots, voterIndex };
  if (voterIndex >= state.voterOrder.length) {
    return resolveVotes(next);
  }
  return next;
}

function resolveVotes(state: GameState): GameState {
  const { top } = tallyVotes(state.ballots);
  if (top.length === 1) {
    const targetId = top[0];
    const players = state.players.map((player) =>
      player.id === targetId
        ? { ...player, alive: false, eliminatedRound: state.round }
        : player
    );
    const lastEliminated = players.find((player) => player.id === targetId) ?? null;
    return { ...state, players, lastEliminated, phase: 'elimination', isRevote: false, safeIds: [] };
  }
  if (top.length > 1 && !state.isRevote) {
    // Tie: tied players are safe, everyone revotes among the rest.
    return initVotePhase(state, true, top);
  }
  // Tied again (or nobody could vote): no elimination this round.
  return { ...state, lastEliminated: null, phase: 'elimination', isRevote: false, safeIds: [] };
}

function afterEliminationCheck(state: GameState): GameState {
  const winners = computeWinners(state.players);
  if (winners !== null && winners.length > 0) {
    return { ...state, winners: winners as Team[], phase: 'gameOver' };
  }
  return startRound(state, state.round + 1);
}

function beginGame(state: GameState, language: Language): GameState {
  if (validateConfig(state.config).length > 0) return state;
  const { players, activePair } = startGame(state.config, language, state.usedPairIds);
  return {
    ...makeInitialState(),
    config: state.config,
    usedPairIds: [...state.usedPairIds, activePair.pairId],
    players,
    activePair,
    phase: 'reveal',
    revealIndex: 0,
  };
}

function detectivePhaseApplies(state: GameState): boolean {
  if (!state.config.detectiveEnabled || state.detectiveUsed) return false;
  const detective = state.players.find((player) => player.role === 'detective');
  if (!detective || !detective.alive) return false;
  return state.players.some((player) => !player.alive);
}

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'GO_HOME':
      return { ...state, phase: 'home' };

    case 'GO_SETUP': {
      const players = state.config.players.map((player, index) =>
        DEFAULT_NAME_PATTERN.test(player.name)
          ? { ...player, name: `${action.defaultPlayerName} ${index + 1}` }
          : player
      );
      return { ...state, phase: 'setup', config: { ...state.config, players } };
    }

    case 'PATCH_CONFIG': {
      if (state.phase !== 'setup') return state;
      return { ...state, config: { ...state.config, ...action.patch } };
    }

    case 'SET_PLAYER_COUNT': {
      if (state.phase !== 'setup') return state;
      const players = resizePlayers(state.config.players, action.count, action.defaultPlayerName);
      return { ...state, config: { ...state.config, players } };
    }

    case 'RENAME_PLAYER': {
      if (state.phase !== 'setup') return state;
      const players = state.config.players.map((player) =>
        player.id === action.id ? { ...player, name: action.name } : player
      );
      return { ...state, config: { ...state.config, players } };
    }

    case 'START_GAME': {
      if (state.phase !== 'setup') return state;
      return beginGame(state, action.language);
    }

    case 'CARD_DONE': {
      if (state.phase !== 'reveal') return state;
      const nextIndex = state.revealIndex + 1;
      if (nextIndex < state.players.length) {
        return { ...state, revealIndex: nextIndex };
      }
      return startRound(state, 1);
    }

    case 'SUBMIT_CLUE': {
      if (state.phase !== 'describe') return state;
      const speakerId = state.speakerOrder[state.speakerIndex];
      const speaker = state.players.find((player) => player.id === speakerId);
      if (!speaker) return state;
      if (validateClue(action.text, speaker.word) !== null) return state;
      const clues = [
        ...state.clues,
        { playerId: speakerId, round: state.round, text: action.text.trim() },
      ];
      const nextIndex = state.speakerIndex + 1;
      if (nextIndex < state.speakerOrder.length) {
        return { ...state, clues, speakerIndex: nextIndex };
      }
      const afterClues = { ...state, clues, speakerIndex: nextIndex };
      if (detectivePhaseApplies(afterClues)) {
        return { ...afterClues, phase: 'detective' };
      }
      return initVotePhase(afterClues, false, []);
    }

    case 'DETECTIVE_ASK': {
      if (state.phase !== 'detective' || state.detectiveUsed) return state;
      const target = state.players.find((player) => player.id === action.targetId);
      if (!target || target.alive) return state;
      return {
        ...state,
        detectiveUsed: true,
        detectiveInquiry: {
          targetId: target.id,
          question: action.question,
          answer: answerDetectiveQuestion(target, action.question),
        },
      };
    }

    case 'DETECTIVE_CLOSE': {
      if (state.phase !== 'detective') return state;
      return initVotePhase({ ...state, detectiveInquiry: null }, false, []);
    }

    case 'DETECTIVE_SKIP': {
      if (state.phase !== 'detective') return state;
      return initVotePhase(state, false, []);
    }

    case 'CAST_VOTE': {
      if (state.phase !== 'vote') return state;
      const voterId = state.voterOrder[state.voterIndex];
      if (!voterId) return state;
      const eligible = eligibleVoteTargets(voterId, state.players, state.safeIds);
      if (!eligible.some((player) => player.id === action.targetId)) return state;
      const next = {
        ...state,
        ballots: [...state.ballots, { voterId, targetId: action.targetId }],
        voterIndex: state.voterIndex + 1,
      };
      return autoAdvanceVoters(next);
    }

    case 'ELIMINATION_CONTINUE': {
      if (state.phase !== 'elimination') return state;
      const out = state.lastEliminated;
      if (out && out.role === 'mrWhite' && state.mrWhiteGuess?.playerId !== out.id) {
        return { ...state, phase: 'mrWhiteGuess' };
      }
      return afterEliminationCheck(state);
    }

    case 'MR_WHITE_GUESS': {
      if (state.phase !== 'mrWhiteGuess' || !state.activePair || !state.lastEliminated) {
        return state;
      }
      if (state.mrWhiteGuess?.playerId === state.lastEliminated.id) return state;
      const correct = checkMrWhiteGuess(action.guess, state.activePair.civilianWord);
      return {
        ...state,
        mrWhiteGuess: {
          playerId: state.lastEliminated.id,
          guess: action.guess.trim(),
          correct,
        },
        winners: correct ? (['mrWhite'] as Team[]) : state.winners,
      };
    }

    case 'MR_WHITE_CONTINUE': {
      if (state.phase !== 'mrWhiteGuess') return state;
      if (state.winners !== null) {
        return { ...state, phase: 'gameOver' };
      }
      return afterEliminationCheck(state);
    }

    case 'GO_POSTGAME': {
      if (state.phase !== 'gameOver') return state;
      return { ...state, phase: 'postGame', mvpBallots: {}, mvpVoterIndex: 0 };
    }

    case 'CAST_MVP_VOTE': {
      if (state.phase !== 'postGame') return state;
      const voter = state.players[state.mvpVoterIndex];
      if (!voter || voter.id === action.targetId) return state;
      if (!state.players.some((player) => player.id === action.targetId)) return state;
      return {
        ...state,
        mvpBallots: { ...state.mvpBallots, [voter.id]: action.targetId },
        mvpVoterIndex: state.mvpVoterIndex + 1,
      };
    }

    case 'PLAY_AGAIN': {
      if (state.phase !== 'postGame' && state.phase !== 'gameOver') return state;
      return beginGame(state, action.language);
    }

    case 'ABANDON_GAME': {
      return {
        ...makeInitialState(),
        config: state.config,
        usedPairIds: state.usedPairIds,
      };
    }

    default:
      return state;
  }
}

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, makeInitialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const value = useContext(GameContext);
  if (!value) {
    throw new Error('useGame must be used inside GameProvider');
  }
  return value;
}
