// Shows a finished model as the game draws it: four sides, near and at the
// size of a small piece on the screen, with its cost. Uses the same code the game copies.
// Usage: node scripts/art/view.mjs <model.glb> <picture.png> <out.png> [light.png]
// Add --effects to see each effect of game-effects on the model instead.
// With light.png the model is lit live. Without it, the light is in the picture.
import { Buffer } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { chromium } from '@playwright/test';
import ts from 'typescript';

const effects = process.argv.includes('--effects');
const [, , glb, png, out, light] = process.argv.filter(
  (word) => word !== '--effects',
);
if (!out)
  throw Error('uso: view.mjs <modelo.glb> <textura.png> <saida.png> [luz.png]');
const code = '.agents/skills/game-rendering/code/';
const script = (file) =>
  ts
    .transpileModule(readFileSync(code + file, 'utf8'), {
      compilerOptions: { target: 'es2022', module: 'esnext' },
    })
    .outputText.replace("'./glb'", "'/glb.js'")
    .replace("'three'", "'/three.module.js'");
const page = `<style>body{margin:0;background:#cfc8bd}canvas{display:block}</style><canvas id="c"></canvas><script type="module">
import * as THREE from '/three.module.js';
import { Stage } from '/stage.js';
import * as fx from '/effects.js';
const picture = async (path) => { const i = new Image(); i.src = path; await i.decode(); return i; };
// Anything not named here is a mistake the picture should show.
const metals = /brass|steel|copper|gold|iron|zinc|metal/;
const size = { width: 1400, height: 640 };
class View extends Stage {
  async load() {
    const live = ${light ? 'true' : 'false'};
    const bytes = new Uint8Array(await (await fetch('/model.glb')).arrayBuffer());
    if (live) this.reflect(await picture('/light.png'), 1.6);
    const surfaces = new Proxy({}, { get: (_, name) => (metals.test(name) ? [0.3, 1] : [0.5, 0]) });
    this.root = this.model(bytes, await picture('/picture.png'), live ? surfaces : undefined);
    this.scene.background = new THREE.Color('#cfc8bd');
    const key = new THREE.DirectionalLight('#ffe0b8', 2.4);
    key.position.set(-1, 1.6, 1.2);
    this.scene.add(key);
    const box = new THREE.Box3().setFromObject(this.root);
    this.center = box.getCenter(new THREE.Vector3());
    this.reach = box.getSize(new THREE.Vector3()).length() * 0.62;
    this.size3 = box.getSize(new THREE.Vector3()).toArray().map((n) => +n.toFixed(3));
    this.update = () => false;
    // The game's camera stops at 12 m. A whole place needs more.
    this.camera.near = this.reach / 50;
    this.camera.far = this.reach * 40;
  }
  update() { return false; }
  // One fresh model for each effect, so none hides a fault of another.
  async show() {
    const r = this.renderer;
    const bytes = new Uint8Array(await (await fetch('/model.glb')).arrayBuffer());
    const image = await picture('/picture.png');
    const named = new Proxy({}, { get: (_, name) => (metals.test(name) ? [0.3, 1] : [0.5, 0]) });
    const reach = this.reach;
    this.root.removeFromParent();
    const list = {
      plain() {},
      outline: (m) => fx.outline(m, '#fff3c4', 4, 520),
      'toon + outline': (m) => { fx.toon(m); fx.outline(m, '#2b2320', 3, 520); },
      facets: (m) => fx.facets(m),
      rim: (m) => fx.rim(m, '#ffd9a0', 1.2),
      'rim + dissolve': (m) => { fx.rim(m, '#ffd9a0'); fx.dissolve(m, '#ffb14a', reach / 24).value = 0.45; },
      burst: (m) => { const b = fx.burst('#ffe08a', reach * 1.3); b.amount.value = 0.45; b.points.position.copy(this.center); m.add(b.points); },
    };
    r.setClearColor('#8f9a8c'); this.scene.background = null; r.setScissorTest(true); r.autoClear = true;
    const w = Math.floor(1400 / Object.keys(list).length);
    const costs = {};
    let i = 0;
    for (const [name, apply] of Object.entries(list)) {
      const m = this.model(bytes, image, named);
      apply(m);
      r.setViewport(i * w, 60, w, 520); r.setScissor(i * w, 60, w, 520);
      this.camera.aspect = w / 520; this.camera.fov = 40;
      this.camera.position.set(0.35, 0.6, 1).normalize().multiplyScalar(reach / Math.tan((20 * Math.PI) / 180) / Math.min(1, w / 520)).add(this.center);
      this.camera.lookAt(this.center); this.camera.updateProjectionMatrix();
      r.info.autoReset = false; r.info.reset(); r.render(this.scene, this.camera);
      costs[name] = r.info.render.calls;
      const label = document.createElement('b');
      label.textContent = name; label.style.cssText = 'position:absolute;top:20px;font:16px sans-serif;left:' + (i * w + 10) + 'px';
      document.body.append(label);
      this.drop(m); i++;
    }
    return { calls: costs };
  }
  draw() {
    const r = this.renderer;
    r.autoClear = false; r.info.autoReset = false; r.setScissorTest(true);
    r.setClearColor('#cfc8bd'); r.clear();
    const eyes = [[0, 0.35, 1], [0.8, 0.6, 0.8], [0, 1, 0.02], [0, 0.35, -1]];
    let cost;
    eyes.forEach((eye, i) => {
      for (const far of [false, true]) {
        const w = far ? 90 : 350, h = far ? 90 : 520;
        const x = i * 350 + (far ? 130 : 0), y = far ? 15 : 115;
        r.setViewport(x, y, w, h); r.setScissor(x, y, w, h);
        this.camera.aspect = w / h; this.camera.fov = 40;
        const gap = this.reach / Math.tan((20 * Math.PI) / 180) / Math.min(1, w / h);
        this.camera.position.set(...eye).normalize().multiplyScalar(gap).add(this.center);
        this.camera.lookAt(this.center); this.camera.updateProjectionMatrix();
        r.info.reset(); r.render(this.scene, this.camera);
        cost ??= { calls: r.info.render.calls, triangles: r.info.render.triangles, textures: r.info.memory.textures };
      }
    });
    return { ...cost, meters: this.size3, parts: this.root.children.map((n) => n.name) };
  }
}
c.width = size.width; c.height = size.height;
const gl = c.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
const view = new View(gl, size, 1, { anisotropy: 4, reflections: true }, (e) => { throw e; });
await view.load();
view.setAwake(false);
window.result = ${effects ? 'await view.show()' : 'view.draw()'};
</script>`;
const js = 'text/javascript';
const files = {
  '/': ['text/html', page],
  '/model.glb': ['model/gltf-binary', readFileSync(glb)],
  '/picture.png': ['image/png', readFileSync(png)],
  ...(light && { '/light.png': ['image/png', readFileSync(light)] }),
  '/stage.js': [js, script('stage.ts')],
  '/glb.js': [js, script('glb.ts')],
  '/effects.js': [js, script('effects.ts')],
  '/three.module.js': [
    js,
    readFileSync('node_modules/three/build/three.module.js'),
  ],
  '/three.core.js': [
    js,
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
  const tab = await browser.newPage({
    viewport: { width: 1400, height: 640 },
  });
  const errors = [];
  tab.on('pageerror', (error) => errors.push(error.message));
  // A shader that does not compile only writes to the console.
  tab.on('console', (line) => {
    if (line.type() === 'error' && !/404/.test(line.text()))
      errors.push(line.text());
  });
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab
    .waitForFunction('window.result', undefined, { timeout: 30_000 })
    .catch((cause) => {
      throw Error(errors.join('; ') || 'a cena não abriu', { cause });
    });
  writeFileSync(out, Buffer.from(await tab.screenshot()));
  console.log(JSON.stringify(await tab.evaluate('window.result')));
  if (errors.length) throw Error(errors.join('; '));
} finally {
  await browser.close();
  server.close();
}
