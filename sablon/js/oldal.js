// Small things every page needs: folded parts open when a link points into them, the menu closes, the contents list folds on a phone.
(() => {
  const open = () => { let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; } const e = id && !id.includes('=') && document.getElementById(id); if (!e) return; for (let p = e; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true; e.scrollIntoView(); };
  addEventListener('hashchange', open); if (location.hash) open();
  const toc = document.querySelector('.toc'); if (toc && matchMedia('(max-width: 1159px)').matches) toc.open = false;
  document.addEventListener('click', e => { for (const m of document.querySelectorAll('details.menu[open], details.nyelvek[open]')) if (!m.contains(e.target)) m.open = false; });
  // the language somebody chooses is remembered: koto-wiki.org and its short addresses lead there next time
  document.addEventListener('click', e => { const a = e.target.closest('.nyelvek a[hreflang], .menunyelv a[hreflang]'); if (a) try { localStorage.setItem('koto-nyelv', a.hreflang); localStorage.setItem('koto-hangolo-nyelv', a.hreflang); } catch {} });
})();
