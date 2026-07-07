import { Audio } from 'expo-av';

import eliminateWav from '../../assets/sounds/eliminate.wav';
import flipWav from '../../assets/sounds/flip.wav';
import tickWav from '../../assets/sounds/tick.wav';
import victoryWav from '../../assets/sounds/victory.wav';
import voteWav from '../../assets/sounds/vote.wav';

export type SoundName = 'flip' | 'vote' | 'eliminate' | 'victory' | 'tick';

const SOURCES: Record<SoundName, number> = {
  flip: flipWav,
  vote: voteWav,
  eliminate: eliminateWav,
  victory: victoryWav,
  tick: tickWav,
};

/**
 * Preloads and plays the game's sound effects. Every operation is
 * fail-soft: a missing or broken audio stack must never crash gameplay.
 */
class SoundManagerImpl {
  private sounds: Partial<Record<SoundName, Audio.Sound>> = {};
  private initStarted = false;
  private enabled = true;

  async init(): Promise<void> {
    if (this.initStarted) return;
    this.initStarted = true;
    try {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
      await Promise.all(
        (Object.keys(SOURCES) as SoundName[]).map(async (name) => {
          const { sound } = await Audio.Sound.createAsync(SOURCES[name], { volume: 0.9 });
          this.sounds[name] = sound;
        })
      );
    } catch (error) {
      console.warn('SoundManager: failed to initialize audio', error);
    }
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  play(name: SoundName): void {
    if (!this.enabled) return;
    const sound = this.sounds[name];
    if (!sound) return;
    sound.replayAsync().catch(() => {
      // Ignore playback failures (interrupted audio session, etc.).
    });
  }

  async unloadAll(): Promise<void> {
    const loaded = Object.values(this.sounds);
    this.sounds = {};
    this.initStarted = false;
    await Promise.all(
      loaded.map((sound) => sound?.unloadAsync().catch(() => undefined))
    );
  }
}

export const SoundManager = new SoundManagerImpl();
