// When did somebody clap or pluck? The ear of the rhythm page, without any page around it: works in the browser and in Node (eszkozok/ritmus-proba.mjs).
// The metronome's own click also reaches the microphone. While the microphone is on it is a pure tone at KATT hertz, far above the band in which claps and koto strings are looked for,
// so the two can be told apart. And because the moment of every click is known, the click says how late sound arrives on this device.
// Written for old phones: no language features younger than 2019. Nothing is kept longer than a fifth of a second.
(g => {
  const KATT = 5200, VAR = 75, ATJON = [.002, .004, .005];      // hertz; milliseconds; how much of the click may leak into each range
  // a small filter; it remembers the last two values, so sound can come in pieces of any length
  const szuro = (fajta, f, Q, sr) => { const w = 2 * Math.PI * f / sr, c = Math.cos(w), al = Math.sin(w) / 2 / Q, a0 = 1 + al; const [b0, b1, b2] = fajta === 'felul' ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : fajta === 'alul' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [al, 0, -al]; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x => { const y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
  // be(sound, seconds at its first value) -> list of { t: seconds, katt: true for a click of the metronome, e: how sudden, in dB }
  // Three ranges are watched. A string that still rings hides a new one in the low range, but its high overtones have died away by then, and there the new one stands out.
  function ful(sr) {
    const S = [[szuro('felul', 150, .7, sr), szuro('alul', 620, .7, sr)], [szuro('felul', 700, .7, sr), szuro('alul', 1500, .54, sr), szuro('alul', 1500, 1.31, sr)], [szuro('felul', 1600, .7, sr), szuro('alul', 2800, .52, sr), szuro('alul', 2800, .71, sr), szuro('alul', 2800, 1.93, sr)], [szuro('sav', KATT, 6, sr), szuro('sav', KATT, 6, sr)]];
    const N = S.length - 1, lep = Math.round(sr / 1000), sima = 1 - Math.exp(-1 / (.0018 * sr)), H = 256, E = S.map(() => 0), M = S.map(() => 0), T = S.map(() => new Float64Array(H)), id = new Float64Array(H), zaj = S.map(() => 1e-7); let n = 0, k = 0, t0 = 0, utes = null, kat = null, utolso = -9, utolsoK = -9;
    const v = (b, j) => T[b][((k - 1 - j) % H + H) % H], ido = j => id[((k - 1 - j) % H + H) % H], alap = b => { let s = 0; for (let j = 7; j < 35; j++) s += v(b, j); return s / 28; };
    // the noise of the room: falls quickly, rises by a fifth in a second at most, so that a ringing string is not taken for noise
    const csend = (b, x) => { zaj[b] = Math.max(1e-10, x < zaj[b] ? zaj[b] + (x - zaj[b]) * .02 : zaj[b] * 1.0002); };
    // where it began: back from the strongest moment to the place where a fifth of the rise was reached
    const eleje = (b, a, cs) => { const h = a + .2 * (cs - a); let j = 0, m = 0; for (let q = 0; q < 22; q++) if (v(b, q) > m) { m = v(b, q); j = q; } while (j < 40 && v(b, j + 1) > h) j++; return ido(j); };
    function perc() {      // once every millisecond
      for (let b = 0; b <= N; b++) { T[b][k % H] = M[b]; M[b] = 0; } id[k % H] = t0 + n / sr; k++; if (k < 60) return null; const most = ido(0), ki = [];
      let ossz = 0, jo = -1, legj = 0; const kk = Math.max(v(N, 0), v(N, 4), v(N, 9));
      for (let b = 0; b < N; b++) { const x = v(b, 0); csend(b, x); if (x < 10 * zaj[b] || x < 1e-7 || x < ATJON[b] * kk) continue; const db = 10 * Math.log10(x / (alap(b) + zaj[b])); if (db > 2) ossz += db; if (db > legj) { legj = db; jo = b; } }
      if (!utes && jo >= 0 && (legj > 8 || ossz > 13) && most - utolso > .1) utes = { a: [0, 1, 2].map(alap), meg: VAR, e: 0 };
      // A koto player first lays the pick on the string, which makes a faint tick, and the note follows 30 to 60 ms later. So wait a little, and take the moment when the strong part begins.
      if (utes) { utes.e = Math.max(utes.e, ossz); if (--utes.meg <= 0) { const er = q => { let z = 0; for (let b = 0; b < N; b++) z += Math.max(0, v(b, q) - utes.a[b]); return z; }; let cs = 0; for (let q = 0; q < VAR + 12; q++) cs = Math.max(cs, er(q)); let q = VAR + 12; while (q > 0 && er(q) < .25 * cs) q--; if (utes.e > 12) { ki.push({ t: ido(q), katt: false, e: utes.e }); utolso = ido(q); } utes = null; } }
      const x = v(N, 0); csend(N, x);
      if (!kat && x > 6 * alap(N) && x > 12 * zaj[N] && x > 1e-8 && x > 1.5 * v(2, 0) && most - utolsoK > .1) kat = { a: alap(N), m: alap(0) + alap(1) + alap(2), meg: 20 };
      if (kat && --kat.meg <= 0) { let cs = 0; let mas = 0; for (let q = 0; q < 21; q++) { cs = Math.max(cs, v(N, q)); mas = Math.max(mas, v(0, q) + v(1, q) + v(2, q) - kat.m); }      // a clap has high sound too, but never alone
        if (cs > 10 * mas) ki.push({ t: eleje(N, kat.a, cs), katt: true, e: 0 }); utolsoK = most; kat = null; }
      return ki.length ? ki : null;
    }
    return { be(x, t) { const ki = []; if (Math.abs(t - (t0 + n / sr)) > .03) { t0 = t; n = 0; }      // a gap: set the clock again
      for (let i = 0; i < x.length; i++) { for (let b = 0; b <= N; b++) { let u = x[i]; for (const f of S[b]) u = f(u); E[b] += (u * u - E[b]) * sima; if (E[b] > M[b]) M[b] = E[b]; } if (++n % lep === 0) { const e = perc(); if (e) ki.push(...e); } } return ki; } };
  }
  const kozep = l => { const s = [...l].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  // several measurements of the same delay: the middle one, if they agree with each other
  const keses = (l, { kell = 5, szoras = .045 } = {}) => { if (l.length < kell) return null; const v = l.slice(-8), m = kozep(v); return kozep(v.map(x => Math.abs(x - m))) <= szoras ? m : null; };
  // how close counts as "on the beat": kinder at slow speeds, where waiting is harder
  const ablak = utes => Math.max(.045, Math.min(.075, utes * .065));
  g.RITMUSFUL = { ful, keses, kozep, ablak, KATT };
})(globalThis);
