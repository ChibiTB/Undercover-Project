import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SoundManager } from '../audio/SoundManager';
import { AppButton } from '../components/AppButton';
import { FlipCard } from '../components/FlipCard';
import { PassDevice } from '../components/PassDevice';
import { RoleBadge } from '../components/RoleBadge';
import { ScreenContainer } from '../components/ScreenContainer';
import { format } from '../i18n/strings';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import { ROLE_STYLES } from '../theme/colors';
import type { Player } from '../types/game';

function CardFace({ player, undercoverWord }: { player: Player; undercoverWord: string }) {
  const strings = useStrings();
  const { palette } = useTheme();

  if (player.role === 'mrWhite') {
    const style = ROLE_STYLES.mrWhite;
    return (
      <View style={[styles.face, { backgroundColor: style.color }]}>
        <Text style={styles.faceIcon}>{style.icon}</Text>
        <Text style={[styles.faceTitle, { color: style.onColor }]}>{strings.mrWhiteReveal}</Text>
        <Text style={[styles.faceHint, { color: style.onColor }]}>{strings.mrWhiteHint}</Text>
      </View>
    );
  }

  if (player.role === 'doubleAgent') {
    return (
      <View style={[styles.face, { backgroundColor: palette.cardFace }]}>
        <RoleBadge role="doubleAgent" />
        <Text style={[styles.wordLabel, { color: palette.textMuted }]}>
          {strings.civilianWordLabel}
        </Text>
        <Text style={[styles.word, { color: palette.text }]}>{player.word}</Text>
        <Text style={[styles.wordLabel, { color: palette.textMuted }]}>
          {strings.undercoverWordLabel}
        </Text>
        <Text style={[styles.wordSecondary, { color: palette.danger }]}>{undercoverWord}</Text>
        <Text style={[styles.faceHint, { color: palette.textMuted }]}>{strings.doubleAgentHint}</Text>
      </View>
    );
  }

  // Civilian, Undercover, and Detective cards look identical (word only),
  // except the Detective also sees their badge and ability reminder.
  return (
    <View style={[styles.face, { backgroundColor: palette.cardFace }]}>
      {player.role === 'detective' && <RoleBadge role="detective" />}
      <Text style={[styles.wordLabel, { color: palette.textMuted }]}>{strings.yourWordIs}</Text>
      <Text style={[styles.word, { color: palette.text }]}>{player.word}</Text>
      {player.role === 'detective' && (
        <Text style={[styles.faceHint, { color: palette.textMuted }]}>
          {strings.detectiveRevealHint}
        </Text>
      )}
      <Text style={[styles.memorize, { color: palette.warning }]}>{strings.memorize}</Text>
    </View>
  );
}

function CardBack() {
  const strings = useStrings();
  const { palette } = useTheme();
  return (
    <View style={[styles.face, { backgroundColor: palette.cardBack }]}>
      <Text style={styles.backIcon}>🕵️</Text>
      <Text style={styles.backTitle}>{strings.appName}</Text>
      <Text style={[styles.backHint, { color: '#94A3B8' }]}>{strings.tapToReveal}</Text>
    </View>
  );
}

export function RevealScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const [stage, setStage] = useState<'pass' | 'card'>('pass');
  const [flipped, setFlipped] = useState(false);

  const player = state.players[state.revealIndex];

  useEffect(() => {
    setStage('pass');
    setFlipped(false);
  }, [state.revealIndex]);

  if (!player || !state.activePair) {
    return <ScreenContainer>{null}</ScreenContainer>;
  }

  if (stage === 'pass') {
    return (
      <ScreenContainer>
        <Text style={[styles.progress, { color: palette.textMuted }]}>
          {format(strings.cardOf, { i: state.revealIndex + 1, n: state.players.length })}
        </Text>
        <PassDevice
          prompt={strings.passTo}
          name={player.name}
          buttonLabel={format(strings.iAm, { name: player.name })}
          note={strings.privacyNote}
          onConfirm={() => setStage('card')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={[styles.progress, { color: palette.textMuted }]}>
        {format(strings.cardOf, { i: state.revealIndex + 1, n: state.players.length })}
      </Text>
      <View style={styles.cardArea}>
        <FlipCard
          flipped={flipped}
          accessibilityLabel={flipped ? strings.hideAndPass : strings.tapToReveal}
          onPress={() => {
            if (!flipped) {
              SoundManager.play('flip');
              setFlipped(true);
            }
          }}
          back={<CardBack />}
          front={<CardFace player={player} undercoverWord={state.activePair.undercoverWord} />}
        />
      </View>
      <AppButton
        label={strings.hideAndPass}
        disabled={!flipped}
        onPress={() => {
          SoundManager.play('flip');
          dispatch({ type: 'CARD_DONE' });
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progress: { fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 8 },
  cardArea: { flex: 1, justifyContent: 'center', paddingVertical: 14 },
  face: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    borderRadius: 24,
  },
  faceIcon: { fontSize: 56 },
  faceTitle: { fontSize: 24, fontWeight: '800', textAlign: 'center' },
  faceHint: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  wordLabel: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  word: { fontSize: 36, fontWeight: '900', textAlign: 'center' },
  wordSecondary: { fontSize: 26, fontWeight: '800', textAlign: 'center' },
  memorize: { fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: 8 },
  backIcon: { fontSize: 64 },
  backTitle: { fontSize: 26, fontWeight: '900', color: '#F8FAFC', letterSpacing: 2 },
  backHint: { fontSize: 14 },
});
