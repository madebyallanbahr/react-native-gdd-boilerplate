// Where every cut-out of the paper theatre stands. Pure data and geometry, so
// tests can compare it with the images. Units: a scene is 780 wide and 1006
// tall, from the top of the screen to the edge of the stage.
export const TALL = 1006;
export const WIDE = 780;
export type Point = readonly [number, number];
type Cut = {
  w: number;
  h: number;
  base?: readonly Point[]; // the line where it touches the ground
};
const cut = <T extends Record<string, Cut>>(cuts: T): Record<keyof T, Cut> =>
  cuts;

// Sizes and bases come from art/caixa/exportar.py.
export const cuts = cut({
  row: {
    w: 336.7,
    h: 670.7,
    base: [
      [5.4, 652.8],
      [118.3, 620.2],
      [118.3, 602.5],
      [144.2, 601.1],
      [296.5, 563],
    ],
  },
  middle: {
    w: 181.5,
    h: 240,
    base: [
      [7.4, 229.1],
      [42.3, 212.5],
      [97.5, 203.3],
      [97.5, 191.4],
      [132.5, 187.7],
    ],
  },
  far: {
    w: 198.8,
    h: 135,
    base: [
      [16.1, 125.4],
      [40.9, 122.5],
      [99.8, 113],
      [140.6, 104.5],
      [188.1, 93.1],
    ],
  },
  side: {
    w: 219.3,
    h: 441.3,
    base: [
      [39.9, 360.2],
      [117.6, 391.2],
      [206.9, 426.9],
    ],
  },
  house: {
    w: 256.2,
    h: 786.4,
    base: [
      [100.8, 710.4],
      [242.4, 769.2],
    ],
  },
  near: { w: 548.5, h: 1097.1 },
  room: { w: 277.3, h: 471.3 },
  woman: { w: 192, h: 270.7 },
  willow: {
    w: 485,
    h: 652.9,
    base: [
      [262, 642.5],
      [285, 645],
    ],
  },
  reeds: { w: 800, h: 138.4 },
  runner: {
    w: 231.3,
    h: 150.7,
    base: [
      [130, 143],
      [154, 143],
    ],
  },
});
export type Piece = keyof typeof cuts;

export type Prop = {
  piece: Piece;
  note: number;
  at: Point;
  scale?: number;
  // At its note a house gives in, a plant or a person turns on its foot, and
  // the reeds slide. Nothing on the ground ever leaves it.
  move?: 'press' | 'turn' | 'slide';
  by?: number; // degrees or units
  pivot?: Point; // where it turns, in units of the piece
  spot?: readonly [number, number, number]; // shadow: centre x, y and width
};
export type Scene = {
  sky: number;
  moon: number;
  moonAt: Point;
  stars: readonly Point[];
  ground: number;
  horizon: number;
  road: 1 | 2 | 3;
  back: Prop[];
  fox?: { note: number; hat?: number; at: Point; floor: number };
  front: Prop[];
  ambient: 'fireflies' | 'mist' | 'leaves';
  ambientNote: number;
  dust?: boolean;
};

const band = [-140, 36, 212, 388, 564, 740].map((x): Prop => ({
  piece: 'reeds',
  note: 5,
  at: [x, 659],
  scale: 0.2278,
}));

export const scenes: Scene[] = [
  {
    sky: 0,
    moon: 1,
    moonAt: [140, 250],
    stars: [
      [173, 119],
      [39, 147],
      [215, 144],
      [403, 365],
      [289, 360],
      [443, 403],
      [339, 349],
      [91, 117],
    ],
    ground: 2,
    horizon: 680,
    road: 1,
    back: [
      { piece: 'far', note: 2, at: [194, 592], scale: 1.0526, move: 'press' },
      {
        piece: 'middle',
        note: 2,
        at: [-30, 515],
        scale: 1.3587,
        move: 'press',
      },
      // Only wide screens reach this one.
      { piece: 'row', note: 2, at: [-341.5, 297], move: 'press' },
    ],
    front: [
      { piece: 'room', note: 3, at: [477.6, 164.7] },
      { piece: 'woman', note: 3, at: [558.3, 384.5] },
      { piece: 'near', note: 2, at: [243, -46] },
    ],
    ambient: 'fireflies',
    ambientNote: 2,
  },
  {
    sky: 0,
    moon: 1,
    moonAt: [300, 190],
    stars: [
      [173, 119],
      [39, 147],
      [95, 136],
      [562, 241],
      [487, 109],
      [355, 309],
      [444, 235],
      [460, 384],
      [403, 365],
      [166, 265],
      [123, 205],
      [489, 263],
      [499, 213],
      [289, 360],
      [505, 327],
      [401, 59],
    ],
    ground: 6,
    horizon: 668,
    road: 2,
    back: [
      { piece: 'far', note: 4, at: [431.9, 587.9], move: 'press' },
      { piece: 'side', note: 5, at: [516.1, 395.8], move: 'press' },
      { piece: 'middle', note: 3, at: [145.5, 612.3], move: 'press' },
      { piece: 'row', note: 2, at: [-128.5, 301], move: 'press' },
      { piece: 'house', note: 5, at: [539.2, 147.6], move: 'press' },
    ],
    fox: { note: 7, at: [260, 560], floor: 948 },
    front: [],
    ambient: 'mist',
    ambientNote: 4,
    dust: true,
  },
  {
    sky: 0,
    moon: 1,
    moonAt: [390, 190],
    stars: [
      [173, 119],
      [39, 147],
      [95, 136],
      [215, 144],
      [460, 384],
      [403, 365],
      [123, 205],
      [254, 210],
      [519, 240],
      [189, 217],
      [519, 144],
      [505, 327],
      [401, 59],
      [339, 349],
    ],
    ground: 5,
    horizon: 680,
    road: 3,
    back: [
      ...band,
      {
        piece: 'willow',
        note: 3,
        at: [338, 146],
        move: 'turn',
        by: -2,
        pivot: [270, 644],
        spot: [608, 790, 92],
      },
      {
        piece: 'row',
        note: 2,
        at: [-222, 301.8],
        scale: 0.9559,
        move: 'press',
      },
      {
        piece: 'runner',
        note: 4,
        at: [532, 811],
        move: 'turn',
        by: -4,
        pivot: [142, 143],
        spot: [674, 956, 88],
      },
    ],
    fox: { note: 7, hat: 8, at: [138, 547], floor: 935 },
    front: [
      { piece: 'reeds', note: 6, at: [-810, 944], move: 'slide', by: -6 },
      { piece: 'reeds', note: 6, at: [-10, 944], move: 'slide', by: -6 },
    ],
    ambient: 'leaves',
    ambientNote: 3,
  },
];

// Where the sole of the support foot rests, inside the frame of the fox.
export const sole: Point = [184, 388];

// The right edge of the scene stays on the right edge of the stage. Short and
// wide stages show more of the street on the left, never less than the fox.
export function frame(width: number, height: number) {
  const u = Math.max(width / 900, Math.min(width / WIDE, height / 760));
  const top = TALL - height / u; // first visible unit
  return {
    u,
    top,
    x: (value: number) => width - (WIDE - value) * u,
    y: (value: number) => height - (TALL - value) * u,
    // The moon hangs lower when the sky is cut, if there is room for it.
    moon: (at: number) => (height / u > 640 ? Math.max(at, top + 104) : at),
  };
}

// How far a house gives in at its note, from 1.
export const press = 0.03;
