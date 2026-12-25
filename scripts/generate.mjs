import { Buffer } from 'node:buffer';
import { Document, NodeIO } from '@gltf-transform/core';
import { PNG } from 'pngjs';
import { writeFileSync } from 'node:fs';
const icon = new PNG({ width: 64, height: 64 });
for (let y = 0; y < 64; y++)
  for (let x = 0; x < 64; x++) {
    if (Math.abs(x - 31.5) + Math.abs(y - 31.5) < 30)
      icon.data.set([198, 249, 122, 255], 4 * (64 * y + x));
  }
writeFileSync('assets/game/beacon.png', PNG.sync.write(icon));
const doc = new Document();
const buffer = doc.createBuffer();
const position = doc
  .createAccessor()
  .setType('VEC3')
  .setArray(
    new Float32Array([0, 1, 0, -1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, -1, 0, -1, 0]),
  )
  .setBuffer(buffer);
const indices = doc
  .createAccessor()
  .setType('SCALAR')
  .setArray(
    new Uint16Array([
      0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 5, 2, 1, 5, 3, 2, 5, 4, 3, 5, 1, 4,
    ]),
  )
  .setBuffer(buffer);
const mesh = doc
  .createMesh()
  .addPrimitive(
    doc
      .createPrimitive()
      .setAttribute('POSITION', position)
      .setIndices(indices),
  );
doc.createScene().addChild(doc.createNode().setMesh(mesh));
await new NodeIO().write('assets/game/beacon.glb', doc);

// Short mono PCM tones, most of them for the orbit game: [start Hz, end Hz, ms, volume].
const rate = 22050;
for (const [name, from, to, ms, volume] of [
  ['orbit-cue', 660, 660, 90, 0.5],
  ['orbit-hit', 520, 1040, 160, 0.5],
  ['orbit-miss', 220, 140, 220, 0.6],
  ['orbit-over', 330, 110, 480, 0.6],
  // Silence. Caixa de Música loops it to keep the audio output awake.
  ['caixa-silencio', 1, 1, 1000, 0],
]) {
  const samples = Math.round((rate * ms) / 1000);
  const wav = Buffer.alloc(44 + samples * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + samples * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(samples * 2, 40);
  let phase = 0;
  for (let i = 0; i < samples; i++) {
    const t = i / samples;
    phase += (2 * Math.PI * (from + (to - from) * t)) / rate;
    // Fast attack and smooth decay avoid clicks at both ends.
    const envelope = Math.min(1, i / 110) * (1 - t) ** 2;
    const wave = Math.sin(phase) + 0.25 * Math.sin(3 * phase);
    wav.writeInt16LE(Math.round(20000 * volume * envelope * wave), 44 + i * 2);
  }
  writeFileSync(`assets/game/${name}.wav`, wav);
}
