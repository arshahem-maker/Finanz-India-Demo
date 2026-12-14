// Writes three short 8-bit mono WAV effects to public/sounds (MASTER_PROMPT_V2 §11).
// WAV is used instead of OGG/M4A because no encoder is installed here; every browser plays WAV.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const RATE = 11025;
const OUT = path.resolve('public/sounds');

function wav(samples) {
  const data = Buffer.alloc(samples.length);
  samples.forEach((v, i) => {
    data[i] = Math.max(0, Math.min(255, Math.round(128 + v * 110)));
  });
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE, 28); // byte rate (8-bit mono)
  header.writeUInt16LE(1, 32);
  header.writeUInt16LE(8, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

// A tone of `seconds` with exponential decay and a light second harmonic.
function tone(freq, seconds, decay = 6, shape = 'sine') {
  const n = Math.round(seconds * RATE);
  return Array.from({ length: n }, (_, i) => {
    const t = i / RATE;
    const phase = 2 * Math.PI * freq * t;
    const base = shape === 'triangle' ? (2 / Math.PI) * Math.asin(Math.sin(phase)) : Math.sin(phase);
    return base * 0.7 * Math.exp(-decay * t) + 0.15 * Math.sin(2 * phase) * Math.exp(-decay * 2 * t);
  });
}

const ding = tone(1046, 0.25, 9);
// A falling sweep, like a soft "bonk".
const bonkLen = Math.round(0.2 * RATE);
const bonk = Array.from({ length: bonkLen }, (_, i) => {
  const t = i / RATE;
  const f = 220 - 90 * (t / 0.2);
  return 0.5 * Math.sin(2 * Math.PI * f * t) * Math.exp(-14 * t);
});
// Four rising notes, C5 E5 G5 C6.
const notes = [523, 659, 784, 1046].flatMap((f) => tone(f, 0.15, 10));
const fanfare = notes;

await mkdir(OUT, { recursive: true });
for (const [name, samples] of [['ding', ding], ['bonk', bonk], ['fanfare', fanfare]]) {
  const file = path.join(OUT, `${name}.wav`);
  await writeFile(file, wav(samples));
  console.log(name, samples.length, 'samples');
}
