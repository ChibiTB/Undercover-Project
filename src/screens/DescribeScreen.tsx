import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppButton } from '../components/AppButton';
import { ClueLog } from '../components/ClueLog';
import { CountdownTimer } from '../components/CountdownTimer';
import { ScreenContainer } from '../components/ScreenContainer';
import { LIMITS } from '../constants/limits';
import { format } from '../i18n/strings';
import { alivePlayers, validateClue, ClueError } from '../logic/engine';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';

export function DescribeScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const [clue, setClue] = useState('');
  const [error, setError] = useState<ClueError>(null);

  const speakerId = state.speakerOrder[state.speakerIndex];
  const speaker = state.players.find((player) => player.id === speakerId);

  useEffect(() => {
    setClue('');
    setError(null);
  }, [speakerId, state.round]);

  if (!speaker) {
    return <ScreenContainer>{null}</ScreenContainer>;
  }

  const submit = () => {
    const clueError = validateClue(clue, speaker.word);
    if (clueError !== null) {
      setError(clueError);
      return;
    }
    dispatch({ type: 'SUBMIT_CLUE', text: clue });
  };

  const errorMessage =
    error === 'errClueTooLong'
      ? format(strings.errClueTooLong, { n: LIMITS.maxClueLength })
      : error !== null
        ? strings[error]
        : null;

  return (
    <ScreenContainer scroll contentStyle={styles.content}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.round, { color: palette.text }]}>
            {format(strings.roundLabel, { n: state.round })}
          </Text>
          <Text style={[styles.alive, { color: palette.textMuted }]}>
            {format(strings.playersLeft, { n: alivePlayers(state.players).length })}
          </Text>
        </View>

        {state.config.timerSeconds > 0 && (
          <CountdownTimer
            key={`${state.round}-${speakerId}`}
            seconds={state.config.timerSeconds}
            expiredLabel={strings.timesUp}
          />
        )}

        <View style={[styles.turnCard, { backgroundColor: palette.surface }]}>
          <Text style={[styles.turnTitle, { color: palette.text }]}>
            {format(strings.turnOf, { name: speaker.name })}
          </Text>
          <Text style={[styles.turnHint, { color: palette.textMuted }]}>{strings.clueRuleHint}</Text>
          <TextInput
            accessibilityLabel={strings.cluePlaceholder}
            value={clue}
            onChangeText={(text) => {
              setClue(text);
              if (error) setError(null);
            }}
            onSubmitEditing={submit}
            returnKeyType="done"
            maxLength={LIMITS.maxClueLength + 10}
            placeholder={strings.cluePlaceholder}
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
          {errorMessage && (
            <Text style={[styles.error, { color: palette.danger }]}>{errorMessage}</Text>
          )}
          <AppButton label={strings.submitClue} onPress={submit} />
        </View>

        <ClueLog clues={state.clues} players={state.players} />
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14, paddingBottom: 40 },
  flex: { gap: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  round: { fontSize: 24, fontWeight: '800' },
  alive: { fontSize: 14, fontWeight: '600' },
  turnCard: { borderRadius: 18, padding: 18, gap: 10 },
  turnTitle: { fontSize: 20, fontWeight: '800' },
  turnHint: { fontSize: 13, lineHeight: 18 },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 17,
  },
  error: { fontSize: 14, fontWeight: '600' },
});
