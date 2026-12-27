// Turns the panorama from workshop.py into the blurred reflection atlas that
// three.js reads directly. Phones then skip a float render at start.
// Usage: node scripts/art/light.mjs <around.png> <shop-light.png>
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chromium } from '@playwright/test';

const [, , from, to] = process.argv;
const page = `<canvas id="c"></canvas><script type="module">
import * as THREE from '/three.module.js';
const renderer = new THREE.WebGLRenderer({ canvas: c });
const photo = await new THREE.ImageLoader().loadAsync('/around.png');
const pen = new OffscreenCanvas(photo.width, photo.height).getContext('2d');
pen.drawImage(photo, 0, 0);
// Two photo-studio panels nobody sees: they draw the shine on lacquer and
// brass that the clipped window is too small to give.
const panel = (u, v, w, h, color) => {
  pen.filter = 'blur(3px)';
  pen.fillStyle = color;
  pen.fillRect((u - w / 2) * photo.width, (v - h / 2) * photo.height, w * photo.width, h * photo.height);
};
panel(0.22, 0.25, 0.2, 0.09, '#fff1dc');
panel(0.7, 0.34, 0.07, 0.2, '#ffe2bd');
const map = new THREE.CanvasTexture(pen.canvas);
map.mapping = THREE.EquirectangularReflectionMapping;
map.colorSpace = THREE.SRGBColorSpace;
const target = new THREE.PMREMGenerator(renderer).fromEquirectangular(map);
const { width, height } = target;
const half = new Uint16Array(width * height * 4);
renderer.readRenderTargetPixels(target, 0, 0, width, height, half);
const out = new OffscreenCanvas(width, height).getContext('2d');
const image = out.createImageData(width, height);
const srgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
for (let i = 0; i < half.length; i++) {
  const v = THREE.DataUtils.fromHalfFloat(half[i]);
  image.data[i] = i % 4 === 3 ? 255 : Math.round(255 * srgb(Math.min(1, Math.max(0, v))));
}
// Row 0 of the target is the bottom, and the game uploads without flipping,
// so the first row of the file must be row 0 as well.
out.putImageData(image, 0, 0);
const blob = await out.canvas.convertToBlob({ type: 'image/png' });
window.result = [...new Uint8Array(await blob.arrayBuffer())];
</script>`;
const files = {
  '/': ['text/html', page],
  '/around.png': ['image/png', readFileSync(from)],
  '/three.module.js': [
    'text/javascript',
    readFileSync('node_modules/three/build/three.module.js'),
  ],
  '/three.core.js': [
    'text/javascript',
    readFileSync('node_modules/three/build/three.core.js'),
  ],
};
const server = createServer((request, response) => {
  const [type, body] = files[request.url] ?? ['text/plain', ''];
  response.setHeader('content-type', type).end(body);
}).listen(0, '127.0.0.1');
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const tab = await browser.newPage();
  tab.on('pageerror', (error) => console.error(error.message));
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab.waitForFunction('window.result', undefined, { timeout: 60000 });
  writeFileSync(to, Buffer.from(await tab.evaluate('window.result')));
} finally {
  await browser.close();
  server.close();
}
