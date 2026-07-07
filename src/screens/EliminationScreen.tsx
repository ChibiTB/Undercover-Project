import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SoundManager } from '../audio/SoundManager';
import { AppButton } from '../components/AppButton';
import { FlipCard } from '../components/FlipCard';
import { RoleBadge } from '../components/RoleBadge';
import { ScreenContainer } from '../components/ScreenContainer';
import { format } from '../i18n/strings';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import { ROLE_STYLES } from '../theme/colors';

export function EliminationScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const [revealed, setRevealed] = useState(false);

  const eliminated = state.lastEliminated;

  // Tie with no elimination: a calmer announcement, no reveal.
  if (!eliminated) {
    return (
      <ScreenContainer contentStyle={styles.centered}>
        <Text style={styles.bigIcon}>🤝</Text>
        <Text style={[styles.title, { color: palette.text }]}>{strings.nobodyOut}</Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>{strings.tieTwice}</Text>
        <AppButton
          label={strings.continueLabel}
          onPress={() => dispatch({ type: 'ELIMINATION_CONTINUE' })}
          style={styles.button}
        />
      </ScreenContainer>
    );
  }

  const roleStyle = ROLE_STYLES[eliminated.role];

  return (
    <ScreenContainer contentStyle={styles.centered}>
      <Text style={[styles.title, { color: palette.text }]}>
        {format(strings.eliminatedIs, { name: eliminated.name })}
      </Text>
      <View style={styles.cardArea}>
        <FlipCard
          flipped={revealed}
          accessibilityLabel={strings.tapToRevealRole}
          onPress={() => {
            if (!revealed) {
              SoundManager.play('eliminate');
              setRevealed(true);
            }
          }}
          back={
            <View style={[styles.face, { backgroundColor: palette.cardBack }]}>
              <Text style={styles.backIcon}>⚰️</Text>
              <Text style={[styles.backHint, { color: '#94A3B8' }]}>{strings.tapToRevealRole}</Text>
            </View>
          }
          front={
            <View style={[styles.face, { backgroundColor: roleStyle.color }]}>
              <Text style={styles.roleIcon}>{roleStyle.icon}</Text>
              <RoleBadge role={eliminated.role} large />
              <Text style={[styles.wordLabel, { color: roleStyle.onColor }]}>
                {strings.wordLabel}
              </Text>
              <Text style={[styles.word, { color: roleStyle.onColor }]}>
                {eliminated.word ?? strings.blankCard}
              </Text>
            </View>
          }
        />
      </View>
      <AppButton
        label={strings.continueLabel}
        disabled={!revealed}
        onPress={() => dispatch({ type: 'ELIMINATION_CONTINUE' })}
        style={styles.button}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centered: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  bigIcon: { fontSize: 64 },
  title: { fontSize: 26, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 15, textAlign: 'center', lineHeight: 21 },
  cardArea: { alignSelf: 'stretch', flexShrink: 1 },
  face: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 14,
    borderRadius: 24,
  },
  backIcon: { fontSize: 64 },
  backHint: { fontSize: 15 },
  roleIcon: { fontSize: 56 },
  wordLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 8,
  },
  word: { fontSize: 30, fontWeight: '900', textAlign: 'center' },
  button: { alignSelf: 'stretch' },
});
