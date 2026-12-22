// Stored data is untrusted: older, damaged or edited values fall back safely.
export type Save = {
  version: 1;
  best: { normal: number; assisted: number };
  assisted: boolean;
  sound: boolean;
  vibration: boolean;
};
export const fresh: Save = {
  version: 1,
  best: { normal: 0, assisted: 0 },
  assisted: false,
  sound: true,
  vibration: true,
};

const count = (value: unknown) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0
    ? value
    : 0;
const flag = (value: unknown, fallback: boolean) =>
  typeof value === 'boolean' ? value : fallback;

export function parse(raw: string | null): Save {
  try {
    const data = JSON.parse(raw ?? '');
    if (data?.version !== 1) return fresh;
    return {
      version: 1,
      best: {
        normal: count(data.best?.normal),
        assisted: count(data.best?.assisted),
      },
      assisted: flag(data.assisted, fresh.assisted),
      sound: flag(data.sound, fresh.sound),
      vibration: flag(data.vibration, fresh.vibration),
    };
  } catch {
    return fresh;
  }
}

export function record(save: Save, score: number, assisted: boolean): Save {
  const mode = assisted ? 'assisted' : 'normal';
  if (score <= save.best[mode]) return save;
  return { ...save, best: { ...save.best, [mode]: score } };
}
