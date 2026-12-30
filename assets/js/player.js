// The video player. Nothing is loaded from YouTube before a click. YouTube cannot show a foreign subtitle file,
// so our own line of text stands under the picture and follows the player's clock: pause, jump and speed included.
// Films without our subtitles can have YouTube's own captions, translated by YouTube. They are often far off, so they are shown only to those who switch them on.
// That switch ("captions" module, translationLanguage) is not in YouTube's documentation: if it ever stops working, the film simply plays without captions.
(() => {
  const K = window.KOTO || {}, T = K.t || {}, v = K.v ? '?v=' + K.v : '', subs = new Set(K.feliratok ? K.feliratosak : []), blocked = new Set(K.tiltott || []);
  let api, P = null; const saved = { get: () => { try { return localStorage.getItem('felirat') !== 'ki'; } catch { return true; } }, set: v => { try { localStorage.setItem('felirat', v ? 'be' : 'ki'); } catch {} }, yt: v => { try { if (v === undefined) return localStorage.getItem('ytfelirat') === 'be'; localStorage.setItem('ytfelirat', v ? 'be' : 'ki'); } catch { return false; } } };
  const loadApi = () => api ||= new Promise((ok, no) => { if (window.YT?.Player) return ok(); window.onYouTubeIframeAPIReady = ok; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { api = null; no(new Error('api')); }; document.head.append(s); });
  let tr; const tracks = () => tr ||= new Promise(ok => { const s = document.createElement('script'); s.src = 'js/youtube-subtitles.js' + v; s.onload = s.onerror = ok; document.head.append(s); });
  const secs = t => t.split(':').reduce((a, b) => a * 60 + parseFloat(b), 0), clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const parse = t => t.replace(/\r/g, '').split(/\n\n+/).map(b => { const l = b.split('\n'), i = l.findIndex(x => x.includes('-->')); if (i < 0) return null; const [a, z] = l[i].split('-->').map(x => secs(x.trim().split(/\s/)[0])); return { a, z, t: l.slice(i + 1).join('\n') }; }).filter(Boolean);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const btn = (text, fn, cls) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };

  function close() { if (!P) return; clearInterval(P.tick); try { P.yt?.destroy?.(); } catch {} if (P.card) { P.box.replaceWith(P.card); } else P.box.remove(); document.body.classList.remove('dokkolt', 'teli'); P = null; }
  async function open(id, t, label, card, about) {
    if (P?.id === id && P.yt?.seekTo) { P.say?.(about); P.yt.seekTo(t || 0, true); P.yt.playVideo(); if (card || P.card) P.box.scrollIntoView({ block: 'nearest' }); return; }
    close();
    const box = el('div', 'lejatszo' + (card ? '' : ' dokk')), kep = el('div', 'kep'), hely = el('div'), sor = el('p', 'felirat'), gombok = el('div', 'gombok'), has = subs.has(id);
    box.setAttribute('role', 'region'); box.setAttribute('aria-label', T.video); kep.append(hely); box.append(kep);
    const me = P = { id, box, card, cues: [], shown: -2, on: has ? saved.get() : saved.yt() };
    if (has) { sor.lang = K.nyelv; box.append(sor); const b = btn('', () => { me.on = !me.on; saved.set(me.on); draw(); }); const draw = () => { b.textContent = me.on ? T.feliratBe : T.feliratKi; b.setAttribute('aria-pressed', me.on); sor.hidden = !me.on || me.baj; }; me.draw = draw; draw(); gombok.append(b); }
    const mirol = el('p', 'mirol'); me.say = x => { mirol.textContent = x || ''; mirol.dataset.elott = T.errolSzol; mirol.hidden = !x; }; me.say(about); box.append(mirol);
    const ytGomb = btn('', () => { me.on = !me.on; saved.yt(me.on); captions(); }), ytSzo = el('p', 'gepi'); ytGomb.hidden = ytSzo.hidden = true; if (!has) gombok.append(ytGomb);
    // Which track a film has is known from js/youtube-subtitles.js: the player itself often says "none" for automatic captions.
    const wait = ms => new Promise(r => setTimeout(r, ms)), felirata = () => { ytGomb.textContent = me.on ? T.ytBe : T.ytKi; ytGomb.setAttribute('aria-pressed', me.on); ytSzo.textContent = me.on ? (window.YTFELIRAT[id].startsWith(K.nyelv) ? T.ytEredeti : T.ytFeliratrol) : T.nincsSajat; };
    const captions = async () => {
      const k = (window.YTFELIRAT || {})[id]; if (!k) return; felirata(); const lang = k.replace('*', '');
      try {
        if (!me.on) { me.yt.unloadModule('captions'); return; }
        me.yt.loadModule('captions');
        for (const ms of [600, 900, 1500, 2500]) { await wait(ms); if (P !== me || !me.on) return; me.yt.setOption('captions', 'track', { languageCode: lang, ...(k.endsWith('*') ? { kind: 'asr' } : {}), ...(lang.startsWith(K.nyelv) ? {} : { translationLanguage: { languageCode: K.nyelv, languageName: K.nyelvnev } }) }); }      // it takes the order only once its caption part has loaded
      } catch {}
    };
    const findCaptions = async () => {
      if (me.asked) return; me.asked = true; if (has) { try { me.yt.unloadModule('captions'); } catch {} return; }
      await tracks(); if (P !== me) return; ytSzo.hidden = false;
      if ((window.YTFELIRAT || {})[id]) { ytGomb.hidden = false; captions(); } else ytSzo.textContent = T.nincsFelirat;
    };
    const full = btn(T.teljes, () => { const f = document.fullscreenElement || document.webkitFullscreenElement; if (f) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } else if (box.requestFullscreen || box.webkitRequestFullscreen) { Promise.resolve((box.requestFullscreen || box.webkitRequestFullscreen).call(box)).catch(big); } else big(); });
    const big = () => { const on = document.body.classList.toggle('teli'); full.textContent = on ? T.kisebb : T.teljes; };      // iPhone: no full screen for our own box, so it fills the window
    gombok.append(full); const a = el('a', 'ki', 'YouTube'); a.href = `https://www.youtube.com/watch?v=${id}${t ? `&t=${t}s` : ''}`; a.rel = 'noopener'; gombok.append(a, btn(T.bezaras, close, 'zar')); box.append(gombok, ytSzo);
    if (has) { box.append(el('p', 'gepi', T.sajatFeliratrol)); const d = el('details', 'szovege'), ol = el('ol'); d.append(el('summary', '', T.feliratSzovege), ol); box.append(d); me.list = ol; }
    if (card) card.replaceWith(box); else { document.body.append(box); document.body.classList.add('dokkolt'); }
    if (card) box.scrollIntoView({ block: 'nearest' }); full.focus({ preventScroll: true });
    if (has) fetch(`subtitles/${id}.${K.nyelv}.vtt${v}`).then(r => { if (!r.ok) throw 0; return r.text(); }).then(x => { me.cues = parse(x); me.cues.forEach((c, i) => { const li = el('li'); li.append(btn(clock(c.a), () => { me.yt?.seekTo?.(c.a, true); me.yt?.playVideo?.(); }, 'ido'), el('span', '', c.t.replace(/\n/g, ' '))); me.list.append(li); }); }).catch(() => { sor.textContent = T.feliratHiba; });
    try { await loadApi(); } catch { sor.remove(); kep.replaceWith(el('p', 'gond', T.lejatszoHiba)); return; }
    if (P !== me) return;
    let last = -1, at = 0, rate = 1;
    const now = () => { const c = me.yt.getCurrentTime?.() ?? 0, p = performance.now(); if (c !== last) { last = c; at = p; } return me.playing ? c + Math.min(.3, (p - at) / 1000 * rate) : c; };      // YouTube tells its time only a few times a second
    const show = () => { if (!has || !me.cues.length) return; const s = now(); me.time = s; let i = -1; for (let k = 0; k < me.cues.length && me.cues[k].a <= s; k++) if (s < me.cues[k].z + .15) i = k; /* the hair's breadth between two lines is no pause */ if (i === me.shown) return; me.shown = i; sor.textContent = i < 0 ? '' : me.cues[i].t; [...me.list.children].forEach((li, k) => li.classList.toggle('most', k === i)); };
    const hiba = el('p', 'gond', T.nemJatszhato + ' '), hl = el('a', 'ki', T.megnyitom); hl.href = a.href; hl.rel = 'noopener'; hiba.append(hl); hiba.hidden = true; hiba.setAttribute('role', 'status'); kep.after(hiba);
    const baj = v => { me.baj = v; hiba.hidden = !v; me.draw?.(); };
    me.yt = new YT.Player(hely, { host: 'https://www.youtube-nocookie.com', videoId: id, playerVars: { autoplay: 1, start: Math.floor(t || 0), playsinline: 1, mute: /[?&]nema\b/.test(location.search) ? 1 : 0, rel: 0, fs: 0, hl: K.nyelv, cc_load_policy: !has && me.on ? 1 : 0, cc_lang_pref: K.nyelv, iv_load_policy: 3, origin: location.origin }, events: {
      onReady: () => { me.tick = setInterval(show, 100); kep.querySelector('iframe')?.setAttribute('title', label || 'YouTube'); },
      onStateChange: e => { me.playing = e.data === 1; if (me.playing) { baj(false); findCaptions(); document.querySelectorAll('.mozdulat video').forEach(f => f.pause()); } rate = me.yt.getPlaybackRate?.() || 1; show(); }, onPlaybackRateChange: e => { rate = e.data; },
      // YouTube writes the reason into its own picture (removed, not to be embedded, "confirm you're not a bot"), and the error number does not tell them apart: 150 can be any of these. So the picture stays, and our line stands under it.
      onError: () => baj(true) } });
    window.KOTO_LEJATSZO = me;
  }
  // what the page says about the place in the film: the sentence the link stands under
  const about = a => { const li = a.closest('.tanacs > li, main li, td'); if (!li || a.closest('.chipek, .vlista, figure')) return ''; const c = li.cloneNode(true); c.querySelectorAll('.kik, a.yt, .jel, svg, ul, ol').forEach(x => x.remove()); const t = c.textContent.replace(/\s+/g, ' ').replace(/[\s,;:()]+$/, '').trim(); return t.length < 25 ? '' : t.length > 230 ? t.slice(0, 225).replace(/\s\S*$/, '') + ' …' : t; };
  document.addEventListener('click', e => { const a = e.target.closest?.('a.yt'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || blocked.has(a.dataset.v)) return; e.preventDefault(); const fig = a.classList.contains('indit') ? a.closest('figure') : null; const inPage = !fig && P?.id !== a.dataset.v ? document.querySelector(`figure.video[data-video="${a.dataset.v}"]`) : null; open(a.dataset.v, +a.dataset.t || 0, a.textContent.trim(), fig || (inPage && inPage.getBoundingClientRect().top > -200 && inPage.getBoundingClientRect().bottom < innerHeight + 200 ? inPage : null), about(a)); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && P && !document.fullscreenElement) { if (document.body.classList.contains('teli')) document.body.classList.remove('teli'); else if (!P.card) close(); } });
})();
