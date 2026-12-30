// Plucked strings: recordings of our simulated koto (assets/sound, made by tools/sounds.mjs). strings.mp3 has the 13 strings of the start page, notes.mp3 every half step for the tuning tables.
// If a recording cannot be loaded, a plain sum of overtones takes its place: right in pitch, poorer in sound.
(() => {
  let ac; const M = window.HANGOK, KO = window.KOTO || {}, v = '?v=' + (KO.hangv || KO.v || ''), files = {}, made = new Map();
  // An iPhone treats these sounds like a ring tone: with the silent switch on they are mute. "playback" says they are meant to be heard, like a film.
  // While a page listens (figyel), the kind must allow the microphone too: with "playback" Safari refuses it. iPhones before iOS 16.4 don't know this setting: there a silent recording in an ordinary player does the same.
  let figyel = false, csend = null, csendT = 0; const regiIphone = !navigator.audioSession && /iP(hone|ad|od)/.test(navigator.userAgent);
  const fajta = t => { try { const s = navigator.audioSession; if (s && s.type !== t) s.type = t; } catch (e) {} };
  const hallhato = () => {
    fajta(figyel ? 'play-and-record' : 'playback'); if (!regiIphone || figyel) return; if (!csend) { csend = new Audio('data:audio/mpeg;base64,//MQxAAAAANIAAAAAExBTUU0LjFVTEFNRTT/8xLEDQAAA0gAAAAALjFVVVVVVVVMQU1FNC7/8xDEGwAAA0gAAAAAMVVVVVVVVUxBTUU0Lv/zEMQoAAADSAAAAAAxVVVVVVVVTEFNRTQu//MQxDUAAANIAAAAADFVVVVVVVVMQU1FNC7/8xDEQgAAA0gAAAAAMVVVVVVVVUxBTUU0Lv/zEMRPAAADSAAAAAAxVVVVVVVVVUxBTUU0//MQxFwAAANIAAAAAC4xVVVVVVVVTEFNRTT/8xDEaQAAA0gAAAAALjFVVVVVVVVMQU1FNP/zEsR2AAADSAAAAAAuMVVVVVVVVUxBTUU0Lv/zEMSEAAADSAAAAAAxVVVVVVVVTEFNRTQu//MQxJEAAANIAAAAADFVVVVVVVVMQU1FNC7/8xDEngAAA0gAAAAAMVVVVVVVVUxBTUU0Lv/zEMSrAAADSAAAAAAxVVVVVVVVTEFNRTQu//MQxLgAAANIAAAAADFVVVVVVVVVTEFNRTT/8xDExQAAA0gAAAAALjFVVVVVVVVMQU1FNP/zEMTSAAADSAAAAAAuMVVVVVVVVUxBTUU0//MSxN8AAANIAAAAAC4xVVVVVVVVTEFNRTQu//MQxO0AAANIAAAAADFVVVVVVVVMQU1FNC7/8xDE8gAAA0gAAAAAMVVVVVVVVUxBTUU0Lv/zEMTyAAADSAAAAAAxVVVVVVVVTEFNRTQu//MQxPIAAANIAAAAADFVVVVVVVVMQU1FNC7/8xDE8gAAA0gAAAAAMVVVVVVVVVVVVVVVVf/zEMTyAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxPIAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xLE8QAAA0gAAAAAVVVVVVVVVVVVVVVVVVX/8xDE8gAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMTyAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxPIAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDE8gAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMTyAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxPIAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDE8gAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEsTxAAADSAAAAABVVVVVVVVVVVVVVVVVVf/zEMTyAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxPIAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDE8gAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMTyAAADSAAAAABVVVVVVVVVVVVVVVVV//MQxPIAAANIAAAAAFVVVVVVVVVVVVVVVVX/8xDE8gAAA0gAAAAAVVVVVVVVVVVVVVVVVf/zEMTyAAADSAAAAABVVVVVVVVVVVVVVVVV'); csend.loop = true; } const p = csend.play(); if (p && p.catch) p.catch(() => {}); clearTimeout(csendT); csendT = setTimeout(() => csend.pause(), 9000);
  };
  const ctx = () => { hallhato(); if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
  const fetchFile = n => files[n] || (files[n] = { bytes: fetch(`../sound/${n}.mp3${v}`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }) });
  const load = n => { const f = fetchFile(n); return f.ready || (f.ready = f.bytes.then(b => new Promise((jo, rossz) => { const p = ctx().decodeAudioData(b, jo, rossz); if (p && p.catch) p.catch(rossz); })).then(buf => { const x = buf.getChannelData(0), from = Math.max(0, Math.round((M[n].elso - .08) * buf.sampleRate)); let i = from; while (i < from + 9000 && Math.abs(x[i]) < .01) i++; return { buf, shift: i / buf.sampleRate - M[n].elso }; }).catch(() => null)); };      // shift: silence that a decoder adds in front
  function tone(m) {
    if (made.has(m)) return made.get(m);
    const a = ctx(), sr = a.sampleRate, f = 440 * 2 ** ((m - 69) / 12), n = Math.floor(sr * 2.6), b = a.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (let k = 1; k <= 18 && k * f < sr * .42; k++) { const amp = Math.sin(k * Math.PI * .11) / k ** 1.25, tau = 1.5 / (1 + .09 * k * k * (f / 300) ** .6), w = 2 * Math.PI * f * k / sr; for (let i = 0; i < n; i++) d[i] += amp * Math.exp(-i / sr / tau) * Math.sin(w * i); }
    let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); for (let i = 0; i < n; i++) d[i] *= .5 / p * Math.min(1, i / 60, (n - i) / 2000);
    made.set(m, b); return b;
  }
  // one note, "after" seconds from now. rec: the loaded recording or null; key: the string, or the half step; m: the pitch in half steps with a fraction
  function pluck(rec, n, key, m, after = 0) {
    const a = ctx(), s = a.createBufferSource(), e = rec && M[n].hangok.reduce((b, x) => Math.abs(x[0] - key) < Math.abs(b[0] - key) ? x : b);
    s.connect(a.destination); if (!e) { s.buffer = tone(m); s.start(a.currentTime + after); return s; }
    s.buffer = rec.buf; if (n === 'notes') s.playbackRate.value = 2 ** ((m - e[0]) / 12); s.start(a.currentTime + after, e[1] + rec.shift, e[2]); return s;
  }
  // for the rhythm page: the same clock for clicks and strings, and one string of the start page's koto "after" seconds from now
  window.HANGSZER = { ctx, figyel: be => { figyel = be; if (csend) csend.pause(); fajta(be ? 'play-and-record' : 'auto'); }, toltsd: () => load('strings'), hur: (rec, n, after) => pluck(rec, 'strings', n, [62, 55, 57, 58, 62, 63, 67, 69, 70, 74, 75, 79, 81][n - 1], after) };
  // one note for the tuner, "s" seconds long and faded out
  window.PENGET = async (m, s) => { const a = ctx(), rec = await load('notes'), x = pluck(rec, 'notes', m, m), v = a.createGain(), t = a.currentTime; x.disconnect(); x.connect(v).connect(a.destination); v.gain.setValueAtTime(1, t + s - .5); v.gain.linearRampToValueAtTime(0, t + s); x.stop(t + s + .05); };
  let playing = null;
  const stop = () => { if (!playing) return; playing.src.forEach(s => { try { s.stop(); } catch {} }); playing.timers.forEach(clearTimeout); playing.cells.forEach(c => c.classList.remove('most')); playing.btn.textContent = '▶\uFE0E'; playing = null; };
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('.szol'); if (!b) return; const same = playing && playing.btn === b; stop(); if (same) return;
    const cells = [...b.closest('tr').children].filter(c => /^(?:[1-9]|1[0-3]|斗|為|巾)$/.test(c.dataset.c || '')), n = b.dataset.hang.split(' ').map(Number), p = playing = { btn: b, cells, src: [], timers: [] };
    b.textContent = '■\uFE0E'; ctx(); const rec = await load('notes'); if (playing !== p) return; n.forEach((m, i) => { p.src.push(pluck(rec, 'notes', m, m, .05 + i * .38)); p.timers.push(setTimeout(() => { cells.forEach(c => c.classList.remove('most')); if (cells[i]) cells[i].classList.add('most'); }, 50 + i * 380)); }); p.timers.push(setTimeout(stop, 50 + n.length * 380 + 1500));
  });
  // the koto on the start page
  const rajz = document.querySelector('.koto-rajz.jatszhato'); if (!rajz) return;
  const all = new Map([...rajz.querySelectorAll('svg')].flatMap(s => [...s.querySelectorAll('.hur')].map((g, i) => [g, i + 1])));
  // fetch the sounds when the koto comes into sight, unless the visitor saves data: then with the first pluck
  if (!(navigator.connection && navigator.connection.saveData)) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); fetchFile('strings').bytes.catch(() => {}); } }).observe(rajz);
  const play = g => { ctx(); load('strings').then(rec => pluck(rec, 'strings', all.get(g), +g.dataset.m)); g.classList.remove('rezeg'); void g.getBoundingClientRect(); g.classList.add('rezeg'); };
  let last = null, down = false; const at = e => { const x = document.elementFromPoint(e.clientX, e.clientY); return x && x.closest && x.closest('.hur'); };
  rajz.addEventListener('pointerdown', e => { const g = at(e); if (!g) return; down = true; last = g; play(g); if (e.target.releasePointerCapture) e.target.releasePointerCapture(e.pointerId); });
  rajz.addEventListener('pointermove', e => { if (!down) return; const g = at(e); if (g && g !== last) { last = g; play(g); } });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { down = false; last = null; });
  rajz.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('.hur'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); play(g); } });
})();
