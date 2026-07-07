import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppModal } from '../components/AppModal';
import { ScreenContainer } from '../components/ScreenContainer';
import { SegmentedControl } from '../components/SegmentedControl';
import { useGame } from '../state/GameContext';
import { useSettings, useStrings, useTheme } from '../state/SettingsContext';
import type { Language, ThemeMode } from '../types/game';

export function HomeScreen() {
  const { dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const { language, setLanguage, themeMode, setThemeMode, soundEnabled, setSoundEnabled } =
    useSettings();
  const [rulesVisible, setRulesVisible] = useState(false);

  const languageOptions: { value: Language; label: string }[] = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' },
    { value: 'fr', label: 'Français' },
  ];
  const themeOptions: { value: ThemeMode; label: string }[] = [
    { value: 'system', label: strings.themeSystem },
    { value: 'light', label: strings.themeLight },
    { value: 'dark', label: strings.themeDark },
  ];

  return (
    <ScreenContainer scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.logo}>🕵️</Text>
        <Text style={[styles.title, { color: palette.text }]}>{strings.appName}</Text>
        <Text style={[styles.tagline, { color: palette.textMuted }]}>{strings.tagline}</Text>
      </View>

      <View style={styles.mainButtons}>
        <AppButton
          label={strings.newGame}
          onPress={() =>
            dispatch({ type: 'GO_SETUP', defaultPlayerName: strings.defaultPlayerName })
          }
        />
        <AppButton
          label={strings.howToPlay}
          variant="secondary"
          onPress={() => setRulesVisible(true)}
        />
      </View>

      <View style={[styles.settingsCard, { backgroundColor: palette.surface }]}>
        <Text style={[styles.settingLabel, { color: palette.textMuted }]}>{strings.language}</Text>
        <SegmentedControl options={languageOptions} value={language} onChange={setLanguage} />

        <Text style={[styles.settingLabel, { color: palette.textMuted }]}>{strings.theme}</Text>
        <SegmentedControl options={themeOptions} value={themeMode} onChange={setThemeMode} />

        <View style={styles.soundRow}>
          <Text style={[styles.soundLabel, { color: palette.text }]}>{strings.sound}</Text>
          <Switch
            accessibilityLabel={strings.sound}
            value={soundEnabled}
            onValueChange={setSoundEnabled}
            trackColor={{ true: palette.primary, false: palette.surfaceAlt }}
          />
        </View>
      </View>

      <AppModal
        visible={rulesVisible}
        title={strings.rulesTitle}
        onRequestClose={() => setRulesVisible(false)}
        actions={[{ label: strings.ok, onPress: () => setRulesVisible(false) }]}
      >
        <ScrollView style={styles.rulesScroll}>
          <Text style={[styles.rulesText, { color: palette.text }]}>{strings.rulesBody}</Text>
        </ScrollView>
      </AppModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 24, paddingBottom: 40 },
  hero: { alignItems: 'center', marginTop: 36, gap: 6 },
  logo: { fontSize: 72 },
  title: { fontSize: 40, fontWeight: '900', letterSpacing: 1 },
  tagline: { fontSize: 15 },
  mainButtons: { gap: 12 },
  settingsCard: { borderRadius: 18, padding: 18, gap: 10 },
  settingLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 4,
  },
  soundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  soundLabel: { fontSize: 16, fontWeight: '600' },
  rulesScroll: { maxHeight: 360 },
  rulesText: { fontSize: 15, lineHeight: 22 },
});
