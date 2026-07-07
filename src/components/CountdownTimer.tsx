import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SoundManager } from '../audio/SoundManager';
import { useTheme } from '../state/SettingsContext';

interface Props {
  /** Total seconds; the timer restarts whenever this component remounts (use `key`). */
  seconds: number;
  /** Message shown when the countdown reaches zero. */
  expiredLabel: string;
}

export function CountdownTimer({ seconds, expiredLabel }: Props) {
  const { palette } = useTheme();
  const [remaining, setRemaining] = useState(seconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setRemaining(seconds);
    intervalRef.current = setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        if (current <= 4) {
          SoundManager.play('tick');
        }
        return current - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [seconds]);

  const expired = remaining === 0;
  const urgent = remaining > 0 && remaining <= 5;
  const barColor = expired ? palette.danger : urgent ? palette.warning : palette.primary;
  const fraction = seconds > 0 ? remaining / seconds : 0;

  return (
    <View accessibilityLabel={expired ? expiredLabel : `${remaining}s`} style={styles.container}>
      <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
        <View
          style={[
            styles.fill,
            { backgroundColor: barColor, width: `${Math.round(fraction * 100)}%` },
          ]}
        />
      </View>
      <Text style={[styles.time, { color: expired ? palette.danger : palette.text }]}>
        {expired ? expiredLabel : `${remaining}s`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  track: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  time: { fontSize: 15, fontWeight: '700', minWidth: 44, textAlign: 'right' },
});
