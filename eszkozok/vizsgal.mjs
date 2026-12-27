// Looks at the finished site, every language in docs/: links and anchors, the cards of shared links, video ids, words that must not appear, and (except in the English part) left-over English. node eszkozok/vizsgal.mjs
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), DOCS = join(R, 'docs'), yt = JSON.parse(readFileSync(join(R, 'adatok/youtube.json'), 'utf8'));
let osszes = 0; for (const k of readdirSync(DOCS).filter(k => existsSync(join(DOCS, k, 'js/beallitasok.js')))) osszes += vizsgal(k, join(DOCS, k)); osszes += hangolok(); process.exitCode = osszes ? 1 : 0;
// the tuner: the printed address koto-wiki/tuner, the pages of their own and everything they need
function hangolok() {
  let bad = 0; const say = (...a) => { bad++; console.log('tuner:', ...a); }, f = join(DOCS, 'tuner.html'); if (!existsSync(f)) { say('docs/tuner.html is missing, and its address is printed in a book'); return bad; }
  const cel = [...readFileSync(f, 'utf8').matchAll(/<a href="([^"]+)" lang="(\w+)"/g)]; if (cel.length < 2) say('leads nowhere');
  for (const [, u, k] of cel) { const p = join(DOCS, u); if (!existsSync(p)) { say('no such page:', u); continue; } const h = readFileSync(p, 'utf8'); for (const [, a] of h.matchAll(/(?:href|src)="(?!https?:|#)([^"#?]+)/g)) if (!existsSync(join(dirname(p), a))) say(u, 'no such file:', a);
    const j = JSON.parse(h.match(/<script type="application\/json">([\s\S]*?)<\/script>/)?.[1] || '{}'), nevek = (j.t?.nevek || []).map(x => x[0]).join(' '), jo = k === 'en' ? /A B♭ B$/ : /A B H$/; if (!jo.test(nevek)) say(u, 'names of the notes:', nevek); for (const [n, s] of Object.entries(j.h || {})) if (s.length !== 13) say(u, n, 'has', s.length, 'strings'); if (/<html lang="(\w+)"/.exec(h)?.[1] !== k) say(u, 'language'); }
  for (const f of ['js/hang.js', 'js/hang-terkep.js', 'js/hangmagassag.js', 'js/hangolo.js', 'hangolo-sw.js']) { const s = readFileSync(join(DOCS, f), 'utf8').replace(/\/\/.*$/gm, ''), m = s.match(/\w\?\.[\w([]|\)\?\.|\?\?|\|\|=|&&=|\.at\(|\.replaceAll\(|\.replaceChildren\(|\.flat\(\)/); if (m) say(f, 'too new for old phones:', s.slice(Math.max(0, m.index - 30), m.index + 30)); }
  for (const [, u] of cel) { const p = join(DOCS, u), h = readFileSync(p, 'utf8'), l = (h.match(/<meta name="hangolo-fajlok" content="([^"]*)"/)?.[1] || '').split(' '); for (const a of l) if (!a || !existsSync(join(dirname(p), a.split('?')[0]))) say(u, 'the list for offline use names a file that is not there:', a); for (const [, a] of h.matchAll(/<script[^>]* src="([^"]+)"|<link rel="stylesheet" href="([^"]+)"/g)) if (a && !l.includes(a)) say(u, 'missing in the list for offline use:', a); const m = JSON.parse(readFileSync(join(dirname(p), 'hangolo.webmanifest'), 'utf8')); if (!existsSync(join(dirname(p), m.start_url)) || m.icons.some(i => !existsSync(join(dirname(p), i.src)))) say(u, 'the description of the app names a file that is not there'); }
  if (!bad) console.log(`tuner: ${cel.map(x => x[1]).join(', ')}`); return bad;
}
function vizsgal(kod, D) {
const pages = Object.fromEntries(readdirSync(D).filter(f => f.endsWith('.html')).map(f => [f, readFileSync(join(D, f), 'utf8')])), ids = {}; let n = 0, v = 0, bad = 0, ext = new Set(), words = 0, big = [];
const say = (...a) => { bad++; console.log(...a); };
for (const [f, h] of Object.entries(pages)) { const l = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]), d = l.filter((x, i) => l.indexOf(x) !== i); if (d.length) say(f, 'the same id twice:', d.slice(0, 5).join(' ')); ids[f] = new Set(l); }
for (const [f, h] of Object.entries(pages)) {
  for (const [, u] of h.matchAll(/(?:href|src)="([^"]*)"/g)) {
    const a = u.replace(/&amp;/g, '&'); if (/^https?:/.test(a)) { const m = a.match(/youtube\.com\/watch\?v=([\w-]{11})/); if (m) { v++; if (yt[m[1]]?.[2] === undefined || yt[m[1]][2] === 404) say(f, 'video not known:', a); } else ext.add(a); continue; }
    n++; if (a.startsWith('/')) say(f, 'not relative:', a); const [p, x] = a.split('#'), t = (p || f).split('?')[0]; if (t.startsWith('../') && t.endsWith('.html')) { if (!existsSync(join(D, t))) say(f, 'no such page:', a); continue; } if (!existsSync(join(D, t))) { say(f, 'no such file:', a); continue; }
    if (x && !x.includes('=') && !ids[t]?.has(decodeURIComponent(x))) say(f, 'no such place:', a);
  }
  const kartya = k => h.match(new RegExp(`<meta property="og:${k}" content="([^"]*)">`))?.[1] || '', kep = kartya('image').split('?')[0];      // the card of a shared link
  for (const k of ['title', 'description', 'url', 'image']) if (!kartya(k)) say(f, 'card of a shared link: missing', k);
  if (!kartya('url').endsWith(`/${kod}/${f === 'index.html' ? '' : f}`)) say(f, 'card of a shared link: another address', kartya('url')); if (kep && !existsSync(join(D, 'images', kep.split('/').pop()))) say(f, 'card of a shared link: no such picture', kep);
  const text = h.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' '); const c = (h.match(/<main[\s\S]*<\/main>/) || [''])[0].replace(/<[^>]+>/g, ' ').split(/\s+/).length; words += c; big.push([c, f]);
  for (const w of [/dawars/i, /received/i, /\/Users\//, /claude_projects/, /reference\//, /undefined|NaN|\[object/, /\(@\d+\)/, /\{\{/, /\*\*/, /\]\(/]) { const m = text.match(w); if (m) say(f, 'should not be here:', text.slice(Math.max(0, m.index - 40), m.index + 60).replace(/\s+/g, ' ')); }
  if (kod !== 'en') for (const s of text.split(/[.!?:]\s|\n/)) { const e = (s.match(/\b(the|and|with|of|from|are|your|this|that|which|string|strings)\b/g) || []).length; if (e >= 3 && e / s.split(/\s+/).length > .2) say(f, 'English?', s.trim().slice(0, 120)); }
}
for (const l of [...readFileSync(join(D, 'js/videok-adat.js'), 'utf8').matchAll(/"([\w-]{11})",\d+,"/g)]) { v++; if (!yt[l[1]]) say('video list: not known', l[1]); }
big.sort((a, b) => b[0] - a[0]); console.log(`${kod}: ${Object.keys(pages).length} pages, ${words} words, ${n} inner links, ${v} video links, ${ext.size} other addresses. Longest: ${big.slice(0, 8).map(x => x[1] + ' ' + x[0]).join(', ')}`);
console.log(bad ? bad + ' to look at' : 'nothing wrong found');
if (process.argv.includes('--kulso')) console.log([...ext].join('\n'));
return bad;
}
