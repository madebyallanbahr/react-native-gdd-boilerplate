// Every value to adjust after playing Caixa de Música lives here.
// Times are in seconds. Reach is how far the ring may be from a hole, in disc
// units (the disc radius is 100), so both tracks forgive the same distance.
export type Tuning = { turn: number; reach: number; rope: number };

// rope counts turns of the arm. Infinity means the box never stops.
export const tuning: { normal: Tuning; assisted: Tuning }[] = [
  {
    normal: { turn: 6, reach: 16, rope: Infinity },
    assisted: { turn: 9, reach: 19, rope: Infinity },
  },
  {
    normal: { turn: 5, reach: 12.5, rope: 8 },
    assisted: { turn: 8, reach: 19, rope: Infinity },
  },
  {
    normal: { turn: 4.8, reach: 12, rope: 12 },
    assisted: { turn: 8, reach: 19, rope: Infinity },
  },
];

export const pace = {
  wait: 0.9, // the arm stands still before each phase or retry
  rest: 0.7, // the last note rings before the box rewinds
  rewind: 0.7, // the arm runs to the first note of the melody
  lock: 0.12, // a second touch this close is ignored
};

// Seconds between play() and the sound. Notes already on the disc start this
// much earlier, so they sound when the arm passes. Measured on an iPhone: 160
// ms in the median. Other platforms wait for their own measure. A touch cannot
// be known in advance, so its sound gains nothing from this.
export const lead = { ios: 0.16, android: 0, web: 0, most: 0.2 };
