import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SoundManager } from '../audio/SoundManager';
import { AppButton } from '../components/AppButton';
import { RoleBadge } from '../components/RoleBadge';
import { ScreenContainer } from '../components/ScreenContainer';
import { format } from '../i18n/strings';
import { computeMvp } from '../logic/engine';
import { useGame } from '../state/GameContext';
import { useSettings, useStrings, useTheme } from '../state/SettingsContext';

export function PostGameScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const { language } = useSettings();

  const mvpVoter = state.players[state.mvpVoterIndex];
  const mvpDone = !mvpVoter;
  const mvp = computeMvp(state.mvpBallots);

  const clueCount = (playerId: string): number =>
    state.clues.filter((clue) => clue.playerId === playerId).length;

  return (
    <ScreenContainer scroll contentStyle={styles.content}>
      <Text style={[styles.title, { color: palette.text }]}>{strings.fullRevealTitle}</Text>

      {/* Full reveal of roles and words */}
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        {state.players.map((player) => (
          <View key={player.id} style={[styles.revealRow, { borderBottomColor: palette.border }]}>
            <View style={styles.revealInfo}>
              <Text style={[styles.playerName, { color: palette.text }]} numberOfLines={1}>
                {player.name}
                {mvpDone && mvp.top.includes(player.id) ? ' 👑' : ''}
              </Text>
              <Text style={[styles.playerMeta, { color: palette.textMuted }]}>
                {player.alive
                  ? strings.survived
                  : format(strings.outInRound, { n: player.eliminatedRound ?? 0 })}
                {'  ·  '}
                {format(strings.cluesGivenLabel, { n: clueCount(player.id) })}
              </Text>
            </View>
            <View style={styles.revealRole}>
              <RoleBadge role={player.role} />
              <Text style={[styles.playerWord, { color: palette.text }]} numberOfLines={1}>
                {player.word ?? strings.blankCard}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* MVP: vote flow, then the crowned result */}
      <Text style={[styles.sectionTitle, { color: palette.textMuted }]}>{strings.mvpVoteTitle}</Text>
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        {mvpDone ? (
          <View style={styles.mvpResult}>
            <Text style={styles.mvpCrown}>👑</Text>
            {mvp.top.length > 0 ? (
              mvp.top.map((playerId) => (
                <View key={playerId} style={styles.mvpWinnerRow}>
                  <Text style={[styles.mvpName, { color: palette.text }]}>
                    {state.players.find((player) => player.id === playerId)?.name ?? '?'}
                  </Text>
                  <Text style={[styles.mvpVotes, { color: palette.textMuted }]}>
                    {strings.mvpWinner} · {format(strings.mvpVotesCount, { n: mvp.counts[playerId] })}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={[styles.playerMeta, { color: palette.textMuted }]}>—</Text>
            )}
          </View>
        ) : (
          <View style={styles.mvpVoting}>
            <Text style={[styles.mvpPrompt, { color: palette.text }]}>
              {format(strings.mvpVotePrompt, { name: mvpVoter.name })}
            </Text>
            <View style={styles.chipWrap}>
              {state.players
                .filter((player) => player.id !== mvpVoter.id)
                .map((player) => (
                  <Pressable
                    key={player.id}
                    accessibilityRole="button"
                    onPress={() => {
                      SoundManager.play('vote');
                      dispatch({ type: 'CAST_MVP_VOTE', targetId: player.id });
                    }}
                    style={({ pressed }) => [
                      styles.chip,
                      { backgroundColor: palette.surfaceAlt, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: palette.text }]}>{player.name}</Text>
                  </Pressable>
                ))}
            </View>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <AppButton
          label={strings.playAgain}
          onPress={() => dispatch({ type: 'PLAY_AGAIN', language })}
        />
        <AppButton
          label={strings.changeSetup}
          variant="secondary"
          onPress={() => dispatch({ type: 'GO_SETUP', defaultPlayerName: strings.defaultPlayerName })}
        />
        <AppButton
          label={strings.goHome}
          variant="ghost"
          onPress={() => dispatch({ type: 'ABANDON_GAME' })}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14, paddingBottom: 48 },
  title: { fontSize: 26, fontWeight: '800', marginTop: 8 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 8,
  },
  card: { borderRadius: 18, padding: 16, gap: 12 },
  revealRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  revealInfo: { flex: 1, gap: 2 },
  playerName: { fontSize: 16, fontWeight: '700' },
  playerMeta: { fontSize: 13 },
  revealRole: { alignItems: 'flex-end', gap: 4 },
  playerWord: { fontSize: 14, fontWeight: '600' },
  mvpResult: { alignItems: 'center', gap: 6 },
  mvpCrown: { fontSize: 44 },
  mvpWinnerRow: { alignItems: 'center', gap: 2 },
  mvpName: { fontSize: 20, fontWeight: '800' },
  mvpVotes: { fontSize: 13, fontWeight: '600' },
  mvpVoting: { gap: 10 },
  mvpPrompt: { fontSize: 16, fontWeight: '700' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 },
  chipText: { fontSize: 15, fontWeight: '600' },
  actions: { gap: 10, marginTop: 8 },
});
