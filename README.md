# Undercover — Pass & Play

A fully local, pass-and-play social deduction word game for iOS and Android, built with React Native (Expo). No backend, no networking — the whole game runs on one shared phone.

## Quick start

```bash
npm install
npx expo start
```

Then press `i` (iOS simulator), `a` (Android emulator), or scan the QR code with the Expo Go app on a physical device.

Type checking: `npm run typecheck`. Engine tests (word bank integrity, role dealing, vote/tie resolution, win conditions): `npm test`. If you ever need to regenerate the icons/splash/sound assets from source: `npm run generate-assets` (they are committed, so this is optional).

## How the game works

- Most players receive the **Civilian word**; 1–3 **Undercovers** receive a similar-but-different word; optional **Mr. White** (0–2) gets a blank card.
- Each round every living player enters a one-word/short clue, then everyone votes to eliminate someone. Ties make the tied players safe and trigger a revote; a second tie means nobody is eliminated.
- **Civilians win** when every Undercover and Mr. White is eliminated. **Undercovers win** by surviving to the final 2. **Mr. White wins** by surviving to the final 2 or by correctly guessing the Civilian word upon elimination.
- Bonus roles: the **Detective** (Civilian-aligned; once per game may secretly ask one yes/no question about an eliminated player's word before a vote) and the **Double Agent** (sees both words, plays as a Civilian, wins with the Undercovers).

## Features

- 210 word pairs across 15 categories, each fully translated (English / Español / Français), tagged Easy or Hard.
- Game setup: 3–20 players with editable names, role counts, difficulty (easy/hard/mixed), category filter, and per-turn timer (off/15/30/60s).
- Private card reveal with a 3D flip animation and pass-the-device interstitials; Civilian and Undercover cards are visually identical so nothing leaks at a glance.
- Clue history log per round, tie-aware voting, dramatic role-colored elimination reveals, Mr. White's last-chance guess, win detection, full post-game reveal, MVP vote, and Play Again with a fresh word pair (no repeats within a session).
- Dark/light/system theme, language toggle, sound effects toggle (all sounds are generated locally — see `tools/generate-assets.js`).

## Project structure

```
App.tsx                  # Providers, phase router, error boundary, leave-game control
src/
  audio/SoundManager.ts  # expo-av wrapper, fail-soft playback
  components/            # Reusable UI (FlipCard, Stepper, PassDevice, …)
  constants/limits.ts    # Player/role/clue bounds
  data/wordBank.ts       # Aggregation + filtered random pair selection
  data/words/*.ts        # 15 category files, 14 pairs each, en/es/fr
  i18n/strings.ts        # Full UI translation dictionaries
  logic/engine.ts        # Pure game rules: roles, votes, ties, win conditions
  screens/               # One screen per game phase
  state/GameContext.tsx  # useReducer game state machine
  state/SettingsContext.tsx  # Language, theme, sound settings
  theme/colors.ts        # Light/dark palettes + role color/icon styles
tools/generate-assets.js # Regenerates icons/splash/wav sounds from code
```

All game state lives in memory for the duration of the session; leaving the app mid-game discards the current round, by design.
