/** Hard bounds enforced by setup validation and the game engine. */
export const LIMITS = {
  minPlayers: 3,
  maxPlayers: 20,
  minUndercover: 1,
  maxUndercover: 3,
  minMrWhite: 0,
  maxMrWhite: 2,
  maxNameLength: 20,
  maxClueLength: 40,
  maxGuessLength: 40,
} as const;

export const TIMER_OPTIONS = [0, 15, 30, 60] as const;
