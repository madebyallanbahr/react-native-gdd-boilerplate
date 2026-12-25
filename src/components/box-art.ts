// Cut-outs from the prints listed in assets/game/manifest.json. The first image
// has no paint and the second has it. Sizes are in stage units, 780 to a scene.
// x and y place the parts of the fox inside its own frame.
import type { ImageSourcePropType } from 'react-native';

type Cut = {
  w: number;
  h: number;
  x: number;
  y: number;
  plain: ImageSourcePropType;
  painted: ImageSourcePropType;
};
const cut = <T extends Record<string, Cut>>(cuts: T) => cuts;

export const art = cut({
  house: {
    w: 467.7,
    h: 740,
    x: 0,
    y: 0,
    plain: require('../../assets/game/caixa-casa-0.png'),
    painted: require('../../assets/game/caixa-casa-1.png'),
  },
  window: {
    w: 123.2,
    h: 213.1,
    x: 110.7,
    y: 274.9,
    plain: require('../../assets/game/caixa-janela-0.png'),
    painted: require('../../assets/game/caixa-janela-1.png'),
  },
  row: {
    w: 317.4,
    h: 640,
    x: 0,
    y: 0,
    plain: require('../../assets/game/caixa-fila-0.png'),
    painted: require('../../assets/game/caixa-fila-1.png'),
  },
  shop: {
    w: 358.3,
    h: 560,
    x: 0,
    y: 0,
    plain: require('../../assets/game/caixa-loja-0.png'),
    painted: require('../../assets/game/caixa-loja-1.png'),
  },
  lane: {
    w: 196.5,
    h: 520,
    x: 0,
    y: 0,
    plain: require('../../assets/game/caixa-fundo-0.png'),
    painted: require('../../assets/game/caixa-fundo-1.png'),
  },
  willow: {
    w: 818.2,
    h: 760,
    x: 0,
    y: 0,
    plain: require('../../assets/game/caixa-salgueiro-0.png'),
    painted: require('../../assets/game/caixa-salgueiro-1.png'),
  },
  reeds: {
    w: 867.8,
    h: 150,
    x: 0,
    y: 0,
    plain: require('../../assets/game/caixa-capim-0.png'),
    painted: require('../../assets/game/caixa-capim-1.png'),
  },
  runner: {
    w: 267.7,
    h: 171.0,
    x: 0.0,
    y: 0.0,
    plain: require('../../assets/game/caixa-homem-0.png'),
    painted: require('../../assets/game/caixa-homem-1.png'),
  },
  near: {
    w: 543.3,
    h: 1089.0,
    x: 0.0,
    y: 0.0,
    plain: require('../../assets/game/caixa-perto-0.png'),
    painted: require('../../assets/game/caixa-perto-1.png'),
  },
  sill: {
    w: 267.5,
    h: 461.8,
    x: 239.5,
    y: 215.7,
    plain: require('../../assets/game/caixa-vigia-0.png'),
    painted: require('../../assets/game/caixa-vigia-1.png'),
  },
  wall: {
    w: 283.8,
    h: 410.0,
    x: 0.0,
    y: 0.0,
    plain: require('../../assets/game/caixa-muro-0.png'),
    painted: require('../../assets/game/caixa-muro-1.png'),
  },
  tail: {
    w: 96,
    h: 121.7,
    x: 297.2,
    y: 338.1,
    plain: require('../../assets/game/caixa-cauda-0.png'),
    painted: require('../../assets/game/caixa-cauda-1.png'),
  },
  paw: {
    w: 79.8,
    h: 37,
    x: 132.7,
    y: 314.9,
    plain: require('../../assets/game/caixa-pata-0.png'),
    painted: require('../../assets/game/caixa-pata-1.png'),
  },
  fox: {
    w: 317.7,
    h: 467.5,
    x: 3.7,
    y: 4.9,
    plain: require('../../assets/game/caixa-raposa-0.png'),
    painted: require('../../assets/game/caixa-raposa-1.png'),
  },
  hat: {
    w: 295.9,
    h: 126.6,
    x: 3.4,
    y: 4.6,
    plain: require('../../assets/game/caixa-chapeu-0.png'),
    painted: require('../../assets/game/caixa-chapeu-1.png'),
  },
  worn: {
    w: 295.3,
    h: 125,
    x: 3.7,
    y: 4.9,
    plain: require('../../assets/game/caixa-aba-0.png'),
    painted: require('../../assets/game/caixa-aba-1.png'),
  },
  bare: {
    w: 300.8,
    h: 433.8,
    x: 20.5,
    y: 38.8,
    plain: require('../../assets/game/caixa-raposa-solta-0.png'),
    painted: require('../../assets/game/caixa-raposa-solta-1.png'),
  },
});
export type Piece = keyof typeof art;
