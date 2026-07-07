import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { format } from '../i18n/strings';
import { useStrings, useTheme } from '../state/SettingsContext';
import type { Clue, Player } from '../types/game';

interface Props {
  clues: Clue[];
  players: Player[];
}

/** Clue history grouped by round, newest round first. Visible to everyone. */
export function ClueLog({ clues, players }: Props) {
  const { palette } = useTheme();
  const strings = useStrings();

  const nameOf = (playerId: string): string =>
    players.find((player) => player.id === playerId)?.name ?? '?';
  const isOut = (playerId: string): boolean =>
    players.find((player) => player.id === playerId)?.alive === false;

  const rounds = [...new Set(clues.map((clue) => clue.round))].sort((a, b) => b - a);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: palette.textMuted }]}>{strings.clueHistoryTitle}</Text>
      {rounds.length === 0 ? (
        <Text style={[styles.empty, { color: palette.textMuted }]}>{strings.noClues}</Text>
      ) : (
        rounds.map((round) => (
          <View key={round} style={[styles.roundBlock, { backgroundColor: palette.surface }]}>
            <Text style={[styles.roundLabel, { color: palette.primary }]}>
              {format(strings.roundLabel, { n: round })}
            </Text>
            {clues
              .filter((clue) => clue.round === round)
              .map((clue, index) => (
                <View key={`${clue.playerId}-${index}`} style={styles.clueRow}>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.clueName,
                      { color: palette.textMuted },
                      isOut(clue.playerId) && styles.eliminated,
                    ]}
                  >
                    {nameOf(clue.playerId)}
                  </Text>
                  <Text numberOfLines={1} style={[styles.clueText, { color: palette.text }]}>
                    {clue.text}
                  </Text>
                </View>
              ))}
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  title: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  empty: { fontSize: 14 },
  roundBlock: { borderRadius: 14, padding: 12, gap: 6 },
  roundLabel: { fontSize: 13, fontWeight: '700' },
  clueRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  clueName: { fontSize: 14, width: 110 },
  clueText: { fontSize: 15, fontWeight: '600', flex: 1 },
  eliminated: { textDecorationLine: 'line-through', opacity: 0.6 },
});
