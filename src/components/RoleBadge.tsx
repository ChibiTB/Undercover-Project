import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { UIStrings } from '../i18n/strings';
import { useStrings } from '../state/SettingsContext';
import { ROLE_STYLES } from '../theme/colors';
import type { Role } from '../types/game';

export function roleLabel(strings: UIStrings, role: Role): string {
  switch (role) {
    case 'civilian':
      return strings.roleCivilian;
    case 'undercover':
      return strings.roleUndercover;
    case 'mrWhite':
      return strings.roleMrWhite;
    case 'detective':
      return strings.roleDetective;
    case 'doubleAgent':
      return strings.roleDoubleAgent;
  }
}

interface Props {
  role: Role;
  /** Larger badge for dramatic reveals. */
  large?: boolean;
}

export function RoleBadge({ role, large = false }: Props) {
  const strings = useStrings();
  const style = ROLE_STYLES[role];
  const label = roleLabel(strings, role);

  return (
    <View
      accessibilityLabel={label}
      style={[
        styles.badge,
        large && styles.badgeLarge,
        { backgroundColor: style.color },
      ]}
    >
      <Text style={large ? styles.iconLarge : styles.icon}>{style.icon}</Text>
      <Text
        numberOfLines={1}
        style={[large ? styles.labelLarge : styles.label, { color: style.onColor }]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    gap: 6,
  },
  badgeLarge: { paddingHorizontal: 20, paddingVertical: 10, gap: 10 },
  icon: { fontSize: 14 },
  iconLarge: { fontSize: 24 },
  label: { fontSize: 13, fontWeight: '700' },
  labelLarge: { fontSize: 20, fontWeight: '800' },
});
