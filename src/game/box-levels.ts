// Angles in degrees, 0 at the top, clockwise. Track 0 is the outer one.
export const radii = [78, 48] as const;
export type Note = 'f3' | 'a3' | 'd4' | 'f4' | 'g4' | 'a4' | 'c5' | 'd5' | 'f5';
export type Hole = { at: number; track: number; note: Note };
// start is where the arm waits and where it changes track, far from any hole.
export type Level = { start: number; tracks: number; holes: Hole[] };

const ring = (track: number, notes: [number, Note][]): Hole[] =>
  notes.map(([at, note]) => ({ at, track, note }));

// Original melodies in F major pentatonic. The spacing is the rhythm.
export const levels: Level[] = [
  {
    start: 315,
    tracks: 1,
    holes: ring(0, [
      [0, 'f4'],
      [90, 'a4'],
      [180, 'd5'],
      [270, 'c5'],
    ]),
  },
  {
    start: 338,
    tracks: 1,
    holes: ring(0, [
      [0, 'f4'],
      [60, 'a4'],
      [90, 'c5'],
      [150, 'd5'],
      [180, 'f5'],
      [240, 'd5'],
      [270, 'c5'],
      [315, 'g4'],
    ]),
  },
  {
    start: 344,
    tracks: 2,
    holes: [
      ...ring(0, [
        [0, 'd5'],
        [45, 'f5'],
        [120, 'c5'],
        [165, 'd5'],
        [240, 'a4'],
        [285, 'c5'],
      ]),
      ...ring(1, [
        [80, 'f3'],
        [200, 'a3'],
        [320, 'd4'],
      ]),
    ],
  },
];
