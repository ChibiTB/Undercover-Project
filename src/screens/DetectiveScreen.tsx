import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { RoleBadge } from '../components/RoleBadge';
import { ScreenContainer } from '../components/ScreenContainer';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';
import type { DetectiveQuestion } from '../types/game';

export function DetectiveScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const [stage, setStage] = useState<'intro' | 'private'>('intro');
  const [targetId, setTargetId] = useState<string | null>(null);

  const eliminated = state.players.filter((player) => !player.alive);
  const inquiry = state.detectiveInquiry;

  const questionLabel = (question: DetectiveQuestion): string =>
    question === 'hadCivilianWord'
      ? strings.qCivilian
      : question === 'hadUndercoverWord'
        ? strings.qUndercover
        : strings.qBlank;

  if (stage === 'intro') {
    return (
      <ScreenContainer contentStyle={styles.centered}>
        <RoleBadge role="detective" large />
        <Text style={[styles.title, { color: palette.text }]}>{strings.detectivePhase}</Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>{strings.detectiveIntro}</Text>
        <Text style={[styles.note, { color: palette.textMuted }]}>{strings.detectiveOneShot}</Text>
        <View style={styles.actions}>
          <AppButton label={strings.imDetective} onPress={() => setStage('private')} />
          <AppButton
            label={strings.skip}
            variant="secondary"
            onPress={() => dispatch({ type: 'DETECTIVE_SKIP' })}
          />
        </View>
      </ScreenContainer>
    );
  }

  // Private stage: the answer is on screen — only the Detective should look.
  if (inquiry) {
    const target = state.players.find((player) => player.id === inquiry.targetId);
    return (
      <ScreenContainer contentStyle={styles.centered}>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          {questionLabel(inquiry.question)}
        </Text>
        <Text style={[styles.targetName, { color: palette.text }]}>{target?.name ?? '?'}</Text>
        <Text
          style={[
            styles.answer,
            { color: inquiry.answer ? palette.success : palette.danger },
          ]}
        >
          {inquiry.answer ? strings.answerYes : strings.answerNo}
        </Text>
        <AppButton
          label={strings.hideAnswer}
          onPress={() => dispatch({ type: 'DETECTIVE_CLOSE' })}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll contentStyle={styles.content}>
      <Text style={[styles.title, { color: palette.text }]}>{strings.detectivePhase}</Text>
      <Text style={[styles.note, { color: palette.warning }]}>{strings.detectivePrivacy}</Text>

      <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>
        {strings.chooseEliminated}
      </Text>
      <View style={styles.chipWrap}>
        {eliminated.map((player) => {
          const selected = targetId === player.id;
          return (
            <Pressable
              key={player.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setTargetId(player.id)}
              style={[
                styles.chip,
                { backgroundColor: selected ? palette.primary : palette.surfaceAlt },
              ]}
            >
              <Text style={[styles.chipText, { color: selected ? palette.onPrimary : palette.text }]}>
                {player.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.sectionLabel, { color: palette.textMuted }]}>
        {strings.chooseQuestion}
      </Text>
      {(['hadCivilianWord', 'hadUndercoverWord', 'hadBlankCard'] as DetectiveQuestion[]).map(
        (question) => (
          <AppButton
            key={question}
            label={questionLabel(question)}
            variant="secondary"
            disabled={targetId === null}
            onPress={() => {
              if (targetId !== null) {
                dispatch({ type: 'DETECTIVE_ASK', targetId, question });
              }
            }}
          />
        )
      )}
      <AppButton
        label={strings.cancel}
        variant="ghost"
        onPress={() => {
          setTargetId(null);
          setStage('intro');
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centered: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  content: { gap: 12, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 16, textAlign: 'center', lineHeight: 22 },
  note: { fontSize: 13, textAlign: 'center', fontWeight: '600' },
  actions: { alignSelf: 'stretch', gap: 10, marginTop: 12 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 8,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 },
  chipText: { fontSize: 15, fontWeight: '600' },
  targetName: { fontSize: 28, fontWeight: '800' },
  answer: { fontSize: 64, fontWeight: '900', marginVertical: 12 },
});
