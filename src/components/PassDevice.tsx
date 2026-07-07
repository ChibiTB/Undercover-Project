import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../state/SettingsContext';
import { AppButton } from './AppButton';

interface Props {
  /** e.g. "Pass the device to" */
  prompt: string;
  name: string;
  /** e.g. "I am Ana" */
  buttonLabel: string;
  note?: string;
  onConfirm: () => void;
}

/**
 * Interstitial shown between private turns so the previous player's
 * information is off-screen before the next player takes the device.
 */
export function PassDevice({ prompt, name, buttonLabel, note, onConfirm }: Props) {
  const { palette } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>📱</Text>
      <Text style={[styles.prompt, { color: palette.textMuted }]}>{prompt}</Text>
      <Text style={[styles.name, { color: palette.text }]} numberOfLines={2}>
        {name}
      </Text>
      {note ? <Text style={[styles.note, { color: palette.textMuted }]}>{note}</Text> : null}
      <AppButton label={buttonLabel} onPress={onConfirm} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 12 },
  icon: { fontSize: 56 },
  prompt: { fontSize: 17 },
  name: { fontSize: 34, fontWeight: '800', textAlign: 'center' },
  note: { fontSize: 14, textAlign: 'center' },
  button: { marginTop: 18, alignSelf: 'stretch' },
});
