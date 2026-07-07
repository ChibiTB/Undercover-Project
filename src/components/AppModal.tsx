import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../state/SettingsContext';
import { AppButton } from './AppButton';

interface ModalAction {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  children?: React.ReactNode;
  actions: ModalAction[];
  onRequestClose: () => void;
}

export function AppModal({ visible, title, message, children, actions, onRequestClose }: Props) {
  const { palette } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onRequestClose}>
      <View style={[styles.backdrop, { backgroundColor: palette.overlay }]}>
        <View style={[styles.card, { backgroundColor: palette.surface }]}>
          <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
          {message ? (
            <Text style={[styles.message, { color: palette.textMuted }]}>{message}</Text>
          ) : null}
          {children}
          <View style={styles.actions}>
            {actions.map((action) => (
              <AppButton
                key={action.label}
                label={action.label}
                onPress={action.onPress}
                variant={action.variant ?? 'primary'}
                style={styles.actionButton}
              />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 20,
    padding: 22,
    gap: 12,
  },
  title: { fontSize: 20, fontWeight: '800' },
  message: { fontSize: 15, lineHeight: 21 },
  actions: { gap: 10, marginTop: 6 },
  actionButton: { width: '100%' },
});
