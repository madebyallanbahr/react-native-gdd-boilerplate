// The images of Caixa de Música. Sources are listed in assets/game/manifest.json
// and the recipe is in art/caixa. Sizes and places live in box-scenes.ts.
import type { ImageSourcePropType } from 'react-native';
import type { Pose } from '@/components/box-moves';
import type { Piece } from '@/components/box-scenes';

type Pair = { plain: ImageSourcePropType; painted: ImageSourcePropType };
// The first image has no paint and carries the shadows. The second has paint.
export const art: Record<Piece, Pair> = {
  row: {
    plain: require('../../assets/game/caixa-fila-0.png'),
    painted: require('../../assets/game/caixa-fila-1.png'),
  },
  middle: {
    plain: require('../../assets/game/caixa-meio-0.png'),
    painted: require('../../assets/game/caixa-meio-1.png'),
  },
  far: {
    plain: require('../../assets/game/caixa-longe-0.png'),
    painted: require('../../assets/game/caixa-longe-1.png'),
  },
  side: {
    plain: require('../../assets/game/caixa-direita-0.png'),
    painted: require('../../assets/game/caixa-direita-1.png'),
  },
  house: {
    plain: require('../../assets/game/caixa-casa-0.png'),
    painted: require('../../assets/game/caixa-casa-1.png'),
  },
  near: {
    plain: require('../../assets/game/caixa-perto-0.png'),
    painted: require('../../assets/game/caixa-perto-1.png'),
  },
  room: {
    plain: require('../../assets/game/caixa-sala-0.png'),
    painted: require('../../assets/game/caixa-sala-1.png'),
  },
  woman: {
    plain: require('../../assets/game/caixa-mulher-0.png'),
    painted: require('../../assets/game/caixa-mulher-1.png'),
  },
  willow: {
    plain: require('../../assets/game/caixa-salgueiro-0.png'),
    painted: require('../../assets/game/caixa-salgueiro-1.png'),
  },
  reeds: {
    plain: require('../../assets/game/caixa-capim-0.png'),
    painted: require('../../assets/game/caixa-capim-1.png'),
  },
  runner: {
    plain: require('../../assets/game/caixa-homem-0.png'),
    painted: require('../../assets/game/caixa-homem-1.png'),
  },
};

export type Drawing = {
  w: number;
  h: number;
  x: number;
  y: number;
  source: ImageSourcePropType;
};
// Each pose is one drawing, bent from the same print. x and y place it inside
// the frame of the fox. The hat is a second drawing, over the head.
export const fox: Record<Pose | 'plain', Drawing> = {
  plain: {
    w: 249.7,
    h: 397.2,
    x: 71.6,
    y: -2.0,
    source: require('../../assets/game/caixa-raposa-sem-cor.png'),
  },
  'fica-d': {
    w: 249.7,
    h: 397.2,
    x: 71.6,
    y: -2.0,
    source: require('../../assets/game/caixa-raposa-fica-d.png'),
  },
  'fica-e': {
    w: 345.5,
    h: 342.1,
    x: -26.0,
    y: 53.6,
    source: require('../../assets/game/caixa-raposa-fica-e.png'),
  },
  'pousa-d': {
    w: 344.1,
    h: 329.0,
    x: 30.6,
    y: 65.1,
    source: require('../../assets/game/caixa-raposa-pousa-d.png'),
  },
  'pousa-e': {
    w: 397.9,
    h: 313.1,
    x: -28.0,
    y: 80.6,
    source: require('../../assets/game/caixa-raposa-pousa-e.png'),
  },
  'volta-d': {
    w: 219.3,
    h: 421.4,
    x: 83.1,
    y: -19.5,
    source: require('../../assets/game/caixa-raposa-volta-d.png'),
  },
  'volta-e': {
    w: 324.8,
    h: 356.6,
    x: -24.5,
    y: 38.1,
    source: require('../../assets/game/caixa-raposa-volta-e.png'),
  },
  arma: {
    w: 317.9,
    h: 336.6,
    x: 3.0,
    y: 57.6,
    source: require('../../assets/game/caixa-raposa-arma.png'),
  },
  salta: {
    w: 309.0,
    h: 398.6,
    x: 30.6,
    y: -3.5,
    source: require('../../assets/game/caixa-raposa-salta.png'),
  },
  ar: {
    w: 337.2,
    h: 372.4,
    x: 17.5,
    y: 22.0,
    source: require('../../assets/game/caixa-raposa-ar.png'),
  },
};
export const hat: Record<Pose | 'plain', Drawing> = {
  plain: {
    w: 236.6,
    h: 127.6,
    x: 50.6,
    y: -6.5,
    source: require('../../assets/game/caixa-aba-sem-cor.png'),
  },
  'fica-d': {
    w: 236.6,
    h: 127.6,
    x: 50.6,
    y: -6.5,
    source: require('../../assets/game/caixa-aba-fica-d.png'),
  },
  'fica-e': {
    w: 244.8,
    h: 125.5,
    x: -32.1,
    y: 24.5,
    source: require('../../assets/game/caixa-aba-fica-e.png'),
  },
  'pousa-d': {
    w: 272.4,
    h: 109.7,
    x: 13.0,
    y: 42.1,
    source: require('../../assets/game/caixa-aba-pousa-d.png'),
  },
  'pousa-e': {
    w: 272.4,
    h: 89.7,
    x: -44.1,
    y: 55.6,
    source: require('../../assets/game/caixa-aba-pousa-e.png'),
  },
  'volta-d': {
    w: 227.6,
    h: 135.2,
    x: 63.1,
    y: -26.5,
    source: require('../../assets/game/caixa-aba-volta-d.png'),
  },
  'volta-e': {
    w: 235.9,
    h: 130.3,
    x: -31.1,
    y: 8.5,
    source: require('../../assets/game/caixa-aba-volta-e.png'),
  },
  arma: {
    w: 262.8,
    h: 102.8,
    x: -9.5,
    y: 31.1,
    source: require('../../assets/game/caixa-aba-arma.png'),
  },
  salta: {
    w: 231.0,
    h: 122.1,
    x: 15.5,
    y: -33.6,
    source: require('../../assets/game/caixa-aba-salta.png'),
  },
  ar: {
    w: 244.1,
    h: 113.1,
    x: 4.5,
    y: -7.0,
    source: require('../../assets/game/caixa-aba-ar.png'),
  },
};
// The whole hat, without the holes where the paw and the ear were.
export const loose: Drawing = {
  w: 248.3,
  h: 111.7,
  x: 2.0,
  y: 2.5,
  source: require('../../assets/game/caixa-chapeu.png'),
};

export const grain = {
  sky: require('../../assets/game/caixa-grao-ceu.png'),
  ground: require('../../assets/game/caixa-grao-chao.png'),
};
// Shapes with no colour of their own. The stage tints them.
export const roads: Record<1 | 2 | 3, ImageSourcePropType> = {
  1: require('../../assets/game/caixa-rua-1.png'),
  2: require('../../assets/game/caixa-rua-2.png'),
  3: require('../../assets/game/caixa-rua-3.png'),
};
export const stars: ImageSourcePropType[] = [
  require('../../assets/game/caixa-estrela-1.png'),
  require('../../assets/game/caixa-estrela-2.png'),
  require('../../assets/game/caixa-estrela-3.png'),
];
export const mist: ImageSourcePropType = require('../../assets/game/caixa-nevoa.png');
export const dust: ImageSourcePropType = require('../../assets/game/caixa-poeira.png');
export const leaves: ImageSourcePropType[] = [
  require('../../assets/game/caixa-folha-1.png'),
  require('../../assets/game/caixa-folha-2.png'),
];
