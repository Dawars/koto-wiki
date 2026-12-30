// Search without a server: the whole text of the site is in search-data.js, loaded only on this page.
(() => {
  const q = document.getElementById('q'), out = document.getElementById('talalat'), info = document.getElementById('kdb'); T = window.KOTO.t; let D = null;
  const map = { á: 'a', é: 'e', í: 'i', ó: 'o', ö: 'o', ő: 'o', ú: 'u', ü: 'u', ű: 'u', ā: 'a', ī: 'i', ū: 'u', ē: 'e', ō: 'o' }, fold = s => s.toLowerCase().replace(/[áéíóöőúüűāīūēō]/g, c => map[c]);      // keeps the length, so a place in the folded text is a place in the text
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), re = w => new RegExp((/[a-z0-9]/.test(w[0]) ? '(?<![a-z0-9])' : '') + w.split('').map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('-?'), 'g');      // kumoijoshi finds kumoi-jōshi
  // "hangolást" should find "hangolás": a long word may lose its last letters
  const forms = w => w.length > 6 ? [w, w.slice(0, -1), w.slice(0, -2)] : w.length > 4 ? [w, w.slice(0, -1)] : [w];
  function run() {
    const words = fold(q.value.trim()).split(/\s+/).map(w => w.replace(/-/g, '')).filter(Boolean); out.textContent = ''; if (!words.length) { info.textContent = ''; return; }
    const hits = [];
    for (const [o, c, s, i, t, F] of D.r) { let score = 0, first = -1, ok = true, used = [];
      for (const w of words) { let best = 0; for (const [n, v] of forms(w).entries()) { const r = re(v), body = [...F.t.matchAll(r)], p = (F.c.match(r) ? 40 : 0) + (F.s.match(r) ? 22 : 0) + (F.o.match(r) ? 6 : 0) + Math.min(6, body.length) * 2; if (p) { best = p / (1 + n * .6); used.push(v); if (first < 0 && body.length) first = body[0].index; break; } } if (!best) { ok = false; break; } score += best; }
      if (ok) hits.push([score, o, c, s, i, t, first, used]); }
    hits.sort((a, b) => b[0] - a[0]); info.textContent = hits.length ? T.talalat.replace('{n}', hits.length) + (hits.length > 60 ? T.elso : '') : T.nincsTalalat;
    for (const [, o, c, s, i, t, f, used] of hits.slice(0, 60)) { const [cim, ter] = D.cim[o], a = Math.max(0, f - 70), cut = (a ? '… ' : '') + t.slice(a, a + 210) + (t.length > a + 210 ? ' …' : ''); const li = document.createElement('li'), F = fold(cut); let h = '', k = 0; const ms = used.flatMap(w => [...F.matchAll(re(w))].map(m => [m.index, m.index + m[0].length])).sort((x, y) => x[0] - y[0]); for (const [x, y] of ms) if (x >= k) { h += esc(cut.slice(k, x)) + '<mark>' + esc(cut.slice(x, y)) + '</mark>'; k = y; } h += esc(cut.slice(k));
      li.innerHTML = `<a href="${o}.html${i ? '#' + i : ''}">${esc(s || c || cim)}</a><p>${h}</p><small>${esc(ter)}${s ? ' › ' + esc(cim) : ''}</small>`; out.append(li); }
  }
  const s = document.createElement('script'); s.src = 'js/search-data.js?v=' + window.KOTO.v; info.textContent = T.betoltes; s.onload = () => { D = window.KERESO; for (const r of D.r) r.push({ o: fold(D.cim[r[0]][0]), c: fold(r[1]), s: fold(r[2]), t: fold(r[4]) }); info.textContent = ''; run(); }; s.onerror = () => { info.textContent = T.keresoHiba; }; document.head.append(s);
  q.value = new URLSearchParams(location.search).get('q') || ''; let t; q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => D && run(), 120); });
  q.form.addEventListener('submit', e => { e.preventDefault(); history.replaceState(null, '', '?q=' + encodeURIComponent(q.value)); D && run(); });
})();
