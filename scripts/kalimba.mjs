// Prepares the kalimba notes of Caixa de Música from VCSL (CC0) recordings.
// Usage: node scripts/kalimba.mjs <pasta>, which downloads what is missing.
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const commit = 'c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e';
const base = `https://raw.githubusercontent.com/sgossner/VCSL/${commit}/Idiophones/Plucked%20Idiophones/Nyunga%20Nyunga,%20Mozambique,%20Low%20F/Mbira2_Normal_MainSpirit_`;
const rate = 32000;

// [output, recording, cents above the wanted note, seconds, low-pass Hz, decay s]
const jobs = [
  ['kalimba-f3', 'F2_k11_vl3_rr2', 26, 1.8],
  ['kalimba-a3', 'A2_k9_vl3_rr2', -8, 1.8],
  ['kalimba-d4', 'D3_k17_vl3_rr2', -6, 1.8],
  ['kalimba-f4', 'E3_k19_vl3_rr2', -102, 1.6],
  ['kalimba-g4', 'G3_k3_vl3_rr2', 6, 1.6],
  ['kalimba-a4', 'A%233_k12_vl3_rr2', 74, 1.6],
  ['kalimba-c5', 'C4_k14_vl3_rr2', -2, 1.6],
  ['kalimba-d5', 'D4_k4_vl3_rr2', 8, 1.6],
  ['kalimba-f5', 'F4_k10_vl3_rr2', 5, 1.6],
  // Damped plucks: the same instrument with a hand over it.
  ['kalimba-abafado', 'G3_k3_vl3_rr2', 0, 0.22, 900, 0.045],
  ['kalimba-corda', 'A2_k9_vl3_rr2', 0, 0.5, 700, 0.12],
  ['kalimba-aviso', 'F4_k10_vl3_rr2', 0, 0.09, 6000, 0.02],
];

function readMono(bytes) {
  let at = 12;
  let format;
  while (at < bytes.length) {
    const id = bytes.toString('latin1', at, at + 4);
    const size = bytes.readUInt32LE(at + 4);
    const body = at + 8;
    if (id === 'fmt ')
      format = {
        channels: bytes.readUInt16LE(body + 2),
        rate: bytes.readUInt32LE(body + 4),
        width: bytes.readUInt16LE(body + 14) / 8,
      };
    if (id === 'data') {
      const { channels, width } = format;
      const count = Math.floor(size / (channels * width));
      const samples = new Float64Array(count);
      for (let i = 0; i < count; i++)
        for (let c = 0; c < channels; c++)
          samples[i] +=
            bytes.readIntLE(body + (i * channels + c) * width, width) /
            (2 ** (width * 8 - 1) * channels);
      return { samples, rate: format.rate };
    }
    at = body + size + (size % 2);
  }
  throw Error('WAV sem dados');
}

// Windowed sinc: resamples and corrects tuning in one pass.
function resample({ samples, rate: from }, cents, start, seconds) {
  const ratio = (from / rate) * 2 ** (-cents / 1200);
  const cutoff = Math.min(1, 1 / ratio) * 0.95;
  const reach = 32;
  return Float64Array.from({ length: Math.round(seconds * rate) }, (_, i) => {
    const center = start + i * ratio;
    let sum = 0;
    for (let k = Math.ceil(center - reach); k <= center + reach; k++) {
      const x = k - center;
      const sinc =
        x === 0 ? cutoff : Math.sin(Math.PI * cutoff * x) / (Math.PI * x);
      const window = 0.5 + 0.5 * Math.cos((Math.PI * x) / reach);
      sum += (samples[k] ?? 0) * sinc * window;
    }
    return sum;
  });
}

const peak = (list) => list.reduce((top, v) => Math.max(top, Math.abs(v)), 0);
const loudness = (list) => {
  const head = list.subarray(0, Math.round(0.4 * rate));
  return Math.sqrt(head.reduce((sum, v) => sum + v * v, 0) / head.length);
};

function encode(samples) {
  const wav = Buffer.alloc(44 + samples.length * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + samples.length * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) =>
    wav.writeInt16LE(Math.round(v * 32767), 44 + i * 2),
  );
  return wav;
}

const folder = process.argv[2];
if (!folder) throw Error('Informe a pasta das gravações');
mkdirSync(folder, { recursive: true });
for (const [name, source, cents, seconds, lowpass, decay] of jobs) {
  const file = join(folder, source + '.wav');
  const url = `${base}${source}.wav`;
  if (!existsSync(file)) {
    const response = await fetch(url);
    if (!response.ok) throw Error(`${response.status} em ${url}`);
    writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  }
  const bytes = readFileSync(file);
  const input = readMono(bytes);
  // The file starts 1 ms before the pluck, so the attack is immediate.
  const top = peak(input.samples);
  const onset = input.samples.findIndex((v) => Math.abs(v) > top * 0.05);
  const start = Math.max(0, onset - input.rate / 1000);
  const output = resample(input, cents, start, seconds);
  if (lowpass) {
    const k = 1 - Math.exp((-2 * Math.PI * lowpass) / rate);
    let [a, b] = [0, 0];
    output.forEach((v, i) => {
      a += k * (v - a);
      b += k * (a - b);
      output[i] = b * Math.exp(-i / (decay * rate));
    });
  }
  // Similar loudness. The soft limit rounds only the click of the attack and
  // leaves headroom for notes that overlap.
  const gain = Math.min(0.1 / loudness(output), 1.2 / peak(output));
  const fade = Math.round(output.length * 0.25);
  output.forEach((v, i) => {
    const attack = Math.min(1, i / 16);
    const release = Math.min(1, (output.length - 1 - i) / fade);
    output[i] = 0.6 * Math.tanh((v * gain) / 0.6) * attack * release;
  });
  writeFileSync(`assets/game/${name}.wav`, encode(output));
  const sha = createHash('sha256').update(bytes).digest('hex');
  console.log(
    JSON.stringify({
      name,
      url,
      sha,
      peak: peak(output).toFixed(2),
      rms: loudness(output).toFixed(3),
    }),
  );
}
