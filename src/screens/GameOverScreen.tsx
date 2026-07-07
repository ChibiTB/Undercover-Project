import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SoundManager } from '../audio/SoundManager';
import { AppButton } from '../components/AppButton';
import { RoleBadge } from '../components/RoleBadge';
import { ScreenContainer } from '../components/ScreenContainer';
import { format, UIStrings } from '../i18n/strings';
import { winningPlayers } from '../logic/engine';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import type { Team } from '../types/game';

function winTitle(strings: UIStrings, winners: Team[]): string {
  const hasUndercovers = winners.includes('undercovers');
  const hasWhite = winners.includes('mrWhite');
  if (winners.includes('civilians')) return strings.civiliansWin;
  if (hasUndercovers && hasWhite) return strings.undercoverAndWhiteWin;
  if (hasUndercovers) return strings.undercoversWin;
  return strings.mrWhiteWins;
}

export function GameOverScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();

  const winners = state.winners ?? [];
  const champions = winningPlayers(state.players, winners);

  useEffect(() => {
    SoundManager.play('victory');
  }, []);

  return (
    <ScreenContainer scroll contentStyle={styles.content}>
      <Text style={styles.trophy}>🏆</Text>
      <Text style={[styles.title, { color: palette.text }]}>{winTitle(strings, winners)}</Text>

      {state.mrWhiteGuess?.correct && (
        <Text style={[styles.subtitle, { color: palette.success }]}>
          {format(strings.guessRight, {
            name: state.players.find((p) => p.id === state.mrWhiteGuess?.playerId)?.name ?? '?',
          })}
        </Text>
      )}

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <Text style={[styles.cardLabel, { color: palette.textMuted }]}>{strings.winnersLabel}</Text>
        {champions.map((player) => (
          <View key={player.id} style={styles.winnerRow}>
            <Text style={[styles.winnerName, { color: palette.text }]} numberOfLines={1}>
              {player.name}
            </Text>
            <RoleBadge role={player.role} />
          </View>
        ))}
      </View>

      {state.activePair && (
        <View style={[styles.card, { backgroundColor: palette.surface }]}>
          <Text style={[styles.cardLabel, { color: palette.textMuted }]}>{strings.theWordsWere}</Text>
          <View style={styles.wordRow}>
            <Text style={[styles.wordLabel, { color: palette.primary }]}>
              {strings.civilianWordLabel}
            </Text>
            <Text style={[styles.word, { color: palette.text }]}>{state.activePair.civilianWord}</Text>
          </View>
          <View style={styles.wordRow}>
            <Text style={[styles.wordLabel, { color: palette.danger }]}>
              {strings.undercoverWordLabel}
            </Text>
            <Text style={[styles.word, { color: palette.text }]}>
              {state.activePair.undercoverWord}
            </Text>
          </View>
        </View>
      )}

      <AppButton label={strings.fullResults} onPress={() => dispatch({ type: 'GO_POSTGAME' })} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 40, paddingTop: 24 },
  trophy: { fontSize: 72, textAlign: 'center' },
  title: { fontSize: 32, fontWeight: '900', textAlign: 'center' },
  subtitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  card: { borderRadius: 18, padding: 18, gap: 10 },
  cardLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  winnerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  winnerName: { fontSize: 17, fontWeight: '700', flex: 1 },
  wordRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wordLabel: { fontSize: 14, fontWeight: '700' },
  word: { fontSize: 18, fontWeight: '800' },
});
