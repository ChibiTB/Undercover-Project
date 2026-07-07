import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../state/SettingsContext';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  hint?: string;
}

export function Stepper({ label, value, min, max, onChange, hint }: Props) {
  const { palette } = useTheme();
  const canDecrease = value > min;
  const canIncrease = value < max;

  const renderControl = (symbol: string, enabled: boolean, delta: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${symbol === '+' ? 'Increase' : 'Decrease'} ${label}`}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      onPress={() => onChange(value + delta)}
      style={({ pressed }) => [
        styles.control,
        {
          backgroundColor: palette.surfaceAlt,
          opacity: !enabled ? 0.35 : pressed ? 0.7 : 1,
        },
      ]}
    >
      <Text style={[styles.controlText, { color: palette.text }]}>{symbol}</Text>
    </Pressable>
  );

  return (
    <View style={styles.row}>
      <View style={styles.labels}>
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
        {hint ? (
          <Text style={[styles.hint, { color: palette.textMuted }]}>{hint}</Text>
        ) : null}
      </View>
      <View style={styles.controls}>
        {renderControl('−', canDecrease, -1)}
        <Text
          accessibilityLabel={`${label}: ${value}`}
          style={[styles.value, { color: palette.text }]}
        >
          {value}
        </Text>
        {renderControl('+', canIncrease, 1)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 12,
  },
  labels: { flex: 1 },
  label: { fontSize: 16, fontWeight: '600' },
  hint: { fontSize: 13, marginTop: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  control: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlText: { fontSize: 22, fontWeight: '700', lineHeight: 26 },
  value: { fontSize: 18, fontWeight: '700', minWidth: 28, textAlign: 'center' },
});
