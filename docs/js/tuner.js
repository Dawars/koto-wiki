// The tuner: listens to the microphone and says which note it hears. The ear is in pitch.js, the words come with the page.
// Nothing is recorded and nothing leaves the device: the sound goes from the microphone into an analyser, and only its last fraction of a second is ever looked at.
// Written for old phones too: no language features younger than 2019 (tools/check-site.mjs checks it).
(() => {
  const R = document.getElementById('hangolo'); if (!R) return;
  const { t: W, h: HANG } = JSON.parse(R.querySelector('script').textContent), { koveto, midi } = window.HANGMAGASSAG, $ = s => R.querySelector(s), $$ = s => [...R.querySelectorAll(s)], put = (s, o) => (W.az ? s.replace(/\b([Aa]) \{([nm])\}/g, (_, a, k) => `${a}${W.az.includes(o[k]) ? 'z' : ''} ${o[k]}`) : s).replace(/\{(\w)\}/g, (_, k) => o[k]);
  const KEY = 'koto-hangolo', S = { mod: 'barmi', a4: 440, hang: 'hira', alap: 62 }; try { const v = JSON.parse(localStorage.getItem(KEY)) || {}; if (v.mod === 'koto') S.mod = 'koto'; if (v.a4 === 442) S.a4 = 442; if (HANG[v.hang]) S.hang = v.hang; if ([62, 60, 57, 55].includes(v.alap)) S.alap = v.alap; } catch (e) {}
  if (location.hash === '#koto') S.mod = 'koto'; const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const PONTOS = 5;      // cents: so close counts as right
  // ---- names ----
  const pc = m => ((m % 12) + 12) % 12, okt = m => Math.floor(m / 12) - 1;
  // the tables of the wiki write D♭ and G♭ in koto tunings, but F♯ where string 1 is A
  const nev = m => { const p = pc(m), [a, b] = W.nevek[p]; return S.mod === 'koto' && (p === 1 || (p === 6 && S.alap !== 57)) ? [b, a] : [a, b]; }, teljes = m => nev(m)[0] + okt(m);
  // ---- the thirteen strings ----
  let cur = 0, done = new Set(), told = false; const cel = i => S.alap + HANG[S.hang][i], next = () => { for (let k = 1; k < 13; k++) { const i = (cur + k) % 13; if (!done.has(i)) return i; } return -1; };
  function strings() {
    const box = $('.hurok13'); if (!box.children.length) box.innerHTML = HANG.hira.map((_, i) => `<button type="button" data-i="${i}"><b>${i + 1}</b><span></span></button>`).join('');
    [...box.children].forEach((b, i) => { const k = done.has(i), h = teljes(cel(i)); b.lastChild.textContent = h; b.classList.toggle('kesz', k); b.setAttribute('aria-pressed', i === cur); b.setAttribute('aria-label', put(k ? W.hurKesz : W.hur, { n: i + 1, h })); });
    $('.cel').textContent = put(W.cel, { n: cur + 1, h: teljes(cel(cur)) });
  }
  // ---- what is shown ----
  let shown = ''; const say = s => { if (s !== shown) $('.uzenet').textContent = shown = s; };
  const clear = () => { $('.nagyhang b').textContent = '–'; $('.nagyhang sub').textContent = $('.masnev').textContent = $('.centek').textContent = $('.hint').textContent = ''; R.classList.remove('jo', 'hallom'); R.dataset.tol = ''; $('.mutato').style.left = '50%'; };
  function note(m, off) {      // off: cents from the note, or from the string that is being tuned
    const [a, b] = nev(m); const B = $('.nagyhang b'); if (B.textContent !== a) { B.textContent = a[0]; if (a[1]) B.append(Object.assign(document.createElement('i'), { textContent: a[1] })); } $('.nagyhang sub').textContent = okt(m); $('.masnev').textContent = b ? put(W.masnev, { x: b }) : '';
    $('.mutato').style.left = 50 + Math.max(-50, Math.min(50, off)) * .96 + '%'; const r = Math.round(off), far = Math.abs(off) >= 100, q = far ? Math.round(Math.abs(off) / 100) : Math.abs(r), one = q === 1 ? '1' : ''; $('.centek').textContent = far ? put(W['felhang' + one], { x: q }) : (r > 0 ? '+' : r < 0 ? '−' : '') + put(W['cent' + one], { x: q });
    R.classList.toggle('jo', Math.abs(off) <= PONTOS); R.classList.add('hallom');
  }
  function mode() { R.dataset.mod = S.mod; for (const b of $$('[data-mod]')) if (b !== R) b.setAttribute('aria-pressed', b.dataset.mod === S.mod); for (const b of $$('[data-a4]')) b.setAttribute('aria-pressed', +b.dataset.a4 === S.a4); $('.hangolas').value = S.hang; $('.alap').value = S.alap; strings(); clear(); if (mic) { listen(); say(idle()); } else say(''); voiced(); }
  const voiced = () => $('.uzenet').setAttribute('aria-live', mic && S.mod === 'barmi' ? 'off' : 'polite');      // a screen reader must not talk into the note that somebody is singing
  const idle = () => S.mod === 'koto' ? put(W.figyelKoto, { n: cur + 1 }) : W.figyel;
  // ---- the microphone ----
  let mic = null, ac, an, gyujto = null, buf, kov, raf = 0, lastT = 0, heard = 0, deaf = 0, lock = null, turn = 0;
  function listen() { const koto = S.mod === 'koto', n = 2 ** Math.round(Math.log2(ac.sampleRate * (koto ? .17 : .085))); an.fftSize = Math.max(1024, Math.min(32768, n)); buf = new Float32Array(an.fftSize); kov = koveto(ac.sampleRate, koto ? { nyugodt: .3, varakozas: .12, min: 100 } : { nyugodt: .12, enek: true }); pts = []; since = 0; peak = -99; fresh = false; }
  const awake = async () => { try { if (navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch (e) {} };      // the hands are on the koto, so the phone must not go dark
  async function start() {
    const me = ++turn; say(''); if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return say(W.regi);
    try {
      window.HANGSZER.figyel(true); ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false }); if (me !== turn) return m.getTracks().forEach(t => t.stop());
      mic = m; mic.getTracks().forEach(t => t.addEventListener('ended', () => { if (mic === m) { stop(); say(W.vege); } }));
      const src = ac.createMediaStreamSource(mic), low = ac.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 55; an = ac.createAnalyser(); src.connect(low); low.connect(an);
      // Safari before 2021 cannot hand over the sound as numbers this way: there an older kind of node collects it
      if (!an.getFloatTimeDomainData) { gyujto = new Float32Array(32768); const p = ac.createScriptProcessor(1024, 1, 1); p.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); gyujto.copyWithin(0, d.length); gyujto.set(d, gyujto.length - d.length); }; low.connect(p); p.connect(ac.destination); } else gyujto = null;
      await ac.resume(); if (me !== turn) return;
      R.dataset.all = 'be'; voiced(); clear(); listen(); say(idle()); heard = performance.now(); awake(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); $('.leallit').focus({ preventScroll: true }); const r = R.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) R.scrollIntoView({ block: 'start' });
    } catch (e) { if (me !== turn) return; stop(); say({ NotFoundError: W.nincs, NotReadableError: W.foglalt, AbortError: W.foglalt }[e.name] || W.tiltva); }
  }
  function stop() { turn++; cancelAnimationFrame(raf); if (mic) mic.getTracks().forEach(t => t.stop()); mic = null; if (ac) try { ac.close(); } catch (e) {} ac = null; window.HANGSZER.figyel(false); if (lock) lock.release().catch(() => {}); lock = null; R.dataset.all = 'ki'; voiced(); clear(); say(''); }
  function frame(now) {
    raf = requestAnimationFrame(frame); if (now - lastT < koz) return; lastT = now; const t = now / 1000;
    if (now < deaf) { heard = now; return; }
    const t0 = performance.now(); if (gyujto) buf.set(gyujto.subarray(gyujto.length - buf.length)); else an.getFloatTimeDomainData(buf); const r = kov.be(buf, t); if (r.szol) heard = now; R.style.setProperty('--ero', Math.max(0, Math.min(1, (r.l + 68) / 50)).toFixed(2));
    S.mod === 'koto' ? koto(r, t) : barmi(r, t, now); if (now - heard > 9000 && !(S.mod === 'koto' && R.classList.contains('hallom')) && shown !== W.csend) { clear(); say(W.csend); } ar += (performance.now() - t0 - ar) * .1; koz = Math.max(30, Math.min(120, ar * 2.5));
  }
  // a slow phone looks less often, so that the page never stutters
  let koz = 30, ar = 0;
  // ---- any sound: the nearest note, and the line of the last seconds ----
  let pts = [], lo = 50, hi = 66, said = 0;
  function barmi(r, t, now) {
    const m = r.szol ? midi(r.f, S.a4) : null; pts.push([t, r.nyers && r.szol ? midi(r.nyers, S.a4) : null]); while (pts.length && t - pts[0][0] > 8) pts.shift();
    if (m !== null) { const n = Math.round(m), c = 100 * (m - n), a = Math.abs(c); note(n, c); if (now - said > 200) { said = now; say(a <= PONTOS ? W.pont : a > 35 ? W.kozott : c < 0 ? W.kicsitMely : W.kicsitMagas); } } else if (now - heard > 700) R.classList.remove('hallom', 'jo');
    draw(t, m);
  }
  const cv = $('.vonal'), cx = cv.getContext('2d'); let ink = null, inkT = 0;
  function draw(t, m) {
    const dpr = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    if (!ink || t - inkT > 1) { const c = getComputedStyle(R); ink = Object.fromEntries(['kek', 'vonal', 'halk', 'fa', 'fa-hatter', 'tinta'].map(k => [k, c.getPropertyValue('--' + k).trim()])); ink.font = `600 12px ${c.fontFamily}`; inkT = t; }
    const v = pts.map(p => p[1]).filter(x => x !== null); if (v.length) { let a = Math.min(...v) - 1.5, b = Math.max(...v) + 1.5; const g = 15 - (b - a); if (g > 0) { a -= g / 2; b += g / 2; } lo += (a - lo) * .12; hi += (b - hi) * .12; }
    const y = q => h - (q - lo) / (hi - lo) * h, x = s => 38 + (w - 44) * (1 - (t - s) / 8), lep = h / (hi - lo), now = m === null ? -1 : pc(Math.round(m)); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h); cx.font = ink.font; cx.textBaseline = 'middle';
    // a line for every note without a sharp or flat; the letter that sounds now is lit in every octave
    for (let q = Math.ceil(lo); q <= hi; q++) { const p = pc(q), feher = [0, 2, 4, 5, 7, 9, 11].includes(p), most = p === now; if (most) { cx.fillStyle = ink['fa-hatter']; cx.fillRect(34, y(q) - lep / 2, w, lep); } if (!feher && !most) continue; cx.strokeStyle = most ? ink.fa : ink.vonal; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(34, y(q)); cx.lineTo(w, y(q)); cx.stroke(); if (most || lep > 7.5 || p === 0) { cx.fillStyle = most ? ink.tinta : ink.halk; cx.fillText(teljes(q), 2, y(q)); } }
    cx.strokeStyle = ink.kek; cx.lineWidth = 3.5; cx.lineJoin = cx.lineCap = 'round'; cx.beginPath(); let on = false, last = 0; for (const [s, q] of pts) { if (q === null || (on && Math.abs(q - last) > 3)) { on = false; if (q === null) continue; } on ? cx.lineTo(x(s), y(q)) : cx.moveTo(x(s), y(q)); on = true; last = q; } cx.stroke();
  }
  // ---- the koto: one string after the other ----
  let since = 0, peak = -99, fresh = false, away = 0;
  function koto(r, t) {
    if (r.uj) { peak = -99; fresh = true; since = away = 0; } peak = Math.max(peak, r.l);
    if (!r.szol || r.l < peak - 36) { since = 0; if (R.classList.contains('hallom') && t - kov.pengetve > 6) R.classList.add('regi'); return; } R.classList.remove('regi');
    const m = midi(r.f, S.a4);
    // all thirteen are done: whichever is plucked now is looked at once more
    if (done.size === 13) { let j = cur; HANG[S.hang].forEach((_, k) => { const i = (cur + k) % 13; if (Math.abs(m - cel(i)) < Math.abs(m - cel(j)) - .01) j = i; }); const off = 100 * (m - cel(j)); if (Math.abs(off) > 80) return; if (j !== cur) { cur = j; strings(); } note(cel(cur), off); $('.hint').textContent = ''; if (fresh) { fresh = false; since = 0; } since = since || t; if (t - since > .2) { R.dataset.tol = Math.abs(off) <= PONTOS + 2 ? '' : off < 0 ? 'j' : 'b'; say(R.dataset.tol ? off < 0 ? W.tolJobbra : W.tolBalra : W.jo); } return; }
    // a finished string: the next pluck belongs to the next string, unless it is the same one again
    if (done.has(cur)) { const d = Math.abs(m - cel(cur)), n = next(); if (n >= 0 && ((fresh && d > .15) || (d > .6 && (away = away || t) && t - away > .3))) { cur = n; strings(); } else { if (d <= .6) { away = 0; note(cel(cur), 100 * (m - cel(cur))); } return; } } fresh = false; away = 0;
    const off = 100 * (m - cel(cur)), a = Math.abs(off), near = Math.round(m); note(a < 60 ? cel(cur) : near, off); let hint = '';
    if (a > 80) { let j = -1; HANG[S.hang].forEach((_, i) => { if (i !== cur && Math.abs(m - cel(i)) < .4 && (j < 0 || Math.abs(i - cur) < Math.abs(j - cur))) j = i; }); hint = j >= 0 ? put(W.masik, { h: teljes(cel(j)), m: j + 1, n: cur + 1 }) : Math.abs(a - 1200) < 45 ? off < 0 ? W.oktav : W.oktavFel : ''; } $('.hint').textContent = hint;
    if (a <= PONTOS) { R.dataset.tol = ''; since = since || t; if (t - since > .45) { done.add(cur); strings(); const n = next(); say(n < 0 ? W.mind : put(W.kesz, { n: cur + 1, m: n + 1 })); } else say(W.jo); }
    else { if (a > PONTOS + 2) since = 0; R.dataset.tol = off < 0 ? 'j' : 'b'; say(off < 0 ? W.tolJobbra : W.tolBalra); }
  }
  // ---- buttons ----
  $('.mikrofon').addEventListener('click', start); $('.leallit').addEventListener('click', () => { stop(); $('.mikrofon').focus({ preventScroll: true }); });
  R.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mod) { S.mod = b.dataset.mod; save(); mode(); } else if (b.dataset.a4) { S.a4 = +b.dataset.a4; save(); mode(); }
    else if (b.dataset.i) { cur = +b.dataset.i; done.delete(cur); strings(); clear(); since = 0; fresh = false; if (mic) say(idle()); }
    else if (b.classList.contains('elolrol')) { done.clear(); cur = 0; strings(); clear(); since = 0; if (mic) say(idle()); }
    else if (b.classList.contains('hallgasd')) { const s = 2.6; deaf = performance.now() + s * 1000 + 250; clear(); say(W.szolMost); window.PENGET(cel(cur) + 12 * Math.log2(S.a4 / 440), s).then(() => { deaf = performance.now() + s * 1000 + 250; setTimeout(() => { if (shown === W.szolMost) say(mic ? idle() : ''); }, s * 1000 + 300); }); } });
  for (const [c, k, f] of [['.hangolas', 'hang', String], ['.alap', 'alap', Number]]) $(c).addEventListener('change', e => { S[k] = f(e.target.value); done.clear(); cur = 0; save(); mode(); });
  document.addEventListener('visibilitychange', () => { if (!mic) return; const be = !document.hidden; mic.getTracks().forEach(t => { t.enabled = be; }); if (be) { ac.resume(); awake(); heard = performance.now(); } });      // out of sight, nobody listens
  addEventListener('hashchange', () => { if (location.hash === '#koto' && S.mod !== 'koto') { S.mod = 'koto'; mode(); } });
  addEventListener('pagehide', () => { if (mic) stop(); });
  document.addEventListener('click', e => { const a = e.target.closest('[data-hangolo-nyelv]'); if (a) try { localStorage.setItem('koto-hangolo-nyelv', a.dataset.hangoloNyelv); } catch (e) {} });      // the short address remembers the language that was chosen
  mode();

  // ---- the option to keep the tuner on the device (assets/tuner-sw.js does the storing) ----
  const M = document.getElementById('mentes'); if (!M || !navigator.serviceWorker || !window.caches || !window.isSecureContext) return;
  const T = JSON.parse(M.querySelector('script').textContent), lap = new URL(M.dataset.lap, location.href.split(/[?#]/)[0]).href, gomb = M.querySelector('button'), all = M.querySelector('.allapot'), hova = M.querySelector('.hova'), app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent); let kero = null, telepitve = false;
  const megvan = () => caches.open('koto-hangolo ' + lap).then(c => c.match(lap)).then(Boolean, () => false);
  const kiir = () => { M.classList.add('megvan'); all.textContent = T.kesz; hova.textContent = app || telepitve ? '' : ios ? T.ios : android ? T.android : T.gep; };
  const varj = r => new Promise((jo, rossz) => { const w = r.installing || r.waiting || r.active; if (!w || w.state === 'activated') return jo(); w.addEventListener('statechange', () => { if (w.state === 'activated') jo(); else if (w.state === 'redundant') rossz(new Error('not stored')); }); });
  async function ment() {
    M.classList.add('megy'); all.textContent = T.megy; try { const be = s => navigator.serviceWorker.register('../tuner-sw.js', { scope: s }).then(varj); await be(lap); if (!await megvan()) { for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope === lap) await r.unregister(); await be(lap); } be('../tuner').catch(() => {}); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); if (!await megvan()) throw new Error('not stored'); kiir(); } catch (e) { all.textContent = T.hiba; } M.classList.remove('megy');
  }
  // Android offers to put the tuner on the home screen by itself; the offer waits until somebody asks for it here
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); kero = e; }); addEventListener('appinstalled', () => { telepitve = true; hova.textContent = ''; });
  gomb.addEventListener('click', () => { if (kero) { const k = kero; kero = null; k.prompt().catch(() => {}); } ment(); });
  // until 30 December 2026 the storing script was called hangolo-sw.js: whoever saved the tuner before gets the new one, or later repairs would never arrive
  navigator.serviceWorker.getRegistrations().then(l => { for (const r of l) if (r.active && /\/hangolo-sw\.js$/.test(r.active.scriptURL)) navigator.serviceWorker.register('../tuner-sw.js', { scope: r.scope }).catch(() => {}); }).catch(() => {});
  M.hidden = false; megvan().then(v => { if (v) kiir(); else if (app) ment(); });      // opened from its own icon for the first time: store it at once
})();
