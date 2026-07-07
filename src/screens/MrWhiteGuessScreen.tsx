import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';

import { SoundManager } from '../audio/SoundManager';
import { AppButton } from '../components/AppButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { LIMITS } from '../constants/limits';
import { format } from '../i18n/strings';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';

export function MrWhiteGuessScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const [guess, setGuess] = useState('');
  const [error, setError] = useState(false);

  const eliminated = state.lastEliminated;
  const result =
    eliminated && state.mrWhiteGuess?.playerId === eliminated.id ? state.mrWhiteGuess : null;

  if (!eliminated) {
    return <ScreenContainer>{null}</ScreenContainer>;
  }

  // Result stage: show right/wrong. The civilian word is only revealed on a
  // correct guess (the game ends there) — never while the game continues.
  if (result) {
    return (
      <ScreenContainer contentStyle={styles.centered}>
        <Text style={styles.bigIcon}>{result.correct ? '🎯' : '❌'}</Text>
        <Text style={[styles.title, { color: result.correct ? palette.success : palette.danger }]}>
          {result.correct
            ? format(strings.guessRight, { name: eliminated.name })
            : strings.guessWrongTitle}
        </Text>
        {!result.correct && (
          <Text style={[styles.body, { color: palette.textMuted }]}>{strings.guessWrongBody}</Text>
        )}
        <AppButton
          label={strings.continueLabel}
          onPress={() => dispatch({ type: 'MR_WHITE_CONTINUE' })}
          style={styles.button}
        />
      </ScreenContainer>
    );
  }

  const submit = () => {
    if (guess.trim().length === 0) {
      setError(true);
      return;
    }
    SoundManager.play('vote');
    dispatch({ type: 'MR_WHITE_GUESS', guess });
  };

  return (
    <ScreenContainer contentStyle={styles.centered}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.form}
      >
        <Text style={styles.bigIcon}>❓</Text>
        <Text style={[styles.title, { color: palette.text }]}>{strings.mrWhiteChance}</Text>
        <Text style={[styles.name, { color: palette.textMuted }]}>{eliminated.name}</Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>{strings.mrWhiteGuessPrompt}</Text>
        <TextInput
          accessibilityLabel={strings.guessPlaceholder}
          value={guess}
          onChangeText={(text) => {
            setGuess(text);
            setError(false);
          }}
          onSubmitEditing={submit}
          returnKeyType="done"
          maxLength={LIMITS.maxGuessLength}
          autoFocus
          placeholder={strings.guessPlaceholder}
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: palette.inputBackground,
              borderColor: error ? palette.danger : palette.border,
              color: palette.text,
            },
          ]}
        />
        {error && (
          <Text style={[styles.error, { color: palette.danger }]}>{strings.errGuessEmpty}</Text>
        )}
        <AppButton label={strings.submitGuess} onPress={submit} style={styles.button} />
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centered: { alignItems: 'center', justifyContent: 'center', gap: 14 },
  form: { alignSelf: 'stretch', alignItems: 'center', gap: 14 },
  bigIcon: { fontSize: 64 },
  title: { fontSize: 25, fontWeight: '800', textAlign: 'center' },
  name: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 15, textAlign: 'center', lineHeight: 21 },
  input: {
    alignSelf: 'stretch',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    textAlign: 'center',
  },
  error: { fontSize: 14, fontWeight: '600' },
  button: { alignSelf: 'stretch' },
});
