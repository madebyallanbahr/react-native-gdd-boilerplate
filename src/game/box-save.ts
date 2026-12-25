// Stored settings are untrusted: damaged or edited values fall back safely.
export type Settings = {
  assisted: boolean;
  sound: boolean;
  vibration: boolean;
};
export const defaults: Settings = {
  assisted: false,
  sound: true,
  vibration: true,
};

export function parse(raw: string | null): Settings {
  try {
    const data = JSON.parse(raw ?? '');
    const flag = (key: keyof Settings) =>
      typeof data?.[key] === 'boolean' ? data[key] : defaults[key];
    return {
      assisted: flag('assisted'),
      sound: flag('sound'),
      vibration: flag('vibration'),
    };
  } catch {
    return defaults;
  }
}
