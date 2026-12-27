// How high is a sound? The ear of the tuner, without any page around it: works in the browser and in Node (eszkozok/hangolo-proba.mjs).
// The method is McLeod's: compare the sound with itself, shifted. At one full swing the two fit again, and the first good fit is the pitch.
// Everything is counted here, on the visitor's device. Nothing is kept longer than a few seconds.
(g => {
  const MIN = 60, MAX = 2100;      // hertz: from a low male voice to a high whistle
  // --- Fourier transform of a power-of-two length, tables made once ---
  function fft(n) {
    const cos = new Float32Array(n / 2), sin = new Float32Array(n / 2), rev = new Uint32Array(n), bits = Math.log2(n);
    for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r = r << 1 | (i >> b & 1); rev[i] = r >>> 0; }
    return (re, im) => {
      for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
      for (let len = 2; len <= n; len <<= 1) for (let i = 0, h = len >> 1, st = n / len; i < n; i += len) for (let j = 0, k = 0; j < h; j++, k += st) { const a = i + j, b = a + h, x = re[b] * cos[k] + im[b] * sin[k], y = im[b] * cos[k] - re[b] * sin[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; }
    };
  }
  const PAR = [[2, 3], [3, 4], [4, 5], [2, 5], [3, 5], [5, 6]];      // two strings a fifth, a fourth, a third, ... apart: which overtones of their common deep "note" they fill
  const gepek = new Map();
  // how strong one frequency is in a window (Goertzel, with a soft window)
  const szelek = new Map(); const szel = n => { let w = szelek.get(n); if (!w) { w = new Float32Array(n); for (let i = 0; i < n; i++) w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / n); szelek.set(n, w); } return w; };
  function ero(x, w, f, sr) { const k = 2 * Math.cos(2 * Math.PI * f / sr); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { const c = w[i] * x[i] + k * a - b; b = a; a = c; } return a * a + b * b - k * a * b; }
  // one window of sound -> { f: hertz or 0, c: how clearly it repeats itself (0..1), l: loudness in dB }
  function mer(x, sr, min = MIN) {
    const n = x.length, m = 2 * n; let G = gepek.get(n); if (!G) gepek.set(n, G = { fft: fft(m), re: new Float32Array(m), im: new Float32Array(m), d: new Float32Array(n) });
    const { re, im, d } = G; let av = 0; for (let i = 0; i < n; i++) av += x[i]; av /= n;
    let e = 0; for (let i = 0; i < n; i++) { const v = x[i] - av; re[i] = v; e += v * v; } re.fill(0, n); im.fill(0);
    const l = 10 * Math.log10(e / n + 1e-12); if (e / n < 1e-11) return { f: 0, c: 0, l };
    let s = 2 * e; const first = re.slice(0, n); G.fft(re, im); for (let i = 0; i < m; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; im[i] = 0; } G.fft(re, im);
    const last = Math.min(n >> 1, Math.ceil(sr / min) + 2); for (let t = 0; t <= last; t++) { d[t] = s > 1e-12 ? 2 * re[t] / m / s : 0; s -= first[t] ** 2 + first[n - 1 - t] ** 2; }
    // the highest point of every hill between two crossings of zero
    let t = 1; while (t < last && d[t] > 0) t++; const hills = []; let best = 0;
    while (t < last) { while (t < last && d[t] <= 0) t++; let p = t; while (t < last && d[t] > 0) { if (d[t] > d[p]) p = t; t++; } if (p > 1 && p < last - 1 && d[p] > d[p - 1] && d[p] >= d[p + 1] && p >= sr / MAX) { hills.push(p); best = Math.max(best, d[p]); } }
    if (!hills.length) return { f: 0, c: 0, l };
    const top = p => { const a = d[p - 1], b = d[p], c = d[p + 1], q = a - 2 * b + c, o = q ? .5 * (a - c) / q : 0; return [p + o, b - .25 * (a - c) * o]; };
    let p = hills.find(p => d[p] >= .86 * best), H = null; const at = q => hills.find(h => Math.abs(h - q) <= 2 + q * .012);
    // Two traps. A string whose octave overtone is the loudest fits almost as well after half a swing: then the odd overtones of the deeper note are there too.
    // And two strings a fifth, a fourth or a third apart fit together only after two to five swings: then every overtone of that deep "note" belongs to one of the two, because nobody plays it.
    const over = T => { const w = szel(n), f = sr / T, a = [0]; for (let k = 1; k <= 12; k++) a.push(k * f < sr * .45 ? ero(first, w, k * f, sr) : 0); const m = Math.max(...a); return a.map(v => v / m); }, van = a => PAR.every(([p, q]) => { let s = 0; for (let k = 1; k <= 12; k++) if (k % p && k % q) s += a[k]; return s > .0025; });
    for (let i = 0; i < 2; i++) { const q = [2, 3].map(k => at(k * p)).find(q => q && d[q] > d[p] + .012 * best); if (!q || !van(over(q))) break; p = q; }
    if ([2, 3, 4, 5, 6].some(k => { const q = at(p / k); return q && d[q] > .3 * best; })) { H = over(p); if (!van(H)) { const e = [2, 3, 4, 5, 6].map(q => { let s = 0; for (let k = q; k <= 12; k += q) s += H[k]; return [s, q]; }).sort((a, b) => b[0] - a[0]); let q = e[0][1]; if (q === 2 && H[2] + H[6] + H[10] < .0025) q = 4; if (q === 3 && H[3] + H[9] < .0025) q = 6; const h = at(p / q); if (h) p = h; } }
    let [T, c] = top(p); c = Math.max(c, Math.min(best, c + .15));
    // finer: two, three, ... swings later the same small error counts only a half, a third, ...
    for (let k = 2; k * T < last - 2 && k <= 12; k++) { const q = Math.round(k * T); let r = q; for (let i = q - 2; i <= q + 2; i++) if (d[i] > d[r]) r = i; if (Math.abs(r - q) > 1 || d[r] < .85 * c || !(d[r] > d[r - 1] && d[r] >= d[r + 1])) break; T = top(r)[0] / k; }
    const kor = d.slice(0, last + 1); return { f: sr / T, c: Math.min(1, c), l, fit: f => { const q = Math.round(sr / f); return q > 0 && q < last ? Math.max(kor[q - 1], kor[q], kor[q + 1]) : 0; } };      // fit: how well another pitch would do
  }
  // A finer look at a plucked string: every overtone by itself (its place between two steps of the spectrum follows from how strong the two are), each divided by its number.
  // A neighbour that is still ringing has other overtones; those that do not agree with the rest are left out. Without this the neighbour pulls the needle by up to ten cents.
  function finom(x, sr, f) {
    const n = x.length, w = szel(n), step = sr / n, P = []; if (f < 3.2 * step) return f;
    for (let k = 1; k <= 8 && k * f < Math.min(4500, sr * .42); k++) { let g = k * f, a = 0; { const m = Math.sqrt(ero(x, w, g, sr)), u = Math.sqrt(ero(x, w, g + step, sr)), d = Math.sqrt(ero(x, w, g - step, sr)), r = Math.max(u, d) / (m || 1e-9), o = Math.max(-.6, Math.min(.6, (2 * r - 1) / (r + 1))) * (u > d ? 1 : -1); g += o * step; a = m; } P.push([g / k, a / Math.sqrt(k), 1200 * Math.log2(g / k / f)]); }
    const top = Math.max(...P.map(p => p[1])), L = P.filter(p => p[1] > .06 * top && Math.abs(p[2]) < 25).sort((a, b) => a[2] - b[2]); if (!L.length) return f;
    let half = L.reduce((s, p) => s + p[1], 0) / 2, mid = L[0]; for (const p of L) { half -= p[1]; if (half <= 0) { mid = p; break; } }
    const near = L.filter(p => Math.abs(p[2] - mid[2]) < 4), s = near.reduce((s, p) => s + p[1], 0); return near.reduce((v, p) => v + p[0] * p[1], 0) / s;
  }
  // Every second value is enough for all we look at (nothing above 5 kHz) and halves the work, which old phones feel. The soft average keeps what lies higher from folding down.
  const SZ = [-.0135, 0, .0613, 0, -.3028, -.5, -.3028, 0, .0613, 0, -.0135].map(v => -v), SZO = SZ.reduce((a, b) => a + b, 0), felek = new Map();
  function fele(x) { const n = x.length >> 1; let y = felek.get(n); if (!y) felek.set(n, y = new Float32Array(n)); const e = x.length; for (let i = 0; i < n; i++) { const c = 2 * i + 1; let s = 0; for (let k = 0; k < 11; k++) { if (!SZ[k]) continue; const j = c + k - 5; s += SZ[k] * x[j < 0 ? 0 : j >= e ? e - 1 : j]; } y[i] = s / SZO; } return y; }
  const midi = (f, a4) => 69 + 12 * Math.log2(f / a4), median = a => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2; };
  // Follows a sound over time. be(window, seconds) -> { szol, f, c, l, uj } : is there a note, its frequency (calm, as a needle needs it), was a string just plucked
  function koveto(srBe, { nyugodt = .3, varakozas = .12, min = MIN, enek = false } = {}) {
    const felez = srBe >= 32000, sr = felez ? srBe / 2 : srBe, tiszta = enek ? .74 : .82; let hist = [], levels = [], pluck = -9, floor = -70, lastT = -1, jump = 0;
    return { torol() { hist = []; levels = []; pluck = -9; }, get pengetve() { return pluck; },
      be(be, t) { const x = felez ? fele(be) : be;
        let m = mer(x, sr, min); const k = Math.max(64, Math.round(sr * .025)); let e = 0; for (let i = x.length - k; i < x.length; i++) e += x[i] * x[i]; const now = 10 * Math.log10(e / k + 1e-12);
        levels = levels.filter(v => t - v[0] < .2); const low = levels.length ? Math.min(...levels.map(v => v[1])) : now; levels.push([t, now]);
        const dt = lastT < 0 ? .04 : Math.min(.2, t - lastT); lastT = t; floor = now < floor ? now : floor + 1.5 * dt;      // the noise of the room: goes down at once and up slowly
        let uj = false; if (now > low + 7 && now > floor + 9 && now > -62 && t - pluck > .15) { uj = true; pluck = t; if (!enek) hist = []; }      // a pluck starts afresh, a new syllable does not
        // a voice that slides or trembles is not the same at the two ends of a long window: look at the newer half as well
        if (enek && m.c < .93 && m.l > -66) { const v = mer(x.subarray(x.length >> 1), sr, Math.max(min, 85)); if (v.f && v.c > m.c + .02) m = v; }
        // nobody jumps by exactly an octave in a twentieth of a second without a new start: stay where it was, if that fits nearly as well, but not for long
        const was = hist[hist.length - 1]; if (!uj && was && m.f && t - was[0] < .15) { const d = 12 * Math.log2(m.f / was[1]); if (Math.abs(Math.abs(d) - 12) < .8) { if (!jump) jump = t; const f = m.f * (d > 0 ? .5 : 2); if (t - jump < .3 && m.fit(f) > .72 * m.c) m = { ...m, f }; } else jump = 0; }
        const jo = m.f && m.c > tiszta && m.l > -66 && m.l > floor - 3;
        if (jo && !enek && t - pluck >= varakozas) m = { ...m, f: finom(x, sr, m.f) };
        if (jo && (enek || t - pluck >= varakozas)) hist.push([t, m.f, m.c]); hist = hist.filter(v => t - v[0] <= nyugodt);
        const ki = { szol: false, f: 0, c: m.c, l: m.l, uj, nyers: jo ? m.f : 0 }; if (hist.length < 2) return ki;
        // the middle one of the last readings; a single wrong octave does not move it
        const f = median(hist.map(v => v[1])), near = hist.filter(v => Math.abs(12 * Math.log2(v[1] / f)) < .8); if (near.length < Math.max(2, hist.length * .55)) return ki;
        ki.szol = t - hist[hist.length - 1][0] < .12; ki.f = near.reduce((s, v) => s + v[1] * v[2], 0) / near.reduce((s, v) => s + v[2], 0); ki.db = near.length; return ki;
      } };
  }
  g.HANGMAGASSAG = { mer, finom, koveto, midi, MIN, MAX };
})(globalThis);
