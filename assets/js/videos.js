(() => {
  const V = window.VIDEOK, K = window.KOTO || {}, T = K.t, $ = i => document.getElementById(i), subs = new Set(K.feliratok ? K.feliratosak : []), blocked = new Set(K.tiltott || []);
  const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f-]/g, ''), strip = s => s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
  const R = V.sorok.map((r, i) => ({ r, i, t: fold([r[0], strip(r[1]), r[2], V.kategoriak[r[3]], strip(r[5]), r[9]].join(' ')) }));
  const count = k => { const c = new Map(); for (const { r } of R) c.set(r[k], (c.get(r[k]) || 0) + 1); return c; };
  const big = [...count(2)].filter(([, n]) => n >= 5).sort((a, b) => b[1] - a[1]), bigSet = new Set(big.map(x => x[0])), others = R.length - big.reduce((a, b) => a + b[1], 0);
  for (const [c, n] of big) $('vcs').add(new Option(`${c} (${n})`, c)); if (others) $('vcs').add(new Option(`${T.masCsatornak} (${others})`, '*'));
  const kn = count(3); for (const [k, n] of Object.entries(V.kategoriak)) if (kn.get(k)) $('vk').add(new Option(`${n} (${kn.get(k)})`, k));
  if (!subs.size) $('vf').closest('label').hidden = true;
  const clock = s => s ? (s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : Math.floor(s / 60)) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '';
  let found = [], shown = 0, group = '';
  const li = r => { const e = document.createElement('li'), b = blocked.has(r[6]); e.innerHTML = `<a class="vc yt${b ? ' csak' : ''}" href="https://www.youtube.com/watch?v=${r[6]}${r[7] ? `&amp;t=${r[7]}s` : ''}" data-v="${r[6]}"${r[7] ? ` data-t="${r[7]}"` : ''} rel="noopener">${r[1]}</a><span class="vh">${clock(r[4])}</span>${r[5] ? `<span class="vm">${r[5]}</span>` : ''}<span class="va">${r[0]} · ${r[2]} · ${V.kategoriak[r[3]]}${r[9] ? ` · ${T.hangok} ${r[9]}` : ''}${subs.has(r[6]) ? ` · <b>${T.sajatFelirat}</b>` : ''} · <a href="https://www.youtube.com/watch?v=${r[6]}" rel="noopener">YouTube</a></span>`; return e; };
  const more = () => { const f = document.createDocumentFragment(); for (const x of found.slice(shown, shown + 40)) f.append(li(x.r)); shown = Math.min(found.length, shown + 40); $('vlista').append(f); $('vtobb').hidden = shown >= found.length; $('vdb').textContent = `${T.talalt.replace('{n}', found.length)}${shown < found.length ? T.latszik.replace('{m}', shown) : ''}${group ? T.csoport : ''}.`; };
  function run() {
    const w = fold($('vsz').value).split(/\s+/).filter(Boolean), c = $('vcs').value, k = $('vk').value, s = $('vs').value;
    found = R.filter(({ r, t }) => (!c || (c === '*' ? !bigSet.has(r[2]) : r[2] === c)) && (!k || r[3] === k) && (!group || r[8] === group) && (!$('vf').checked || subs.has(r[6])) && (!$('vr').checked || (r[4] && r[4] < 300)) && w.every(x => /^[a-z]{1,2}\d+$/.test(x) ? t.startsWith(x + ' ') : t.includes(x)));
    if (s) found = [...found].sort((a, b) => s === 'h' ? (a.r[4] || 1e9) - (b.r[4] || 1e9) : b.r[4] - a.r[4]);
    shown = 0; $('vlista').textContent = ''; more();
    const p = new URLSearchParams(); if ($('vsz').value) p.set('q', $('vsz').value); if (c) p.set('csatorna', c); if (k) p.set('fajta', k); if (group) p.set('csoport', group); history.replaceState(null, '', p.toString() ? '#' + p : location.pathname + location.search);
  }
  const load = () => { const p = new URLSearchParams(location.hash.slice(1)); $('vsz').value = p.get('q') || ''; $('vcs').value = (p.get('csatorna') || '').replace(/ /g, ' '); $('vk').value = p.get('fajta') || ''; group = p.get('csoport') || ''; run(); };
  $('szurok').addEventListener('input', () => { group = ''; run(); }); $('vtobb').addEventListener('click', more); addEventListener('hashchange', load); load();
})();
