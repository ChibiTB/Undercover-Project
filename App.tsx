import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, StatusBar as RNStatusBar } from 'react-native';

import { SoundManager } from './src/audio/SoundManager';
import { AppModal } from './src/components/AppModal';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { GameProvider, useGame } from './src/state/GameContext';
import {
  SettingsProvider,
  useStrings,
  useTheme,
} from './src/state/SettingsContext';
import { DescribeScreen } from './src/screens/DescribeScreen';
import { DetectiveScreen } from './src/screens/DetectiveScreen';
import { EliminationScreen } from './src/screens/EliminationScreen';
import { GameOverScreen } from './src/screens/GameOverScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { MrWhiteGuessScreen } from './src/screens/MrWhiteGuessScreen';
import { PostGameScreen } from './src/screens/PostGameScreen';
import { RevealScreen } from './src/screens/RevealScreen';
import { SetupScreen } from './src/screens/SetupScreen';
import { VoteScreen } from './src/screens/VoteScreen';
import type { Phase } from './src/types/game';

const IN_GAME_PHASES: Phase[] = [
  'reveal',
  'describe',
  'detective',
  'vote',
  'elimination',
  'mrWhiteGuess',
];

function PhaseRouter() {
  const { state } = useGame();
  switch (state.phase) {
    case 'home':
      return <HomeScreen />;
    case 'setup':
      return <SetupScreen />;
    case 'reveal':
      return <RevealScreen />;
    case 'describe':
      return <DescribeScreen />;
    case 'detective':
      return <DetectiveScreen />;
    case 'vote':
      return <VoteScreen />;
    case 'elimination':
      return <EliminationScreen />;
    case 'mrWhiteGuess':
      return <MrWhiteGuessScreen />;
    case 'gameOver':
      return <GameOverScreen />;
    case 'postGame':
      return <PostGameScreen />;
    default:
      return <HomeScreen />;
  }
}

/** Floating "leave game" control shown during active gameplay phases. */
function LeaveGameControl() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const [confirmVisible, setConfirmVisible] = useState(false);

  if (!IN_GAME_PHASES.includes(state.phase)) return null;

  const topOffset = Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 0) + 10 : 54;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={strings.leaveGameTitle}
        onPress={() => setConfirmVisible(true)}
        style={({ pressed }) => [
          styles.leaveButton,
          {
            top: topOffset,
            backgroundColor: palette.surfaceAlt,
            opacity: pressed ? 0.7 : 0.92,
          },
        ]}
      >
        <Text style={[styles.leaveIcon, { color: palette.textMuted }]}>✕</Text>
      </Pressable>
      <AppModal
        visible={confirmVisible}
        title={strings.leaveGameTitle}
        message={strings.leaveGameBody}
        onRequestClose={() => setConfirmVisible(false)}
        actions={[
          {
            label: strings.leave,
            variant: 'danger',
            onPress: () => {
              setConfirmVisible(false);
              dispatch({ type: 'ABANDON_GAME' });
            },
          },
          { label: strings.stay, variant: 'secondary', onPress: () => setConfirmVisible(false) },
        ]}
      />
    </>
  );
}

function AppInner() {
  const { palette, isDark } = useTheme();

  useEffect(() => {
    SoundManager.init();
    return () => {
      SoundManager.unloadAll();
    };
  }, []);

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <PhaseRouter />
      <LeaveGameControl />
    </View>
  );
}

/** Bridges the localized strings + game reset into the class-based boundary. */
function BoundaryBridge() {
  const strings = useStrings();
  const { dispatch } = useGame();
  return (
    <ErrorBoundary
      title={strings.errorTitle}
      body={strings.errorBody}
      buttonLabel={strings.restart}
      onReset={() => dispatch({ type: 'ABANDON_GAME' })}
    >
      <AppInner />
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <GameProvider>
        <BoundaryBridge />
      </GameProvider>
    </SettingsProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  leaveButton: {
    position: 'absolute',
    right: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 4,
  },
  leaveIcon: { fontSize: 17, fontWeight: '700' },
});
