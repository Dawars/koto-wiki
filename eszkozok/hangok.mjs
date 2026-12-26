// Records our simulated koto for the site: node eszkozok/hangok.mjs <docs folder of the koto game>     (needs ffmpeg)
// It only reads the game's files: the string and body model with all resonances, the usual pluck of the game (strength 0.7), and the game's small room.
//   sablon/hang/hurok.mp3    the 13 strings in hirajōshi, each plucked on its own string while the others ring along (start page)
//   sablon/hang/hangok.mp3   every half step the tuning tables need, on the string whose bridge stands nearest
//   sablon/js/hang-terkep.js where each note begins and how long it is
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os'; import { join, dirname, resolve } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const G = resolve(process.argv[2] || ''), OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'sablon'), get = f => import(pathToFileURL(join(G, f)));
const { KotoEngine } = await get('koto-engine.js'), { meshBody, lengthFor, freqFor, tuningLengths, GEOM } = await get('koto-model.js');
const fs = 44100, VEL = .7, WET = .55, GAP = .1, file = readFileSync(join(G, 'body-mesh.bin')), body = meshBody(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)), rest = tuningLengths('hirajoshi'), hz = m => 440 * 2 ** ((m - 69) / 12);
const HIRA = [62, 55, 57, 58, 62, 63, 67, 69, 70, 74, 75, 79, 81];

// the room of the game (smallRoom in sound.js): a few early echoes, then noise that fades in about 0.35 s
const room = [0, 1].map(() => new Float64Array(Math.round(.5 * fs))); { let seed = 11; const r = () => (seed = seed * 48271 % 2147483647) / 1073741823.5 - 1;
  for (const ch of [0, 1]) { const x = room[ch], n = x.length; let y = 0, e = 0; for (let i = Math.round(.006 * fs); i < n; i++) { const t = i / fs, a = Math.exp(-2 * Math.PI * (9000 * Math.exp(-t / .12) + 700) / fs); y = a * y + (1 - a) * r(); x[i] = y * Math.exp(-6.9 * t / .38) * Math.min(1, (t - .006) / .012); }
    for (const [ms, g] of ch ? [[4.3, .5], [7.9, -.35], [12.7, .3], [19.1, .2]] : [[3.6, .5], [8.8, .35], [11.3, -.3], [21.7, .2]]) x[Math.round(ms * fs / 1000)] += g * .25; for (const v of x) e += v * v; for (let i = 0; i < n; i++) x[i] /= Math.sqrt(e); } }
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const w = -2 * Math.PI / l, h = l >> 1, C = new Float64Array(h), S = new Float64Array(h); for (let k = 0; k < h; k++) { C[k] = Math.cos(w * k); S[k] = Math.sin(w * k); } for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const a = i + k, b = a + h, x = re[b] * C[k] - im[b] * S[k], y = re[b] * S[k] + im[b] * C[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
const N = 1 << 18, spectrum = x => { const re = new Float64Array(N), im = new Float64Array(N); re.set(x); fft(re, im); return [re, im]; }, IR = room.map(spectrum);
const inRoom = (x, ch) => { const [a, b] = spectrum(x), [c, d] = IR[ch]; for (let i = 0; i < N; i++) { const r = a[i] * c[i] - b[i] * d[i]; b[i] = -(a[i] * d[i] + b[i] * c[i]); a[i] = r; } fft(a, b); return x.map((v, i) => v + WET * a[i] / N); };

function note(s, L, seconds) {      // string s with its bridge at L, all others in hirajōshi
  const e = new KotoEngine(fs, { body, lengths: rest }); if (L !== null) e.moveBridge(s, L, true); e.pluck(s, VEL); const n = Math.round(seconds * fs), x = [new Float32Array(n), new Float32Array(n)], l = new Float32Array(128), r = new Float32Array(128);
  for (let o = 0; o < n; o += 128) { l.fill(0); r.fill(0); e.process(l, r, 128); for (let i = 0; i < 128 && o + i < n; i++) { x[0][o + i] = l[i]; x[1][o + i] = r[i]; } }
  const y = x.map(inRoom), F = .7 * fs; for (const c of y) for (let i = 0; i < F; i++) { const k = i / F; c[n - 1 - i] *= k * k * (3 - 2 * k); } return y;
}
function pack(name, list) {      // [key, left/right]: one file, a map of [key, start, length], the same gain for all, so that strings keep their natural balance
  let len = GAP * fs; for (const [, y] of list) len += y[0].length + GAP * fs; const all = new Float32Array(2 * Math.ceil(len)), map = []; let o = Math.round(GAP * fs), peak = 0;
  for (const [k, y] of list) { map.push([k, +(o / fs).toFixed(4), +(y[0].length / fs).toFixed(3)]); for (let i = 0; i < y[0].length; i++) { all[2 * (o + i)] = y[0][i]; all[2 * (o + i) + 1] = y[1][i]; } o += y[0].length + Math.round(GAP * fs); }
  for (const v of all) peak = Math.max(peak, Math.abs(v)); for (let i = 0; i < all.length; i++) all[i] *= .85 / peak; const first = all.findIndex(v => Math.abs(v) > .01) / 2 / fs, raw = join(tmpdir(), `koto-wiki-${process.pid}.raw`), to = join(OUT, 'hang', name + '.mp3');
  writeFileSync(raw, Buffer.from(all.buffer)); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', `${fs}`, '-ac', '2', '-i', raw, '-c:a', 'libmp3lame', '-q:a', '3', '-map_metadata', '-1', to]); unlinkSync(raw);
  console.log(`${name}.mp3: ${list.length} notes, ${(all.length / 2 / fs).toFixed(0)} s, ${Math.round(readFileSync(to).length / 1024)} kB`); return { elso: +first.toFixed(5), hangok: map };      // elso: when the first note passes 1%, to find the silence a decoder adds in front
}
const strings = HIRA.map((m, s) => [s + 1, note(s, null, 4.2 - 1.6 * (m - 55) / 26)]);
const low = Math.ceil(69 + 12 * Math.log2(freqFor(GEOM.maxL) / 440)), steps = []; for (let m = Math.max(44, low); m <= 86; m++) { const L = Math.max(GEOM.minL, lengthFor(hz(m))), s = rest.reduce((b, v, i) => Math.abs(v - L) < Math.abs(rest[b] - L) ? i : b, 0); steps.push([m, note(s, L, 2.9 - 1 * (m - 44) / 42)]); }
console.log('lowest half step the simulated string reaches:', low);
writeFileSync(join(OUT, 'js', 'hang-terkep.js'), `// Made by eszkozok/hangok.mjs. Each file: [string or MIDI note, start, length in seconds].\nwindow.HANGOK = ${JSON.stringify({ hurok: pack('hurok', strings), hangok: pack('hangok', steps) })};\n`);
