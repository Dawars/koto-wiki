// Metronome and rhythm tester. Everything is timed by the clock of the sound, because only that one says when a click is really heard. The ear for claps and strings is in ritmus-ful.js, the words come with the page.
// Written for old phones too: no language features younger than 2019. Nothing is recorded and nothing leaves the device.
(() => {
  const R = document.getElementById('ritmus'); if (!R) return;
  const A = JSON.parse(R.querySelector('script').textContent), W = A.t, F = window.RITMUSFUL, $ = s => R.querySelector(s), $$ = s => [...R.querySelectorAll(s)], put = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
  const KEY = 'koto-ritmus', S = { mod: 'utes', tempo: 60, utem: 4, keses: null }; try { const v = JSON.parse(localStorage.getItem(KEY)) || {}; if (v.tempo >= 40 && v.tempo <= 160) S.tempo = v.tempo; if (v.utem === 3) S.utem = 3; if (typeof v.keses === 'number' && Math.abs(v.keses) < .5) S.keses = v.keses; } catch (e) {}
  if (location.hash === '#sakura') S.mod = 'sakura'; const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tempo: S.tempo, utem: S.utem, keses: S.keses })); } catch (e) {} };
  const pad = $('.pad'), skala = $('.skala'), korok = $('.korok'), hangok = $$('.sav-hang'), fejek = $$('.allas'); let shown = ''; const say = s => { if (s !== shown) $('.uzenet').textContent = shown = s; };
  // the notes of the song: { h: string, t: beat at which it begins, l: beats }
  const DAL = []; { let t = 0; for (const [h, l] of A.sakura) { DAL.push({ h, t, l }); t += l; } }
  const DALHOSSZ = 16;

  // ---- the clock ----
  // currentTime moves in jumps, up to a fortieth of a second on some phones; the smallest difference to the clock of the page is the true one
  let ac = null, elter = 0, rec = null; const orak = () => { const d = performance.now() / 1000 - ac.currentTime; elter = elter === null ? d : Math.min(elter + .00002, d); };
  const hangIdo = p => p / 1000 - elter, kesik = () => (ac.outputLatency || ac.baseLatency || 0);      // page time in ms -> time of the sound; how late the sound leaves the device, as far as the browser knows

  // ---- one run ----
  let fut = null, idozito = 0, raf = 0, zar = null, mic = null, be = null, kesesMic = null;
  function katt(t, eros) {
    const o = ac.createOscillator(), g = ac.createGain(); o.connect(g); g.connect(ac.destination); if (mic) { const n = 32, c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = (eros ? .9 : .5) * Math.pow(Math.sin(Math.PI * i / (n - 1)), 2); o.frequency.value = F.KATT; g.gain.value = 0; g.gain.setValueCurveAtTime(c, t, .03); o.start(t); o.stop(t + .035); return; }
    o.frequency.value = eros ? 1568 : 1046; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(eros ? .8 : .5, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + .06); o.start(t); o.stop(t + .07);
  }
  async function indul(proba) {
    megall(true); const HA = window.HANGSZER; ac = HA.ctx(); try { if (navigator.audioSession) navigator.audioSession.type = mic ? 'play-and-record' : 'playback'; } catch (e) {}      // iPhone: click even when the phone is muted
    const dal = S.mod === 'sakura', en = fut = { proba, dal, utes: 60 / S.tempo, utem: dal ? 4 : S.utem, lista: [], kov: 0, sorsz: 0, meres: [], jegy: [], szolt: [] }; R.dataset.all = 'be'; R.dataset.proba = proba ? 'be' : 'ki'; torol(); allit();
    try { await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 600))]); } catch (e) {} if (dal && !mic) { const t = HA.toltsd(); if (!proba) rec = await t; else t.then(r => { rec = r; }); } if (fut !== en) return;
    elter = null; for (let i = 0; i < 6; i++) { orak(); await new Promise(r => setTimeout(r, 12)); } if (fut !== en) return;
    const kell = proba && kes() === null; en.elo = dal ? (kell ? 8 : 4) : 0; en.kov = ac.currentTime + .25; en.kezd = en.kov + en.elo * en.utes; if (dal) for (const [i, h] of DAL.entries()) en.lista.push({ t: en.kezd + h.t * en.utes, i, el: hangok[i], h: h.h });
    say(!proba ? W.figyeld : kell ? (mic ? W.merekTaps : W.merek) : dal ? W.szamol : mic ? W.tapsolj : ''); idozito = setInterval(utemez, 25); utemez(); cancelAnimationFrame(raf); raf = requestAnimationFrame(rajzol); ebren(); if (proba && !mic) pad.focus({ preventScroll: true });
  }
  const ebren = async () => { try { if (navigator.wakeLock) zar = await navigator.wakeLock.request('screen'); } catch (e) {} };
  function utemez() {
    const f = fut; if (!f) return; orak(); if (f.dal && f.sorsz >= f.elo + DALHOSSZ) { if (ac.currentTime > f.kezd + (DALHOSSZ + .3) * f.utes) megall(); return; }
    while (f.kov < ac.currentTime + .16) { const elso = f.sorsz % f.utem === 0; katt(f.kov, elso); f.szolt.push(f.kov); if (f.szolt.length > 24) f.szolt.shift(); const u = { t: f.kov, i: f.sorsz, k: f.sorsz % f.utem }; if (f.dal) { if (f.sorsz < f.elo) (f.bevezeto = f.bevezeto || []).push(u); } else { f.lista.push(u); if (f.lista.length > 40) f.lista.shift(); }
      if (f.dal && !f.proba) for (const e of f.lista) if (!e.szol && e.t < f.kov + f.utes - .001 && e.t >= f.kov - .001) { e.szol = true; if (rec) try { window.HANGSZER.hur(rec, e.h, e.t - ac.currentTime); } catch (x) {} }
      f.sorsz++; f.kov += f.utes; if (f.dal && f.sorsz >= f.elo + DALHOSSZ) break; }
  }
  function megall(csendben) {
    const f = fut; fut = null; clearInterval(idozito); cancelAnimationFrame(raf); if (zar) zar.release().catch(() => {}); zar = null; R.dataset.all = 'ki'; R.dataset.proba = ''; for (const e of $$('.most')) e.classList.remove('most'); for (const h of fejek) h.classList.remove('lat'); allit(); if (!f || csendben) return;
    if (!f.proba) return say(''); if (f.dal) for (const e of f.lista) if (!e.kesz && e.t < ac.currentTime) { jegyez(e, 'kimaradt'); f.jegy.push('kimaradt'); }
    const n = f.jegy.length, db = k => f.jegy.filter(x => x === k).length, p = db('jo'), k = db('kimaradt'), ko = db('koran'), ke = db('keson'); if (n - k < 3) return say(f.dal && n ? W.semmi : ''); say(p === n ? put(W.mind, { n }) : [put(W.eredmeny, { n, p }), ko + ke < 2 ? '' : ko > 2 * ke ? W.siet : ke > 2 * ko ? W.kesik : W.vegyes, k ? put(W.kimaradt, { k }) : ''].filter(Boolean).join(' '));
  }

  // ---- judging ----
  const kes = () => mic ? kesesMic : S.keses;
  const jegyez = (e, k) => { e.kesz = true; if (!e.el) return; e.el.classList.remove('jo', 'koran', 'keson', 'kimaradt'); e.el.classList.add(k); const t = e.el.querySelector('.itelet'); if (t) t.textContent = { jo: '✓', koran: '←', keson: '→', kimaradt: '' }[k]; };
  function pottyot(d, k) { const i = document.createElement('i'); i.className = 'pont ' + k; i.style.left = 50 + Math.max(-49, Math.min(49, d / .16 * 49)) + '%'; for (const p of $$('.pont')) p.classList.add('regi'); skala.append(i); const l = $$('.pont'); if (l.length > 10) l[0].remove(); }
  // somebody tapped, clapped or plucked at this moment of the sound's clock
  function utott(t) {
    const f = fut; if (!f || !f.proba || !f.sorsz) return; const K = kes(), felt = K === null ? (mic ? .08 : kesik() + .02) : K;
    const kozel = l => l.reduce((b, e) => !b || Math.abs(t - e.t - felt) < Math.abs(t - b.t - felt) ? e : b, null), bev = f.dal && f.bevezeto && (!f.lista.length || t - felt < f.kezd - f.utes / 2);
    // the first ones only measure how late this device is
    if (K === null) { const e = kozel(f.dal ? f.bevezeto || [] : f.lista); if (!e) return; const d = t - e.t; if (Math.abs(d - felt) > f.utes * .45) return; f.meres.push(d); pottyot(d - felt, 'semleges'); let m = F.keses(f.meres, { kell: 5 }); if (m === null && f.meres.length >= 12) m = F.kozep(f.meres); if (m !== null) { if (mic) kesesMic = m; else { S.keses = m; save(); } for (const p of $$('.pont')) p.remove(); say(W.kimertem); allit(); } else say(mic ? W.merekTaps : W.merek); return; }
    if (bev) return;
    const e = kozel(f.lista); if (!e) return; const d = t - e.t - K, a = Math.abs(d), abl = F.ablak(f.utes); let kovk = Infinity; if (f.dal) for (const x of f.lista) if (x !== e) kovk = Math.min(kovk, Math.abs(x.t - e.t));
    if (e.kesz || (f.dal && a > .45 * Math.min(kovk, f.utes))) { if (f.dal && d > 0) say(W.meg); return; }
    const k = a <= abl ? 'jo' : d < 0 ? 'koran' : 'keson'; if (!f.dal) e.el = korok.querySelectorAll('g')[e.k]; jegyez(e, k); f.jegy.push(k); pottyot(d, k); say(k === 'jo' ? W.pont : a < 2 * abl ? (d < 0 ? W.kicsitKoran : W.kicsitKeson) : d < 0 ? W.koran : W.keson);
    if (f.dal && !mic && rec) try { window.HANGSZER.hur(rec, e.h, 0); } catch (x) {}      // a tap plays the string of its note
    // eight in a row equally wrong are not the player but the device (headphones were plugged in): measure anew without a word
    f.utobbi = (f.utobbi || []).concat(d).slice(-8); if (f.utobbi.length === 8) { const m = F.kozep(f.utobbi); if (Math.abs(m) > .11 && F.kozep(f.utobbi.map(x => Math.abs(x - m))) < .03) { if (mic) kesesMic += m; else { S.keses += m; save(); } f.utobbi = []; } }
  }

  // ---- the pictures ----
  function koroket() { const n = S.utem, u = 336 / n; korok.innerHTML = `<path class="utemv" d="M4 8V90M340 8V90"/>` + Array.from({ length: n }, (_, i) => `<g><circle cx="${4 + (i + .5) * u}" cy="42" r="${i ? 14 : 23}"/><text class="itelet" x="${4 + (i + .5) * u}" y="${i ? 47 : 48}"></text><text class="szam" x="${4 + (i + .5) * u}" y="88">${i + 1}</text></g>`).join(''); }
  function rajzol() {
    raf = requestAnimationFrame(rajzol); const f = fut; if (!f || !f.sorsz) return; const t = hangIdo(performance.now()) - kesik(), G = korok.querySelectorAll('g');
    if (!f.dal) { let m = null; for (const u of f.lista) if (u.t <= t) m = u; if (m && m !== f.most) { f.most = m; G.forEach((g, i) => g.classList.toggle('most', i === m.k)); if (!m.kesz && G[m.k]) { const g = G[m.k]; g.classList.remove('jo', 'koran', 'keson'); g.querySelector('.itelet').textContent = ''; } } return; }
    const b = (t - f.kezd) / f.utes; let m = -1; if (b < 0) { const v = Math.floor(b + f.elo); $('.pad span').textContent = v >= 0 && v >= f.elo - 4 ? String((v % 4) + 1) : felirat(); } else if (f.irt !== 1) { f.irt = 1; $('.pad span').textContent = felirat(); }
    DAL.forEach((h, i) => { if (b >= h.t && b < h.t + h.l) m = i; }); hangok.forEach((e, i) => e.classList.toggle('most', i === m)); for (const h of fejek) { const r = +h.dataset.sor, x = b - 8 * r; h.classList.toggle('lat', x >= (r ? 0 : -.5) && x < 8); h.setAttribute('transform', `translate(${(A.x + x * A.u).toFixed(1)} 0)`); }
    if (f.proba && kes() !== null) for (const e of f.lista) if (!e.kesz && t > e.t + .5 * f.utes + .12) { jegyez(e, 'kimaradt'); f.jegy.push('kimaradt'); }
  }
  const torol = () => { for (const e of hangok) { e.classList.remove('jo', 'koran', 'keson', 'kimaradt'); e.querySelector('.itelet').textContent = ''; } koroket(); for (const p of $$('.pont')) p.remove(); };
  const felirat = () => !fut ? W.indit : !fut.proba ? W.figyeld : mic ? (S.mod === 'sakura' ? W.tapsoljHang : W.tapsolj) : S.mod === 'sakura' ? W.koppintsHang : W.koppints;
  function allit() { R.dataset.mod = S.mod; R.dataset.mic = mic ? 'be' : 'ki'; for (const b of $$('[data-mod]')) if (b !== R) b.setAttribute('aria-pressed', b.dataset.mod === S.mod); for (const b of $$('[data-utem]')) b.setAttribute('aria-pressed', +b.dataset.utem === S.utem); $('output').textContent = S.tempo; $('#tempo').value = S.tempo; $('.pad span').textContent = felirat(); $('.ujramer').hidden = S.keses === null || !!mic; $('.mikrofon span').textContent = mic ? W.mikrofonKi : W.mikrofonBe; const z = F.ablak(60 / S.tempo) / .16 * 49; $('.zona').style.left = 50 - z + '%'; $('.zona').style.width = 2 * z + '%'; $('.uzenet').setAttribute('aria-live', fut && fut.proba ? 'off' : 'polite'); }
  function tempora(v) { S.tempo = Math.max(40, Math.min(160, Math.round(v))); save(); if (fut) { if (fut.dal) megall(true); else fut.utes = 60 / S.tempo; } allit(); }

  // ---- the microphone ----
  async function mikrofon() {
    if (mic) { const v = !!fut; micKi(); say(''); if (v) megall(true); allit(); return; } if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return say(W.regi); megall(true); ac = window.HANGSZER.ctx(); ac.resume();
    try { const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false }); mic = m; m.getTracks().forEach(t => t.addEventListener('ended', () => { if (mic === m) { micKi(); megall(true); } })); } catch (e) { return say({ NotFoundError: W.nincs, NotReadableError: W.foglalt, AbortError: W.foglalt }[e.name] || W.tiltva); }
    const N = 1024, sr = ac.sampleRate, ful = F.ful(sr), src = ac.createMediaStreamSource(mic), p = ac.createScriptProcessor(N, 1, 1); let n = 0, t0 = null, hallott = []; be = [src, p]; kesesMic = null; src.connect(p); p.connect(ac.destination);
    p.onaudioprocess = e => { const most = ac.currentTime - N / sr; if (t0 === null || Math.abs(t0 + n / sr - most) > .12) { t0 = most; n = 0; hallott = []; } const L = ful.be(e.inputBuffer.getChannelData(0), t0 + n / sr); n += N; if (!fut || !fut.proba) return;
      for (const u of L) { if (!u.katt) { utott(u.t); continue; }
        // our own click came back: now the delay of loudspeaker and microphone together is known exactly
        const f = fut, c = f.szolt.filter(t => u.t - t > -.02 && u.t - t < .45).pop(); if (c === undefined) continue; hallott = hallott.concat(u.t - c).slice(-6); const m = F.keses(hallott, { kell: 3, szoras: .008 }); if (m !== null && (kesesMic === null || Math.abs(m - kesesMic) > .015)) { const uj = kesesMic === null; kesesMic = m; f.utobbi = []; if (uj) { say(W.hallomMagam); allit(); } } } };
    allit(); indul(true);
  }
  function micKi() { if (be) for (const x of be) try { x.disconnect(); } catch (e) {} be = null; if (mic) mic.getTracks().forEach(t => t.stop()); mic = null; kesesMic = null; }

  // ---- buttons ----
  const ido = e => { const n = performance.now(), t = e.timeStamp; return t > 0 && Math.abs(n - t) < 1000 ? t : n; }; let utolso = -9999;
  const erint = e => { if (!fut || !fut.proba || mic) return; if (e.cancelable) e.preventDefault(); utolso = performance.now(); pad.classList.add('le'); setTimeout(() => pad.classList.remove('le'), 90); utott(hangIdo(ido(e))); };
  if ('onpointerdown' in window) pad.addEventListener('pointerdown', erint); else { pad.addEventListener('touchstart', erint, { passive: false }); pad.addEventListener('mousedown', e => { if (performance.now() - utolso > 700) erint(e); }); }
  pad.addEventListener('keydown', e => { if (e.key !== ' ' && e.key !== 'Enter') return; if (!fut) return; e.preventDefault(); if (!e.repeat) erint(e); });
  pad.addEventListener('click', () => { if (!fut && performance.now() - utolso > 500) indul(true); });
  R.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b || b === pad) return;
    if (b.dataset.mod) { megall(true); S.mod = b.dataset.mod; torol(); say(''); allit(); } else if (b.dataset.utem) { megall(true); S.utem = +b.dataset.utem; save(); torol(); allit(); } else if (b.dataset.lep) tempora(S.tempo + +b.dataset.lep);
    else if (b.classList.contains('hallgasd')) { if (mic) micKi(); indul(false); } else if (b.classList.contains('leallit')) { megall(); pad.focus({ preventScroll: true }); } else if (b.classList.contains('ujramer')) { S.keses = null; save(); allit(); indul(true); } else if (b.classList.contains('mikrofon')) mikrofon(); });
  $('#tempo').addEventListener('input', e => tempora(+e.target.value));
  document.addEventListener('visibilitychange', () => { if (document.hidden && (fut || mic)) { megall(true); micKi(); say(''); allit(); } }); addEventListener('hashchange', () => { if (location.hash === '#sakura' && S.mod !== 'sakura') { megall(true); S.mod = 'sakura'; torol(); allit(); } });
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-hangolo-nyelv]'); if (a) try { localStorage.setItem('koto-hangolo-nyelv', a.dataset.hangoloNyelv); } catch (x) {} });
  window.RITMUS = { get allapot() { return { fut: !!fut, elter, keses: kes(), kesik: ac ? kesik() : 0, lista: fut ? fut.lista.map(e => e.t) : [], bevezeto: fut && fut.bevezeto ? fut.bevezeto.map(e => e.t) : [], jegy: fut ? fut.jegy.slice() : [] }; } };      // for the tests
  torol(); allit();
})();
