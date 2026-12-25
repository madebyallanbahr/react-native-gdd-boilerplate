// Fails when the clock does not stand out from the bar in the smoke screenshots.
import { globSync, readFileSync } from "node:fs";
import { PNG } from "pngjs";

// Clock area as fractions of the screenshot: left, right, top, bottom.
const clock = {
  android: [0.05, 0.14, 0.005, 0.033],
  ios: [0.12, 0.25, 0.025, 0.046],
};

const luminance = (rgb) => {
  const [r, g, b] = [...rgb].map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Share of clock pixels with at least 4.5:1 contrast against the median (bar) color.
export function glyphShare(png, platform) {
  const [left, right, top, bottom] = clock[platform];
  const area = [];
  for (let y = Math.floor(top * png.height); y < bottom * png.height; y++)
    for (let x = Math.floor(left * png.width); x < right * png.width; x++) {
      const i = (y * png.width + x) * 4;
      area.push(luminance(png.data.subarray(i, i + 3)));
    }
  area.sort((a, b) => a - b);
  const bar = area[area.length >> 1];
  const contrast = (l) => (Math.max(l, bar) + 0.05) / (Math.min(l, bar) + 0.05);
  return area.filter((l) => contrast(l) >= 4.5).length / area.length;
}

export const isLegible = (share) => share > 0.03;

if (import.meta.filename === process.argv[1]) {
  const [platform, dir] = process.argv.slice(2);
  const files = globSync(`${dir}/**/takeScreenshot/*.png`);
  if (!files.length) throw Error("Nenhuma captura em " + dir);
  for (const file of files) {
    const share = glyphShare(PNG.sync.read(readFileSync(file)), platform);
    const ok = isLegible(share);
    if (!ok) process.exitCode = 1;
    console.log(
      `${ok ? "ok" : "FALHA"} ${(share * 100).toFixed(1)}% legível ${file}`,
    );
  }
}
