import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SoundManager } from '../audio/SoundManager';
import { AppButton } from '../components/AppButton';
import { ClueLog } from '../components/ClueLog';
import { PassDevice } from '../components/PassDevice';
import { ScreenContainer } from '../components/ScreenContainer';
import { format } from '../i18n/strings';
import { alivePlayers, eligibleVoteTargets } from '../logic/engine';
import { useGame } from '../state/GameContext';
import { useStrings, useTheme } from '../state/SettingsContext';

export function VoteScreen() {
  const { state, dispatch } = useGame();
  const strings = useStrings();
  const { palette } = useTheme();
  const [stage, setStage] = useState<'pass' | 'vote'>('pass');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const voterId = state.voterOrder[state.voterIndex];
  const voter = state.players.find((player) => player.id === voterId);

  useEffect(() => {
    setStage('pass');
    setSelectedId(null);
  }, [voterId, state.isRevote]);

  if (!voter) {
    return <ScreenContainer>{null}</ScreenContainer>;
  }

  const eligible = eligibleVoteTargets(voter.id, state.players, state.safeIds);
  const eligibleIds = new Set(eligible.map((player) => player.id));
  const candidates = alivePlayers(state.players).filter((player) => player.id !== voter.id);
  const selected = state.players.find((player) => player.id === selectedId);

  const header = (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: palette.text }]}>{strings.votePhase}</Text>
        <Text style={[styles.progress, { color: palette.textMuted }]}>
          {format(strings.votesProgress, {
            i: state.voterIndex + 1,
            n: state.voterOrder.length,
          })}
        </Text>
      </View>
      {state.isRevote && (
        <View style={[styles.banner, { backgroundColor: palette.warning }]}>
          <Text style={styles.bannerText}>{strings.revoteBanner}</Text>
        </View>
      )}
    </View>
  );

  if (stage === 'pass') {
    return (
      <ScreenContainer>
        {header}
        <PassDevice
          prompt={strings.passTo}
          name={voter.name}
          buttonLabel={format(strings.iAm, { name: voter.name })}
          note={strings.privacyNote}
          onConfirm={() => setStage('vote')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll contentStyle={styles.content}>
      {header}
      <Text style={[styles.instruction, { color: palette.text }]}>
        {format(strings.voteInstruction, { name: voter.name })}
      </Text>

      <View style={styles.grid}>
        {candidates.map((player) => {
          const isEligible = eligibleIds.has(player.id);
          const isSelected = selectedId === player.id;
          return (
            <Pressable
              key={player.id}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected, disabled: !isEligible }}
              disabled={!isEligible}
              onPress={() => setSelectedId(player.id)}
              style={[
                styles.candidate,
                {
                  backgroundColor: isSelected ? palette.danger : palette.surface,
                  opacity: isEligible ? 1 : 0.45,
                  borderColor: isSelected ? palette.danger : palette.border,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[styles.candidateName, { color: isSelected ? palette.onDanger : palette.text }]}
              >
                {player.name}
              </Text>
              {!isEligible && (
                <Text style={[styles.safeTag, { color: palette.warning }]}>{strings.tiedSafe}</Text>
              )}
            </Pressable>
          );
        })}
      </View>

      <AppButton
        label={selected ? format(strings.confirmVoteFor, { name: selected.name }) : strings.confirm}
        variant="danger"
        disabled={!selected}
        onPress={() => {
          if (selectedId !== null) {
            SoundManager.play('vote');
            dispatch({ type: 'CAST_VOTE', targetId: selectedId });
          }
        }}
      />

      <ClueLog clues={state.clues} players={state.players} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14, paddingBottom: 40 },
  header: { gap: 10 },
  headerRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 24, fontWeight: '800' },
  progress: { fontSize: 14, fontWeight: '600' },
  banner: { borderRadius: 12, padding: 12 },
  bannerText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14, textAlign: 'center' },
  instruction: { fontSize: 17, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  candidate: {
    minWidth: '46%',
    flexGrow: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 4,
  },
  candidateName: { fontSize: 17, fontWeight: '700' },
  safeTag: { fontSize: 12, fontWeight: '700' },
});
