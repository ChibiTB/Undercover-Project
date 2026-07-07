import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { SoundManager } from '../audio/SoundManager';
import { STRINGS, UIStrings } from '../i18n/strings';
import { darkPalette, lightPalette, ThemePalette } from '../theme/colors';
import type { Language, ThemeMode } from '../types/game';

interface SettingsValue {
  language: Language;
  themeMode: ThemeMode;
  soundEnabled: boolean;
  setLanguage: (language: Language) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setSoundEnabled: (enabled: boolean) => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    SoundManager.setEnabled(soundEnabled);
  }, [soundEnabled]);

  const value = useMemo(
    () => ({ language, themeMode, soundEnabled, setLanguage, setThemeMode, setSoundEnabled }),
    [language, themeMode, soundEnabled]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const value = useContext(SettingsContext);
  if (!value) {
    throw new Error('useSettings must be used inside SettingsProvider');
  }
  return value;
}

export interface Theme {
  palette: ThemePalette;
  isDark: boolean;
}

export function useTheme(): Theme {
  const { themeMode } = useSettings();
  const systemScheme = useColorScheme();
  const isDark = themeMode === 'system' ? systemScheme === 'dark' : themeMode === 'dark';
  return useMemo(() => ({ palette: isDark ? darkPalette : lightPalette, isDark }), [isDark]);
}

export function useStrings(): UIStrings {
  const { language } = useSettings();
  return STRINGS[language];
}
