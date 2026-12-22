import { useEffect } from 'react';
import { Platform } from 'react-native';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

export type Cue = 'cue' | 'hit' | 'miss' | 'over';

const android = {
  cue: Haptics.AndroidHaptics.Long_Press,
  hit: Haptics.AndroidHaptics.Confirm,
  miss: Haptics.AndroidHaptics.Reject,
  over: Haptics.AndroidHaptics.Reject,
};
const vibrate = (kind: Cue) => {
  if (Platform.OS === 'android')
    return Haptics.performAndroidHapticsAsync(android[kind]);
  if (kind === 'cue')
    return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  return Haptics.notificationAsync(
    kind === 'hit'
      ? Haptics.NotificationFeedbackType.Success
      : Haptics.NotificationFeedbackType.Error,
  );
};

// Sound and vibration are extras: a device failure never stops the game.
export function useCues(sound: boolean, vibration: boolean) {
  const players = {
    cue: useAudioPlayer(require('../../assets/game/orbit-cue.wav')),
    hit: useAudioPlayer(require('../../assets/game/orbit-hit.wav')),
    miss: useAudioPlayer(require('../../assets/game/orbit-miss.wav')),
    over: useAudioPlayer(require('../../assets/game/orbit-over.wav')),
  };
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
    }).catch(() => {});
  }, []);
  return (kind: Cue) => {
    if (vibration) vibrate(kind).catch(() => {});
    if (!sound) return;
    const player = players[kind];
    player
      .seekTo(0)
      .then(() => player.play())
      .catch(() => {});
  };
}
