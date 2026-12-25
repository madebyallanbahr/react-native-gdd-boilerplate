import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  type AudioPlayer,
  createAudioPlayer,
  setAudioModeAsync,
} from 'expo-audio';
import type { Note } from '@/game/box-levels';

export type Voice = Note | 'miss' | 'out' | 'cue';
const files: Record<Voice, number> = {
  f3: require('../../assets/game/kalimba-f3.wav'),
  a3: require('../../assets/game/kalimba-a3.wav'),
  d4: require('../../assets/game/kalimba-d4.wav'),
  f4: require('../../assets/game/kalimba-f4.wav'),
  g4: require('../../assets/game/kalimba-g4.wav'),
  a4: require('../../assets/game/kalimba-a4.wav'),
  c5: require('../../assets/game/kalimba-c5.wav'),
  d5: require('../../assets/game/kalimba-d5.wav'),
  f5: require('../../assets/game/kalimba-f5.wav'),
  miss: require('../../assets/game/kalimba-abafado.wav'),
  out: require('../../assets/game/kalimba-corda.wav'),
  cue: require('../../assets/game/kalimba-aviso.wav'),
};
// Two players per sound: a note can start again while its last ring fades.
const COPIES = 2;
const PATIENCE = 8000;

type Pool = { players: AudioPlayer[]; next: number };

// Latency comes from three choices: files on disk before the first touch,
// players already at zero, so play() needs no seek, and an audio session that
// stays active between notes.
export function useVoices(enabled: boolean) {
  const pools = useRef<Partial<Record<Voice, Pool>>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAudioModeAsync({
      // The melody is the game, so it plays with the silent switch on.
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
    }).catch(() => {});
    const all: AudioPlayer[] = [];
    try {
      for (const name of Object.keys(files) as Voice[]) {
        const players = Array.from({ length: COPIES }, () => {
          const player = createAudioPlayer(files[name], {
            downloadFirst: Platform.OS !== 'web',
            keepAudioSessionActive: true,
            updateInterval: 60000,
          });
          player.addListener('playbackStatusUpdate', (status) => {
            if (!status.didJustFinish) return;
            player.pause();
            player.seekTo(0, 0, 0).catch(() => {});
          });
          return player;
        });
        all.push(...players);
        pools.current[name] = { players, next: 0 };
      }
    } catch {
      // Without audio the game still plays.
    }
    // A failed file never blocks the game: it opens anyway after a while.
    const limit = Date.now() + PATIENCE;
    const poll = setInterval(() => {
      if (!all.every((player) => player.isLoaded) && Date.now() < limit) return;
      clearInterval(poll);
      setReady(true);
    }, 100);
    return () => {
      clearInterval(poll);
      pools.current = {};
      all.forEach((player) => player.remove());
    };
  }, []);

  const play = (name: Voice, touchedAt?: number) => {
    const pool = pools.current[name];
    if (!enabled || !pool) return;
    const player = pool.players[pool.next];
    pool.next = (pool.next + 1) % pool.players.length;
    try {
      player.play();
    } catch {
      return;
    }
    if (__DEV__ && touchedAt !== undefined) measure(player, name, touchedAt);
  };
  return { ready, play };
}

// Development only. The player clock tells when the sound really started. The
// output buffer of the device is not visible from here.
function measure(player: AudioPlayer, name: Voice, touch: number) {
  const called = performance.now();
  // Some platforms stamp touches with another clock. Then count from play().
  const same = called >= touch && called - touch < 500;
  const touchedAt = same ? touch : called;
  setTimeout(() => {
    const started = performance.now() - player.currentTime * 1000;
    const ms = (value: number) => Math.round(value);
    console.log(
      `[caixa] ${name}${same ? '' : ' (sem hora do toque)'} toque→play ${ms(called - touchedAt)} ms, toque→início ${ms(started - touchedAt)} ms`,
    );
  }, 120);
}
