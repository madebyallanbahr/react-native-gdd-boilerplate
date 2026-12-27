// Graphics levels: a first guess from the device, corrected by real frames.
// Pure: the caller reads the device and the clock, and saves the choice.
export type Level = 'low' | 'medium' | 'high';
/** What the player picks. `auto` guesses and may go down by itself. */
export type Choice = 'auto' | Level;

export type Graphics = {
  /** Physical pixels drawn for each point, at most. */
  pixels: number;
  /** Samples for smooth edges. expo-gl only reads it on iOS. */
  samples: number;
  /** Sharpness of textures seen at an angle. */
  anisotropy: number;
  /** Metal that mirrors the room. */
  reflections: boolean;
  /** Glow, dust, steam and small idle moves. */
  effects: boolean;
};
// Starting points, not measurements. Tune them with docs/DEVICES.md.
export const levels: Record<Level, Graphics> = {
  low: {
    pixels: 1.25,
    samples: 2,
    anisotropy: 1,
    reflections: false,
    effects: false,
  },
  medium: {
    pixels: 2,
    samples: 4,
    anisotropy: 4,
    reflections: true,
    effects: true,
  },
  high: {
    pixels: 3,
    samples: 4,
    anisotropy: 8,
    reflections: true,
    effects: true,
  },
};

export type Phone = {
  /** Bytes, from Device.totalMemory. The system reports less than the box. */
  memory: number | null;
  /** From Device.deviceYearClass. */
  year: number | null;
};
const GB = 1024 ** 3;
/** Weakest sign wins, and an unknown device starts in the middle. */
export function guess({ memory, year }: Phone): Level {
  if ((memory && memory < 3.5 * GB) || (year && year < 2019)) return 'low';
  if (memory && memory > 7 * GB && year && year >= 2022) return 'high';
  return 'medium';
}

/** How much the view shrinks before it is scaled back to its size. */
export const shrink = (level: Level, density: number) =>
  Math.min(1, levels[level].pixels / density);

export type Watch = { level: Level; frames: readonly number[]; skip: number };
/** Frames of loading and of the first shaders say nothing about the game. */
const WARM = 60;
const WINDOW = 120;
export const watch = (level: Level): Watch => ({
  level,
  frames: [],
  skip: WARM,
});

/** Counts one frame, in ms, and goes one level down when one in ten of the
 * last ones took over 1.6 times the target. It never goes back up alone: a
 * picture that keeps changing is worse than a simple one. */
export function frame(now: Watch, ms: number, target = 1000 / 60): Watch {
  // A pause of the app is not a slow frame.
  if (ms > 250) return { ...now, skip: Math.max(now.skip, 10) };
  if (now.skip) return { ...now, skip: now.skip - 1 };
  const frames = [...now.frames, ms];
  if (frames.length < WINDOW) return { ...now, frames };
  const slow = frames.filter((time) => time > target * 1.6).length;
  if (slow <= WINDOW / 10 || now.level === 'low') return { ...now, frames: [] };
  return watch(now.level === 'high' ? 'medium' : 'low');
}
