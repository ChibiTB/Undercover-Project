import React from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { ScreenContainer } from '../components/ScreenContainer';
import { SegmentedControl } from '../components/SegmentedControl';
import { Stepper } from '../components/Stepper';
import { LIMITS, TIMER_OPTIONS } from '../constants/limits';
import { ALL_CATEGORIES, getFilteredPairs } from '../data/wordBank';
import { format, UIStrings } from '../i18n/strings';
import { countPlainCivilians, validateConfig } from '../logic/engine';
import { useGame } from '../state/GameContext';
import { useSettings, useStrings, useTheme } from '../state/SettingsContext';
import type { CategoryId, Difficulty, TimerSetting } from '../types/game';

function categoryLabel(strings: UIStrings, category: CategoryId): string {
  const labels: Record<CategoryId, string> = {
    foodDrink: strings.catFoodDrink,
    animals: strings.catAnimals,
    sports: strings.catSports,
    technology: strings.catTechnology,
    nature: strings.catNature,
    geography: strings.catGeography,
    popCulture: strings.catPopCulture,
    jobs: strings.catJobs,
    household: strings.catHousehold,
    mythology: strings.catMythology,
    science: strings.catScience,
    fashion: strings.catFashion,
    music: strings.catMusic,
    movies: strings.catMovies,
    history: strings.catHistory,
  };
  return labels[category];
}

export function SetupScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const { language } = useSettings();
  const config = state.config;

  const errors = validateConfig(config);
  const pairCount = getFilteredPairs(config.categories, config.difficulty).length;
  const civilians = countPlainCivilians(config);

  const difficultyOptions: { value: Difficulty; label: string }[] = [
    { value: 'easy', label: strings.diffEasy },
    { value: 'hard', label: strings.diffHard },
    { value: 'mixed', label: strings.diffMixed },
  ];
  const difficultyHint =
    config.difficulty === 'easy'
      ? strings.diffEasyHint
      : config.difficulty === 'hard'
        ? strings.diffHardHint
        : strings.diffMixedHint;

  const timerOptions: { value: TimerSetting; label: string }[] = TIMER_OPTIONS.map((seconds) => ({
    value: seconds,
    label: seconds === 0 ? strings.timerOff : `${seconds}s`,
  }));

  const toggleCategory = (category: CategoryId) => {
    const selected = config.categories.includes(category);
    const categories = selected
      ? config.categories.filter((c) => c !== category)
      : [...config.categories, category];
    dispatch({ type: 'PATCH_CONFIG', patch: { categories } });
  };

  const sectionTitle = (label: string) => (
    <Text style={[styles.sectionTitle, { color: palette.textMuted }]}>{label}</Text>
  );

  return (
    <ScreenContainer scroll contentStyle={styles.content}>
      <View style={styles.headerRow}>
        <AppButton
          label={strings.back}
          variant="ghost"
          onPress={() => dispatch({ type: 'GO_HOME' })}
          style={styles.backButton}
        />
        <Text style={[styles.title, { color: palette.text }]}>{strings.setupTitle}</Text>
      </View>

      {/* Players */}
      {sectionTitle(strings.playersSection)}
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <Stepper
          label={strings.playerCount}
          value={config.players.length}
          min={LIMITS.minPlayers}
          max={LIMITS.maxPlayers}
          onChange={(count) =>
            dispatch({ type: 'SET_PLAYER_COUNT', count, defaultPlayerName: strings.defaultPlayerName })
          }
        />
        <Text style={[styles.subLabel, { color: palette.textMuted }]}>{strings.playerNames}</Text>
        {config.players.map((player, index) => (
          <View key={player.id} style={styles.nameRow}>
            <Text style={[styles.nameIndex, { color: palette.textMuted }]}>{index + 1}.</Text>
            <TextInput
              accessibilityLabel={`${strings.playerNames} ${index + 1}`}
              value={player.name}
              onChangeText={(name) => dispatch({ type: 'RENAME_PLAYER', id: player.id, name })}
              maxLength={LIMITS.maxNameLength}
              placeholder={`${strings.defaultPlayerName} ${index + 1}`}
              placeholderTextColor={palette.textMuted}
              style={[
                styles.nameInput,
                {
                  backgroundColor: palette.inputBackground,
                  borderColor: palette.border,
                  color: palette.text,
                },
              ]}
            />
          </View>
        ))}
      </View>

      {/* Roles */}
      {sectionTitle(strings.rolesSection)}
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <Stepper
          label={strings.undercoverLabel}
          hint={strings.undercoverDesc}
          value={config.undercoverCount}
          min={LIMITS.minUndercover}
          max={LIMITS.maxUndercover}
          onChange={(undercoverCount) => dispatch({ type: 'PATCH_CONFIG', patch: { undercoverCount } })}
        />
        <Stepper
          label={strings.mrWhiteLabel}
          hint={strings.mrWhiteDesc}
          value={config.mrWhiteCount}
          min={LIMITS.minMrWhite}
          max={LIMITS.maxMrWhite}
          onChange={(mrWhiteCount) => dispatch({ type: 'PATCH_CONFIG', patch: { mrWhiteCount } })}
        />
        <View style={styles.switchRow}>
          <View style={styles.switchLabels}>
            <Text style={[styles.switchLabel, { color: palette.text }]}>
              🔎 {strings.detectiveLabel}
            </Text>
            <Text style={[styles.hint, { color: palette.textMuted }]}>{strings.detectiveDesc}</Text>
          </View>
          <Switch
            accessibilityLabel={strings.detectiveLabel}
            value={config.detectiveEnabled}
            onValueChange={(detectiveEnabled) =>
              dispatch({ type: 'PATCH_CONFIG', patch: { detectiveEnabled } })
            }
            trackColor={{ true: palette.primary, false: palette.surfaceAlt }}
          />
        </View>
        <View style={styles.switchRow}>
          <View style={styles.switchLabels}>
            <Text style={[styles.switchLabel, { color: palette.text }]}>
              🎭 {strings.doubleAgentLabel}
            </Text>
            <Text style={[styles.hint, { color: palette.textMuted }]}>{strings.doubleAgentDesc}</Text>
          </View>
          <Switch
            accessibilityLabel={strings.doubleAgentLabel}
            value={config.doubleAgentEnabled}
            onValueChange={(doubleAgentEnabled) =>
              dispatch({ type: 'PATCH_CONFIG', patch: { doubleAgentEnabled } })
            }
            trackColor={{ true: palette.primary, false: palette.surfaceAlt }}
          />
        </View>
        <Text style={[styles.civiliansLine, { color: palette.textMuted }]}>
          👤 {strings.civiliansLabel}: {Math.max(civilians, 0)}
        </Text>
      </View>

      {/* Difficulty */}
      {sectionTitle(strings.difficultyLabel)}
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <SegmentedControl
          options={difficultyOptions}
          value={config.difficulty}
          onChange={(difficulty) => dispatch({ type: 'PATCH_CONFIG', patch: { difficulty } })}
        />
        <Text style={[styles.hint, { color: palette.textMuted }]}>{difficultyHint}</Text>
      </View>

      {/* Categories */}
      {sectionTitle(strings.categoriesLabel)}
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <View style={styles.categoryActions}>
          <AppButton
            label={strings.selectAll}
            variant="ghost"
            onPress={() => dispatch({ type: 'PATCH_CONFIG', patch: { categories: [...ALL_CATEGORIES] } })}
            style={styles.categoryActionButton}
          />
          <AppButton
            label={strings.clearAll}
            variant="ghost"
            onPress={() => dispatch({ type: 'PATCH_CONFIG', patch: { categories: [] } })}
            style={styles.categoryActionButton}
          />
        </View>
        <View style={styles.chipWrap}>
          {ALL_CATEGORIES.map((category) => {
            const selected = config.categories.includes(category);
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => toggleCategory(category)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? palette.primary : palette.surfaceAlt,
                  },
                ]}
              >
                <Text
                  style={[styles.chipText, { color: selected ? palette.onPrimary : palette.text }]}
                >
                  {categoryLabel(strings, category)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.hint, { color: palette.textMuted }]}>
          {format(strings.pairsAvailable, { n: pairCount })}
        </Text>
      </View>

      {/* Timer */}
      {sectionTitle(strings.timerLabel)}
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <SegmentedControl
          options={timerOptions}
          value={config.timerSeconds}
          onChange={(timerSeconds) => dispatch({ type: 'PATCH_CONFIG', patch: { timerSeconds } })}
        />
      </View>

      {/* Validation + start */}
      {errors.length > 0 && (
        <View style={[styles.errorCard, { backgroundColor: palette.surface, borderColor: palette.danger }]}>
          {errors.map((error) => (
            <Text key={error} style={[styles.errorText, { color: palette.danger }]}>
              • {strings[error]}
            </Text>
          ))}
        </View>
      )}
      <AppButton
        label={strings.startGame}
        disabled={errors.length > 0}
        onPress={() => dispatch({ type: 'START_GAME', language })}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 10, paddingBottom: 48 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  backButton: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 14 },
  title: { fontSize: 26, fontWeight: '800', flex: 1 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 10,
  },
  card: { borderRadius: 16, padding: 16, gap: 8 },
  subLabel: { fontSize: 13, fontWeight: '600', marginTop: 6 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nameIndex: { width: 24, fontSize: 14, textAlign: 'right' },
  nameInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 15,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 6,
  },
  switchLabels: { flex: 1 },
  switchLabel: { fontSize: 16, fontWeight: '600' },
  hint: { fontSize: 13, marginTop: 2, lineHeight: 18 },
  civiliansLine: { fontSize: 14, fontWeight: '600', marginTop: 4 },
  categoryActions: { flexDirection: 'row', gap: 8 },
  categoryActionButton: { flex: 1, minHeight: 40, paddingVertical: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipText: { fontSize: 13, fontWeight: '600' },
  errorCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 4 },
  errorText: { fontSize: 14, fontWeight: '600' },
});
