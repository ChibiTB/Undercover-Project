/*
 * Generates the app's binary assets from code so the repo needs no
 * checked-in binaries of unknown origin:
 *   - assets/icon.png, assets/adaptive-icon.png, assets/splash.png
 *   - assets/sounds/{flip,vote,eliminate,victory,tick}.wav
 * Run with: npm run generate-assets
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ASSETS = path.join(__dirname, '..', 'assets');
const SOUNDS = path.join(ASSETS, 'sounds');
fs.mkdirSync(SOUNDS, { recursive: true });

/* ---------------------------------- PNG ---------------------------------- */

const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* Rounded-rectangle signed distance, in card-local coordinates. */
function roundedRectDist(px, py, halfW, halfH, radius) {
  const qx = Math.abs(px) - (halfW - radius);
  const qy = Math.abs(py) - (halfH - radius);
  const ax = Math.max(qx, 0);
  const ay = Math.max(qy, 0);
  return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - radius;
}

/**
 * Renders the app motif: two tilted, overlapping game cards (blue civilian
 * behind, red undercover in front) with a white "eye slit" on the red card.
 */
function renderMotif(width, height, scale) {
  const img = Buffer.alloc(width * height * 4);
  const cx = width / 2;
  const cy = height / 2;
  const bg = [15, 23, 42]; // #0F172A slate-900
  const cards = [
    { dx: -0.11, dy: 0.02, angle: -0.24, color: [59, 130, 246] }, // blue
    { dx: 0.11, dy: -0.02, angle: 0.24, color: [239, 68, 68] }, // red
  ];
  const base = Math.min(width, height) * scale;
  const halfW = base * 0.21;
  const halfH = base * 0.3;
  const radius = base * 0.05;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = bg[0];
      let g = bg[1];
      let b = bg[2];
      for (const card of cards) {
        const ox = x - (cx + card.dx * base);
        const oy = y - (cy + card.dy * base);
        const cos = Math.cos(-card.angle);
        const sin = Math.sin(-card.angle);
        const lx = ox * cos - oy * sin;
        const ly = ox * sin + oy * cos;
        const d = roundedRectDist(lx, ly, halfW, halfH, radius);
        if (d < 0) {
          const edge = Math.min(1, -d / 3); // antialias rim
          r = r + (card.color[0] - r) * edge;
          g = g + (card.color[1] - g) * edge;
          b = b + (card.color[2] - b) * edge;
          // white eye slit on the front (red) card
          if (card.angle > 0) {
            const slit = roundedRectDist(lx, ly + halfH * 0.25, halfW * 0.52, halfH * 0.09, halfH * 0.09);
            if (slit < 0) {
              const sEdge = Math.min(1, -slit / 2);
              r = r + (248 - r) * sEdge;
              g = g + (250 - g) * sEdge;
              b = b + (252 - b) * sEdge;
            }
          }
        }
      }
      const i = (y * width + x) * 4;
      img[i] = Math.round(r);
      img[i + 1] = Math.round(g);
      img[i + 2] = Math.round(b);
      img[i + 3] = 255;
    }
  }
  return img;
}

function writePng(name, width, height, scale) {
  const png = encodePng(width, height, renderMotif(width, height, scale));
  fs.writeFileSync(path.join(ASSETS, name), png);
  console.log(`wrote assets/${name} (${png.length} bytes)`);
}

writePng('icon.png', 1024, 1024, 1.0);
writePng('adaptive-icon.png', 1024, 1024, 0.62); // keep inside Android safe zone
writePng('splash.png', 1242, 2436, 0.5);

/* ---------------------------------- WAV ---------------------------------- */

const SAMPLE_RATE = 22050;

function writeWav(name, samples) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(s * 32767), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  header.writeUInt16LE(2, 32); // block align
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(SOUNDS, name), Buffer.concat([header, data]));
  console.log(`wrote assets/sounds/${name} (${44 + data.length} bytes)`);
}

function seconds(s) {
  return Math.floor(s * SAMPLE_RATE);
}

/* Card flip: filtered noise swoosh with a rising pitch layer. */
{
  const n = seconds(0.28);
  const out = new Float64Array(n);
  let noise = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    noise = noise * 0.82 + (Math.random() * 2 - 1) * 0.18; // crude low-pass
    const env = Math.sin(Math.PI * t) ** 2;
    const sweep = Math.sin(2 * Math.PI * (300 + 900 * t * t) * (i / SAMPLE_RATE));
    out[i] = (noise * 0.8 + sweep * 0.25) * env * 0.55;
  }
  writeWav('flip.wav', out);
}

/* Vote: short two-step confirmation blip. */
{
  const n = seconds(0.14);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const freq = i < n / 2 ? 660 : 880;
    const env = Math.exp(-t * 26);
    out[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.5;
  }
  writeWav('vote.wav', out);
}

/* Elimination: dramatic two-tone descending "dun dun". */
{
  const n = seconds(0.85);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const phase = t < 0.4 ? 0 : 1;
    const localT = phase === 0 ? t : t - 0.4;
    const freq = phase === 0 ? 220 : 165;
    const env = Math.exp(-localT * 6) * (phase === 0 ? 1 : 1.15);
    const tone =
      Math.sin(2 * Math.PI * freq * t) * 0.7 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.2 +
      Math.sin(2 * Math.PI * freq * 0.5 * t) * 0.3;
    out[i] = tone * env * 0.45;
  }
  writeWav('eliminate.wav', out);
}

/* Victory: ascending major arpeggio with a held final chord. */
{
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const step = 0.13;
  const tail = 0.5;
  const n = seconds(notes.length * step + tail);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let s = 0;
    for (let k = 0; k < notes.length; k++) {
      const start = k * step;
      if (t >= start) {
        const lt = t - start;
        const isLast = k === notes.length - 1;
        const env = isLast ? Math.exp(-lt * 3.2) : Math.exp(-lt * 9);
        s += Math.sin(2 * Math.PI * notes[k] * lt) * env * 0.28;
      }
    }
    out[i] = s;
  }
  writeWav('victory.wav', out);
}

/* Timer tick: tiny high blip. */
{
  const n = seconds(0.05);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    out[i] = Math.sin(2 * Math.PI * 1760 * t) * Math.exp(-t * 90) * 0.4;
  }
  writeWav('tick.wav', out);
}

console.log('All assets generated.');
