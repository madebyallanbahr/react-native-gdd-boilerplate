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
    // A silent loop keeps the audio output awake between notes, so a note does
    // not pay for waking it. Browsers do not need it.
    if (Platform.OS !== 'web') {
      try {
        const awake = createAudioPlayer(
          require('../../assets/game/caixa-silencio.wav'),
          {
            downloadFirst: true,
            keepAudioSessionActive: true,
            updateInterval: 60000,
          },
        );
        awake.loop = true;
        awake.play();
        all.push(awake);
      } catch {}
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

  // A note already on the disc is asked for early, and due says when the arm
  // passes it.
  const play = (name: Voice, touchedAt?: number, due?: number) => {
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
    else if (__DEV__ && due !== undefined) measure(player, name, due, true);
  };
  return { ready, play };
}

// Development only. The player clock tells when the sound really started, so it
// is read as soon as it moves. The output buffer of the device is not visible
// from here.
function measure(
  player: AudioPlayer,
  name: Voice,
  touch: number,
  loop = false,
) {
  const called = performance.now();
  // Some platforms stamp touches with another clock. Then count from play().
  const same = loop || (called >= touch && called - touch < 500);
  const touchedAt = same ? touch : called;
  const ms = (value: number) => Math.round(value);
  const poll = setInterval(() => {
    const now = performance.now();
    const heard = player.currentTime * 1000;
    if (heard <= 0 && now - called < 1000) return;
    clearInterval(poll);
    const start = heard > 0 ? `${ms(now - heard - touchedAt)} ms` : 'não tocou';
    if (loop) return console.log(`[caixa] ${name} braço→início ${start}`);
    console.log(
      `[caixa] ${name}${same ? '' : ' (sem hora do toque)'} toque→play ${ms(called - touchedAt)} ms, toque→início ${start}`,
    );
  }, 4);
}
