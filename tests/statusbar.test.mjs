import test from "node:test";
import assert from "node:assert/strict";
import { PNG } from "pngjs";
import { glyphShare, isLegible } from "../scripts/statusbar.mjs";

const dark = [16, 30, 35];
const light = [250, 248, 235];
const black = [0, 0, 0];
const white = [255, 255, 255];

// Screen of one color with clock strokes of another.
function capture(width, height, [x0, x1, y0, y1], bar, ink) {
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const glyph = x >= x0 && x < x1 && y >= y0 && y < y1 && x % 4 === 0;
      png.data.set([...(glyph ? ink : bar), 255], (y * width + x) * 4);
    }
  return png;
}

test("relógio precisa contrastar com o fundo nas duas plataformas", () => {
  for (const [platform, ...size] of [
    ["ios", 1206, 2622, [166, 278, 76, 117]],
    ["android", 320, 640, [16, 44, 6, 17]],
  ])
    for (const [bar, ink, expected] of [
      [dark, white, true],
      [dark, black, false],
      [light, black, true],
      [light, white, false],
    ])
      assert.equal(
        isLegible(glyphShare(capture(...size, bar, ink), platform)),
        expected,
      );
});
