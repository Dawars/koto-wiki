// Builds the site into docs/: one folder for each language, and the shared styles and scripts beside them.
//   node build.mjs                     the published languages (see languages.mjs)
//   node build.mjs --all               the unfinished ones too
//   node build.mjs --no-subtitles      without any subtitle file of our own
// Every address inside the site is relative, so docs/ works at any place: https://name.github.io/koto-wiki/ too.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { block, inline, plain, slug, fold, esc, yt, nyelv } from './tools/md.mjs';
import { teruletek as TERV } from './plan.mjs';
import { olvas, lista, horgonyok } from './tools/pages.mjs';
import { kanjik } from './tools/japanese.mjs';
import { allapot } from './tools/translation.mjs';
import { nyelvek, CIM } from './languages.mjs';
import { videolista, CSATORNANEV } from './tools/video-list.mjs';
import { kotoRajz } from './tools/drawing.mjs';
import { jelek, jelRajz, attekintes } from './signs.mjs';
import { ritmusPanel, ritmusSzoveg } from './tools/rhythm.mjs';
import { panel, mentes, fej as hangoloFej, manifest, fajllista, szoveg as hangoloSzoveg } from './tools/tuner.mjs';
const { jelenetek } = await import('./tools/animation/scenes.mjs').catch(() => ({ jelenetek: {} }));      // the films of the movements: without them the site is built all the same

const ROOT = dirname(fileURLToPath(import.meta.url)), DOCS = join(ROOT, 'docs');
const REPO = 'https://github.com/Dawars/koto-wiki', noSubs = process.argv.includes('--no-subtitles'), epul = nyelvek.filter(n => n.kint || process.argv.includes('--all'));
const files = d => readdirSync(d, { withFileTypes: true }).filter(e => e.name[0] !== '.').flatMap(e => e.isDirectory() ? files(join(d, e.name)) : [join(d, e.name)]);
// a stamp of everything that goes in: styles and scripts carry it in their address, so that nobody mixes an old file with a new page (Cloudflare keeps them for hours)
const BELYEG = (() => { const h = createHash('sha1'); for (const f of [join(ROOT, 'build.mjs'), join(ROOT, 'plan.mjs'), join(ROOT, 'signs.mjs'), ...['assets', 'data', 'tools', 'languages'].flatMap(d => files(join(ROOT, d)))].sort()) h.update(readFileSync(f)); return h.digest('hex').slice(0, 8); })();
const HANGBELYEG = (() => { const h = createHash('sha1'); for (const f of files(join(ROOT, 'assets/sound')).sort()) h.update(readFileSync(f)); return h.digest('hex').slice(0, 8); })();
const adat = p => JSON.parse(readFileSync(join(ROOT, 'data', p), 'utf8'));
const cimek = adat('links.json'), youtube = adat('youtube.json'), videoAlap = adat('videos.json');
const tiltott = new Set(Object.entries(youtube).filter(([, v]) => v[2] !== 200).map(([k]) => k));

// ---- English: the source of every other language. The English address of a page is its key in plan.mjs and the name of its file, and links between the texts are written with it ----
const ANGOL = (() => { const oldalak = Object.fromEntries(TERV.flatMap(t => t.oldalak).map(({ kulcs: k }) => [k, ['', k]])), kulcs = new Map([...Object.entries(oldalak).map(([k, v]) => [v[1], k]), ...TERV.map(t => [t.kulcs, t.kulcs])]), l = olvas(join(ROOT, 'languages/en')); return { oldalak, kulcs, ...l, horgony: horgonyok(l.lap).m }; })();

// ---- the words of every language that is built ----
const NY = []; for (const n of epul) { const D = join(ROOT, 'languages', n.kod), m = async f => import(join(D, f)); NY.push(szavak({ ...n, D, T: (await m('interface.mjs')).default, cim: { ...(await m('titles.mjs')) }, ...(await m('signs.mjs')), ...(await m('glossary.mjs')), ...olvas(D) })); }
// the title and the summary of a page come from its text file; its address from titles.mjs; in English it is the key of the page
function szavak(N) { const o = N.cim.oldalak || {}; N.cim.oldalak = {}; N.osszefoglalok = {};
  for (const { kulcs: k } of TERV.flatMap(t => t.oldalak)) { const f = N.lap[ANGOL.oldalak[k]?.[1]], v = o[k]; N.cim.oldalak[k] = [f?.cim || (Array.isArray(v) ? v[0] : ''), (Array.isArray(v) ? v[1] : v) || k]; if (f?.reszek.has('summary')) N.osszefoglalok[k] = lista(f.reszek.get('summary')); }
  N.vanFelirat = !noSubs && existsSync(join(N.D, 'subtitles/list.json')) && JSON.parse(readFileSync(join(N.D, 'subtitles/list.json'), 'utf8')).length > 0;      // without subtitles of ours there is no page about them
  return N; }
// The two tools, the tuner and the rhythm page. rovid is the short address that is PRINTED IN A BOOK (koto-wiki/tuner, koto-wiki/rhythm), so it must never change.
const ESZKOZOK = {
  tuner: { rovid: 'tuner', js: ['sound-map', 'sound', 'pitch', 'tuner'], fej: (H, k) => hangoloFej(H, k), test: (H, k, lap) => panel(H, k) + mentes(H, lap), szoveg: hangoloSzoveg, kesz: (h, H, k, lap, ki) => { ki('tuner.webmanifest', manifest(H, k, lap)); return fajllista(h, '../sound/notes.mp3?v=' + HANGBELYEG); } },
  rhythm: { rovid: 'rhythm', js: ['sound-map', 'sound', 'rhythm-ear', 'rhythm'], fej: () => '', test: (H, k) => ritmusPanel(H, k), szoveg: ritmusSzoveg, kesz: h => h },
};
for (const [nev, E] of Object.entries(ESZKOZOK)) { E.nyelvek = []; for (const n of nyelvek) { const f = join(ROOT, 'languages', n.kod, nev + '.mjs'); if ((epul.includes(n) || (n.eszkozok || []).includes(nev)) && existsSync(f)) { const N = NY.find(x => x.kod === n.kod), v = N && N.cim.oldalak[nev]; E.nyelvek.push({ ...n, H: (await import(f)).default, lap: !N ? E.rovid : Array.isArray(v) ? v[1] : nev, sajat: !N }); } } }
const masNyelven = (E, k) => { const l = E.nyelvek.filter(x => x.kod !== k); return l.length ? `<p class="hangolonyelv">${l.map(x => `<a href="../${x.kod}/${x.lap}.html" lang="${x.kod}" hreflang="${x.kod}" data-hangolo-nyelv="${x.kod}">${esc(x.nev)}</a>`).join(' · ')}</p>` : ''; };
const cimOf = (n, k) => { const v = n.cim.oldalak[k] ?? n.cim.teruletek[k]; return Array.isArray(v) && n.cim.oldalak[k] ? v : [Array.isArray(v) ? v[0] : v, n.cim.teruletek[k]?.[2] || k]; };      // [title, address]
// what a chat or a social site shows when somebody shares a link; these readers want full addresses, and a picture that is not SVG (tools/preview.mjs draws it)
const kartyakep = n => { const f = join(n.D, 'images/preview.jpg'); return existsSync(f) ? `${CIM}${n.kod}/images/preview.jpg?v=${createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 8)}` : ''; };      // a stamp of its own: the address changes only with the picture
const elonezet = (n, { cim, leiras, lap = '', fajta = 'website' }) => { const kep = kartyakep(n), m = (k, v) => v ? `<meta property="og:${k}" content="${esc(v)}">\n` : '';
  return m('type', fajta) + m('site_name', n.T.oldal.nev) + m('title', cim) + m('description', leiras) + m('url', `${CIM}${n.kod}/${lap}`) + m('locale', n.hely) + (kep ? m('image', kep) + m('image:type', 'image/jpeg') + m('image:width', '1200') + m('image:height', '630') + m('image:alt', n.T.rajz.leiras) : '') + `<meta name="twitter:card" content="${kep ? 'summary_large_image' : 'summary'}">\n`; };
const lapNev = (n, k) => k === 'index' ? 'index' : k === 'subtitled-lessons' && !n.vanFelirat ? cimOf(n, 'videos')[1] : cimOf(n, k)[1];

rmSync(DOCS, { recursive: true, force: true }); mkdirSync(DOCS, { recursive: true });
cpSync(join(ROOT, 'assets'), DOCS, { recursive: true }); writeFileSync(join(DOCS, '.nojekyll'), '');
writeFileSync(join(DOCS, 'CNAME'), new URL(CIM).hostname);      // needed only if the site is ever published from a branch again; with GitHub Actions the domain stands in the settings
let hiba = 0; for (const n of NY) { if (n !== NY[0]) n.all = await allapot(n.kod); hiba += build(n); }
fooldal(); for (const E of Object.values(ESZKOZOK)) eszkozLapok(E);
process.exitCode = hiba ? 1 : 0;

function build(N) {
const { T, D, osszefoglalok, jelszovegek, rovidek, mozdulatok = {}, szotar, cim: C, resz } = N, OUT = join(DOCS, N.kod); nyelv(T); mkdirSync(OUT, { recursive: true });
const problems = [], warn = m => { if (!problems.includes(m)) problems.push(m); };
// the plan with the titles of this language
const teruletek = TERV.map(t => { const [cim, sl] = cimOf(N, t.kulcs); if (!cim) warn('no title for the area ' + t.kulcs); let g; const o = { ...t, cim, slug: sl, rovid: C.teruletek[t.kulcs]?.[1] || '' };
  o.oldalak = t.oldalak.filter(p => p.kulon !== 'feliratos' || N.vanFelirat).map(p => { const [cim, sl] = cimOf(N, p.kulcs); if (!cim) warn('no title for the page ' + p.kulcs); if (p.csoport) { g = C.csoportok[p.csoport]; if (!g) warn('no name for the group ' + p.csoport); }
    return { ...p, cim: cim || p.kulcs, slug: sl, csoport: g, resz: p.resz.map(r => { const x = typeof r === 'string' ? { f: r } : { ...r }; if (x.f?.[0] === '@' || x.sor) return x.sor ? x : { sajat: x.f.slice(1) }; return x; }) }; }); return o; });

for (const k of N.ketszer) warn('section in two files: ' + k);
const sajat = n => { const s = resz.get('@' + n); if (s === undefined) warn('no text: @' + n); return s || ''; };      // a text of our own, not from the research notes
const feliratok = noSubs ? {} : Object.fromEntries((existsSync(join(D, 'subtitles/list.json')) ? JSON.parse(readFileSync(join(D, 'subtitles/list.json'), 'utf8')) : []).map(v => [v.id, v]));
// films of other teachers that open in the floating player: subtitles of ours too, but no card and no place in the list of the 34 lessons (made by tools/popup_subtitles.py)
const felirattal = new Set([...Object.keys(feliratok), ...(noSubs || !existsSync(join(D, 'subtitles/popup.json')) ? [] : JSON.parse(readFileSync(join(D, 'subtitles/popup.json'), 'utf8')))]);

// ---- where each section stands ----
const oldalak = [], hely = new Map(), used = new Set();
for (const t of teruletek) {
  const hub = { kulcs: t.kulcs, slug: t.slug, cim: t.cim, t, hub: true, kulon: t.kulon, resz: [] }; oldalak.push(hub);
  t.oldalak.forEach((o, i) => oldalak.push(Object.assign(o, { t, elozo: t.oldalak[i - 1], kovetkezo: t.oldalak[i + 1] })));
}
// a bare YouTube id in the text becomes the channel's name with a link
const csatornanev = id => { const c = youtube[id][0]; return (CSATORNANEV[c] || c || T.js.video).replace(/[\[\]|]/g, ''); };
for (const [k, s] of resz) if (/(?<![\w-])[\w-]{11}(?![\w-])/.test(s)) resz.set(k, s.replace(/\[([\w-]{11})(?=[ \]])/g, (m, i) => youtube[i] ? '[' + csatornanev(i) : m).replace(/(?<![\w=/@.-])([\w-]{11})(?![\w-])/g, (m, i) => youtube[i] ? `[${csatornanev(i)}](https://www.youtube.com/watch?v=${i})` : m));
// the numbers of our video list (K1, FA64) become links that open the film; inside links, code and headings they stay as they are
const videoSzam = new Map(); for (const f of existsSync(join(D, 'videos')) ? readdirSync(join(D, 'videos')).filter(f => /^videos_\w+\.tsv$/.test(f)) : []) for (const l of readFileSync(join(D, 'videos', f), 'utf8').split('\n')) { const m = l.match(/^([A-Z]+\d+)\t\[(?:[^\[\]]|\[[^\]]*\])*\]\((@\d+)\)/); if (m) videoSzam.set(m[1], m[2]); }
const szamok = s => s.split(/(^#.*$|`[^`]*`|!?\[(?:[^\[\]]|\[[^\]]*\])*\]\((?:[^()\s]|\([^)]*\))*\))/m).map((x, i) => i % 2 ? x : x.replace(/(?<![\w@#./♯♭*-])(K|TM|KM|MK|AS|RE|YZ|KT|SG|OU|SH|SO|NT|IS|AH|FA|UY|S)(\d{1,3})(?![\w\]*♯♭])/g, (m) => videoSzam.has(m) ? `[${m}](${videoSzam.get(m)})` : m)).join('');
for (const [k, s] of resz) if (/[A-Z]\d/.test(s)) resz.set(k, szamok(s));
const horgonyNev = (cim, f) => { const s = slug(cim); return s === 'resz' ? f.replace(/[^a-z0-9]+/gi, '-') : s; };      // a heading without Latin letters gets the name of its section
const headOf = s => { const m = s.match(/^\s*(#{1,4}) (.*)$/m); return m ? { n: m[1].length, t: m[2] } : { n: 2, t: '' }; };
for (const o of oldalak) {
  const ids = new Set(['tartalom', 'osszefoglalo', 'correct']); o.uid = b => { let i = b, n = 2; while (ids.has(i)) i = `${b}-${n++}`; ids.add(i); return i; };
  o.reszek = o.resz;
  for (const r of o.reszek) if (r.f) {
    if (used.has(r.f)) warn('section used twice: ' + r.f); used.add(r.f);
    const s = resz.get(r.f); if (s === undefined) { const e = ANGOL.resz.get(r.f); if (N === NY[0] || !e) { warn('no text: ' + r.f); r.s = ''; continue; } const h = headOf(e); Object.assign(r, { s: '', angol: true, szint: h.n, fej: h.t, zart: false }); r.id = o.uid(horgonyNev(h.t, r.f)); hely.set(r.f, { o, id: r.id }); continue; }      // not translated yet: the English heading and a link to it
    const h = headOf(s); r.szint = h.n; r.s = s.replace(/^\s*#{1,4} .*\n/, ''); r.fej = h.t; r.bevezeto = /#00$/.test(r.f) && !r.zart;
    r.id = r.bevezeto ? null : o.uid(horgonyNev(r.fej, r.f)); hely.set(r.f, { o, id: r.id });
  }
}
for (const k of resz.keys()) if (!used.has(k) && !/^(@|video_index#)/.test(k)) warn('section stands nowhere in plan.mjs: ' + k);

// ---- links between pages: file.md#english-heading -> the page in this language ----
const CSATORNA = { K: 'Okimasa Kazushi', TM: 'T. Miwa', KM: 'Kotomen', S: 'Koto-studio 仁', MK: 'Kobayashi Mayuko' };
const secCh = n => n <= 15 ? 'K' : n <= 24 ? 'TM' : n <= 38 ? 'KM' : n <= 42 ? 'S' : n <= 47 ? 'MK' : '';
const lap = k => lapNev(N, k) + '.html';      // the address of a page in this language
/** 'thumb.md', 'thumb.md#what-the-teachers-say', '#…' on the same page (itt: its English address), 'videos.md#group-17', 'videos.md#channel-FA' and 'videos.md#archive' for the filtered list */
function pageLink(u, itt) {
  let [f, a] = u.split('#'); f = f.replace(/\.md$/, '') || itt; const k = ANGOL.kulcs.get(f); if (!k) return null;
  if (!a) return lap(k); a = decodeURIComponent(a); if (a === 'jelek' || a === 'correct') return lap(k) + '#' + a;
  if (k === 'videos') { const n = a.match(/^group-(\d+)$/)?.[1], c = a === 'archive' ? T.video.archivum : a.startsWith('channel-') ? videoAlap.find(r => r.sec.startsWith(a.slice(8) + '#'))?.cs || (warn('no such channel: ' + u), '') : CSATORNA[secCh(+n)]; return `${lap(k)}#csatorna=${encodeURIComponent(c)}${n ? '&csoport=' + n : ''}`; }
  const id = ANGOL.horgony.get(f + '#' + a), h = hely.get(id); if (!h) { warn(`no such heading: ${u} (from ${itt})`); return lap(k); }
  return h.o.slug + '.html' + (h.id ? '#' + h.id : '');
}

// ---- glossary links: each term once on a page ----
const termek = szotar.map(s => ({ key: fold(s.olv || s.szo).replace(/[^a-z0-9 -]/g, ''), id: 'sz-' + slug(s.olv || s.szo), title: `${s.jp ? s.jp + ': ' : ''}${s.szo}` })).filter(t => t.key.length > 2).sort((a, b) => b.key.length - a.key.length);
const termFinder = o => { const seen = new Set(); if (o.kulcs === 'glossary') return null; return b => { const k = fold(b).replace(/[^a-z0-9 -]/g, ''); const t = termek.find(t => k === t.key || (k.startsWith(t.key) && T.szoveg.ragok.test(k.slice(t.key.length)))); if (!t || seen.has(t.key)) return null; seen.add(t.key); return { href: lap('glossary') + '#' + t.id, title: t.title }; }; };

// ---- shell ----
// The icons of the top bar, drawn as lines in the colour of the text. jelek: a column of koto tab with 八 and 七; hangolo: the needle and the bridge of the tuner's own icon
const ikon = d => `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const IKON = {
  jelek: ikon('<rect x="4.500" y="1.500" width="15" height="21" rx="1.800"/><path d="M4.500 12h15M10.200 4.200Q9.800 7.400 7.400 9.200M13.200 4Q13.800 7.200 16.700 9.200M7.300 17.200L16.700 15.600M11 13.900V18.700Q11 20 12.300 20H16.500"/>'),
  hangolo: ikon('<path d="M2.500 17.500h19M12 3v2.600M6.400 5.200l1.300 2.200M17.600 5.200l-1.300 2.200M2.700 9.700l2.200 1.300M21.300 9.700l-2.200 1.300M12 16.500L14.300 8.700M12 17.500l-2.700 4.300h5.400z"/>'),
  kereses: ikon('<circle cx="10.500" cy="10.500" r="7"/><path d="M15.600 15.600L21.500 21.500"/>'),
  menu: ikon('<path d="M3.500 6h17M3.500 12h17M3.500 18h17"/>'),
  nyelv: ikon('<circle cx="12" cy="12" r="9.300"/><path d="M2.700 12h18.600M12 2.700c-3.300 2.700-4.500 5.800-4.500 9.300s1.200 6.600 4.500 9.300c3.300-2.700 4.500-5.800 4.500-9.300S15.300 5.400 12 2.700z"/>'),
};
const ja = html => N.kod === 'ja' ? html : html.split(/(<svg[\s\S]*?<\/svg>|<title>[^<]*<\/title>|<pre>[^<]*<\/pre>|<option[^>]*>[^<]*<\/option>|<[^>]*>)/).map((x, i) => i % 2 ? x : x.replace(/[\u3040-\u30ff\u3400-\u9fff々〆〇][\u3040-\u30ff\u3400-\u9fff々〆〇ー・、「」『』（）]*/g, m => `<span lang="ja">${m}</span>`).replace(/(?<![\w-])(\d{1,2})-(?=\d{1,2}(?![\w]))/g, '$1–')).join('');      // strings 8–7–6 with the same dash everywhere
const szoveg = new Map();      // slug -> parts for the search
const tobb = NY.length > 1, G = '../', V = '?v=' + BELYEG;
function shell(o, body, { osztaly = '', leiras = '', js = [] } = {}) {
  const nav = teruletek.map(t => `<a href="${t.slug}.html"${o.t === t ? ' aria-current="true"' : ''}>${esc(t.cim)}</a>`).join('');
  const cim = o.kulcs === 'index' ? T.oldal.cim : `${plain(o.cim)} – ${T.oldal.nev}`;
  const mas = NY.map(n => ({ n, u: `${G}${n.kod}/${lapNev(n, o.kulcs)}.html` }));      // the same page in the other languages
  const valaszto = !tobb ? '' : `<details class="nyelvek"><summary aria-label="${esc(T.oldal.nyelv)}: ${esc(N.nev)}">${IKON.nyelv}<span>${esc(N.nev)}</span></summary><nav aria-label="${esc(T.oldal.nyelv)}">${mas.map(({ n, u }) => `<a href="${u}" lang="${n.kod}" hreflang="${n.kod}"${n === N ? ' aria-current="true"' : ''}>${esc(n.nev)}</a>`).join('')}</nav></details>`;
  const rovid = leiras || o.t?.rovid || '';
  return `<!DOCTYPE html>
<html lang="${N.kod}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cim)}</title>
<meta name="description" content="${esc(rovid)}">
<meta name="robots" content="noindex">
${elonezet(N, o.kulcs === 'index' ? { cim, leiras: rovid } : { cim: plain(o.cim), leiras: rovid, lap: o.slug + '.html', fajta: o.hub ? 'website' : 'article' })}${!tobb ? '' : mas.map(({ n }) => `<link rel="alternate" hreflang="${n.kod}" href="${CIM}${n.kod}/${lapNev(n, o.kulcs)}.html">\n`).join('') + `<link rel="alternate" hreflang="x-default" href="${CIM}${o.kulcs === 'index' ? '' : `${NY[0].kod}/${lapNev(NY[0], o.kulcs)}.html`}">\n`}<link rel="icon" href="${G}img/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${G}css/style.css${V}">
${ESZKOZOK[o.kulon] ? ESZKOZOK[o.kulon].fej(ESZKOZOK[o.kulon].nyelvek.find(x => x.kod === N.kod).H, N.kod) : ''}<script src="js/settings.js${V}"></script>
<script src="${G}js/page.js${V}" defer></script>
<script src="${G}js/player.js${V}" defer></script>
${js.map(j => `<script src="${j.endsWith('-data.js') ? 'js/' : G + 'js/'}${j}${V}" defer></script>\n`).join('')}</head>
<body${osztaly ? ` class="${osztaly}"` : ''}>
<a class="ugras" href="#tartalom">${esc(T.fej.ugras)}</a>
<header class="fej"><div class="fejbe">
<a class="cim" href="index.html"><span lang="ja" aria-hidden="true">箏</span> ${esc(T.oldal.nev)}</a>
<nav class="fomenu" aria-label="${esc(T.fej.temak)}">${nav}</nav>
<div class="gyors">${[['koto-tab', 'jelek', T.fej.kottajelek], ['tuner', 'hangolo', T.fej.hangolo], ['search', 'kereses', T.fej.kereses]].map(([k, i, t]) => `<a class="gy-${i}" href="${lap(k)}"${o.kulcs === k ? ' aria-current="page"' : ''}>${IKON[i]}<span>${esc(t)}</span></a>`).join('')}</div>${valaszto}
<details class="menu"><summary>${IKON.menu}<span>${esc(T.fej.menu)}</span></summary><nav aria-label="${esc(T.fej.temakTelefon)}">${nav}${!tobb ? '' : `<p class="menunyelv">${IKON.nyelv}<span>${esc(T.oldal.nyelv)}</span>${mas.map(({ n, u }) => `<a href="${u}" lang="${n.kod}" hreflang="${n.kod}"${n === N ? ' aria-current="true"' : ''}>${esc(n.nev)}</a>`).join('')}</p>`}</nav></details>
</div></header>
${body}
<footer class="lab"><p>${T.lab.figyelem}</p>
<p><a href="${lap('sources')}">${esc(T.lab.forrasok)}</a> · <a href="${lap('left-out')}">${esc(T.lab.kimaradt)}</a> · <a href="${lap('glossary')}">${esc(T.lab.szotar)}</a> · ${esc(T.lab.allapot)}</p></footer>
</body>
</html>
`;
}
const write = (p, s) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), s); };

// ---- video card ----
const perc = s => s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '';
function kartya(id) {
  const v = feliratok[id], y = youtube[id]; if (!v && !y) { warn('no data for video ' + id); return ''; }
  if (tiltott.has(id)) return '';
  const cim = v?.cim || T.video.lecke, ki = v?.ki || CSATORNANEV[y[0]] || y[0];
  return `<figure class="video" data-video="${id}"><a class="yt indit" href="https://www.youtube.com/watch?v=${id}" data-v="${id}" rel="noopener"><span class="gomb" aria-hidden="true"></span><span class="mi"><b>${inline(cim, { ...alap, rel: x => x })}</b><small>${esc(ki)}${y?.[1] ? ', ' + perc(y[1]) : ''}${v ? ` · <span class="van-felirat">${esc(T.video.sajatFelirat)}</span>` : ''}</small></span></a>
<figcaption>${esc(T.video.csakKattintasra)} <a class="ki kulso" href="https://www.youtube.com/watch?v=${id}" rel="noopener">${esc(T.video.megnyitom)}</a></figcaption></figure>`;
}
const alap = { url: n => cimek[n], page: () => null, rel: x => x, term: null, warn, blocked: tiltott, id: slug, jelek: lap('sources') + '#jelek' };

// ---- rows of the lesson tables, for the technique pages ----
const leckesorok = [], leckesor = {}; for (const n of ['14', '15', '16']) (resz.get('techniques#' + n) || '').split('\n').filter(l => l.startsWith('|')).slice(2).forEach((l, i) => { const c = l.split('|'); leckesorok.push(leckesor[`${n}/${i}`] = [c[1].trim(), c.slice(2, -1).join('|').trim()]); });

// ---- pages ----
function renderResz(o, ctx) {
  const toc = [], html = [], text = []; let fajl = null, sorok = [], first = true;
  for (const r of o.reszek) {
    if (r.sajat) {
      const md = sajat(r.sajat), from = r.sajat;
      const h = md.replace(/\{\{koto-drawing\}\}/g, () => '\n\n@@RAJZ@@\n\n').split(/^(?=## )/m).map(p => { const m = p.match(/^## (.*?)(?: \{#([\w-]+)\})?\n/); if (!m) { text.push({ s: '', id: '', t: plain(p) }); return `<div class="bevezeto">${block(p, { ...ctx, from }, 2)}</div>`; } const i = o.uid(m[2] || slug(m[1])); toc.push([i, m[1]]); text.push({ s: plain(m[1]), id: i, t: plain(p.slice(m[0].length)) }); return `<section id="${i}"><h2>${inline(m[1], { ...ctx, term: null })}</h2>${block(p.slice(m[0].length), { ...ctx, from }, 2)}</section>`; }).join('\n').replace('<p>@@RAJZ@@</p>', kotoRajz(T, { feliratok: true }));
      html.push(h); fajl = null; continue;
    }
    if (r.sor) { const s = leckesor[r.sor]; if (!s) { warn(`no lesson row "${r.sor}" (${o.slug})`); continue; } sorok.push(s); continue; }
    if (!r.s.trim() && !r.fej) continue;
    if (r.angol) { toc.push([r.id, r.fej]); fajl = null; html.push(`<section id="${r.id}" class="csakangol"><h2 lang="en">${inline(r.fej, { ...ctx, term: null })}</h2><p>${esc(T.lap.csakAngolul)} <a href="../en/${ANGOL.oldalak[o.kulcs][1]}.html" hreflang="en">${esc(T.lap.angolLap)}</a></p></section>`); continue; }
    const f = r.f.split('#')[0], c = { ...ctx, from: f };
    if (r.bevezeto) { if (r.s.trim()) { html.push(`<div class="bevezeto">${block(r.s, c, 2)}</div>`); text.push({ s: '', id: '', t: plain(r.s) }); } fajl = f; continue; }
    text.push({ s: plain(r.fej), id: r.id, t: plain(r.s) });
    if (r.zart) { toc.push([r.id, r.fej, true]); html.push(`<details class="reszlet" id="${r.id}"><summary>${inline(r.fej, { ...ctx, term: null })}</summary><div>${block(r.s, c, 3)}</div></details>`); continue; }
    if (first && (osszefoglalok[o.kulcs] || []).length > 1) r.s = r.s.replace(new RegExp(T.szoveg.roviden.source + '.*\\n'), '');      // the summary box above has just said it
    first = false;
    const al = r.szint >= 3 && fajl === f && toc.length; fajl = f;
    if (!al) toc.push([r.id, r.fej]);
    const n = al ? 3 : 2, body = block(r.s, c, n + 1 - (r.szint >= 3 ? 1 : 0));
    html.push(`<section id="${r.id}"${al ? ' class="al"' : ''}><h${n}>${inline(r.fej, { ...ctx, term: null })}</h${n}>${body}</section>`);
  }
  if (sorok.length) { const i = o.uid('leckevideok'); toc.push([i, T.lap.leckevideok]); html.push(`<section id="${i}" class="leckek"><h2>${esc(T.lap.leckevideok)}</h2>${sorok.map(([a, b]) => `${sorok.length > 1 ? `<h3>${inline(a, ctx)}</h3>` : ''}<ul class="chipek">${b.split(/;\s*/).map(x => `<li>${inline(x, ctx)}</li>`).join('')}</ul>`).join('')}</section>`); }
  return { toc, html: html.join('\n'), text };
}
const kapcsolodo = o => { const k = (o.kapcs || []).map(s => { const p = oldalak.find(x => x.kulcs === s); if (!p && s !== 'subtitled-lessons') warn(`related page missing: ${s} (${o.slug})`); return p; }).filter(Boolean); return k.length ? `<nav class="kapcs" aria-labelledby="kapcs-cim"><h2 id="kapcs-cim">${esc(T.lap.kapcsolodo)}</h2><ul>${k.map(p => `<li><a href="${p.slug}.html">${esc(plain(p.cim))}</a></li>`).join('')}</ul></nav>` : ''; };
const lapozo = o => o.hub ? '' : `<nav class="lapozo" aria-label="${esc(T.lap.lapozas)}">${o.elozo ? `<a rel="prev" href="${o.elozo.slug}.html"><small>${esc(T.lap.elozo)}</small>${esc(plain(o.elozo.cim))}</a>` : '<span></span>'}${o.kovetkezo ? `<a rel="next" href="${o.kovetkezo.slug}.html"><small>${esc(T.lap.kovetkezo)}</small>${esc(plain(o.kovetkezo.cim))}</a>` : ''}</nav>`;
// The way to correct a page: a link that opens its text on GitHub. GitHub makes a copy for the visitor and sends the change as a pull request (CONTRIBUTING.md).
const forras = (n, o) => { const a = ANGOL.oldalak[o.kulcs]?.[1], f = { glossary: 'glossary.mjs', search: 'search.html', tuner: 'tuner.mjs', rhythm: 'rhythm.mjs' }[o.kulon]; return `${REPO}/${o.kulcs === 'videos' ? 'tree' : 'edit'}/main/languages/${n.kod}/${o.kulcs === 'index' ? 'home.html' : o.kulcs === 'videos' ? 'videos' : f || (a && n.lap[a] ? `pages/${a}.md` : 'titles.mjs')}`; };
const javitas = o => { const J = T.javit, elso = N === NY[0], cimA = ANGOL.oldalak[o.kulcs]?.[1], ujabb = !elso && cimA && N.all.regi.some(k => N.all.E.get(k).fajl === `pages/${cimA}.md`), g = (n, sz, cls) => `<a class="${cls}" href="${forras(n, o)}" rel="noopener">${esc(sz)}</a>`;      // in a translation two ways: the wording here, a wrong fact in the English original
  return `<aside class="javit" id="correct"><h2>${esc(J.cim)}</h2><p>${esc(J.leiras)}</p>${ujabb ? `<p class="ujabb">${esc(T.lap.ujabbAngol)} <a href="../en/${cimA}.html" hreflang="en">${esc(T.lap.angolLap)}</a></p>` : ''}<p class="jgombok">${g(N, J.gomb, 'fogomb')}${elso ? '' : g(NY[0], J.eredeti, 'masgomb')}<a href="${esc(J.hogyanLink)}" rel="noopener">${esc(J.hogyan)}</a></p></aside>`; };
const oldalsav = o => { let g = null; return `<nav class="sav" aria-label="${esc(o.t.cim)}"><a class="savcim" href="${o.t.slug}.html">${esc(o.t.cim)}</a><ul>${o.t.oldalak.map(p => { const c = p.csoport && p.csoport !== g ? (g = p.csoport, `<li class="csoport">${esc(p.csoport)}</li>`) : ''; return `${c}<li><a href="${p.slug}.html"${p === o ? ' aria-current="page"' : ''}>${esc(plain(p.cim))}</a></li>`; }).join('')}</ul></nav>`; };
// how the technique is written in koto tab, at the top of its page
for (const k of new Set([...Object.keys(jelek), ...Object.keys(jelszovegek)])) if (!jelek[k] || !jelszovegek[k] || jelek[k].length !== (jelszovegek[k].k || []).length || !oldalak.some(o => o.kulcs === k)) warn('signs and their words do not fit: ' + k);
const pillanat = u => { const s = +(u.match(/[?&]t=(\d+)/)?.[1] || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const jeldoboz = (o, ctx) => { const J = jelek[o.kulcs], S = jelszovegek[o.kulcs]; if (o.hub || !J || !S) return ''; const mind = `<a href="${lap('signs-in-koto-tab')}">${esc(T.lap.tobbJel)}</a>`;
  return `<section class="jelek" id="kottajel"><h2>${esc(T.lap.kottajel)}</h2>${J.length ? `<ul>${J.map((x, i) => `<li>${jelRajz(x)}<div>${inline(S.k[i] || '', ctx)}<div class="kik">${x.from.map(([ki, n]) => inline(`[${ki} ${pillanat(cimek[n])}](@${n})`, ctx)).join(' ')}</div></div></li>`).join('')}</ul>` : ''}${S.m ? `<p>${inline(S.m, ctx)}</p>` : ''}<p class="halk">${J.some(x => /"h[jvp][ "]/.test(jelRajz(x))) ? esc(T.lap.jelPiros) + ' ' : ''}${J.length ? esc(T.lap.jelKocka) + ' ' : ''}${mind}</p></section>`; };
// the films of the movements: 3D hands and a simulated koto, made by tools/animacio. A film has a stamp of its own, so that it is fetched again only when it changed.
for (const k of new Set([...Object.keys(jelenetek).map(x => x.replace(/-\d+$/, '')), ...Object.keys(mozdulatok)])) if (Object.keys(jelenetek).filter(x => x.replace(/-\d+$/, '') === k).length !== (mozdulatok[k] || []).length || !oldalak.some(o => o.kulcs === k)) warn('films and their words do not fit: ' + k);
const filmcim = f => `../anim/${f}?v=${createHash('sha1').update(readFileSync(join(ROOT, 'assets/anim', f))).digest('hex').slice(0, 8)}`;
const mozdulat = (o, ctx) => { const M = (o.hub ? [] : mozdulatok[o.kulcs] || []).map((m, i) => ({ nev: m[0], szo: inline(m[1], ctx), f: `${o.kulcs}-${i}` })).filter(m => { const van = ['.webm', '.mp4', '.webp', '-slow.mp3'].every(e => existsSync(join(ROOT, 'assets/anim', m.f + e))); if (!van) warn('no film: ' + m.f); return van; }); if (!M.length) return '';
  return `<section class="mozdulat" id="mozdulat"><h2>${esc(T.lap.mozdulat)}</h2>${M.length > 1 ? `<ul class="filmek">${M.map((m, i) => `<li><a href="${filmcim(m.f + '.webm')}" data-mp4="${filmcim(m.f + '.mp4')}" data-kep="${filmcim(m.f + '.webp')}" data-lassu="${filmcim(m.f + '-slow.mp3')}"${i ? '' : ' aria-current'}>${inline(m.nev, alap)}</a><span hidden>${m.szo}</span></li>`).join('')}</ul>` : ''}<figure><video controls playsinline preload="none" width="1920" height="384" poster="${filmcim(M[0].f + '.webp')}" data-mp4="${filmcim(M[0].f + '.mp4')}" data-lassu="${filmcim(M[0].f + '-slow.mp3')}" src="${filmcim(M[0].f + '.webm')}"></video><span class="nemult" hidden>${esc(T.js.hangert)}</span><figcaption>${M[0].szo}</figcaption></figure><div class="filmgombok"></div><p class="halk"><span class="egerrel">${esc(T.lap.egerrel)}</span><span class="ujjal">${esc(T.lap.ujjal)}</span> ${esc(T.lap.mozdulatrol)}</p></section>`; };
// every sign of both hands in one place: the start of the page on reading koto tab, where the button in the top bar leads
for (const k in jelek) for (let i = 0; i < Math.max(jelek[k].length, (rovidek[k] || []).length); i++) if (k !== 'left-hand' && (!rovidek[k]?.[i] || !jelek[k][i] || !Object.values(attekintes).flat().some(([a, b]) => a === k && b === i))) warn(`the overview of the signs: ${k} ${i}`);
const attekint = () => `<section class="attek" id="mindket-kez"><h2>${esc(T.attekintes.cim)}</h2><p>${esc(T.attekintes.leiras)} <a href="#osszefoglalo">${esc(T.attekintes.ugras)}</a></p>${Object.entries(attekintes).map(([g, l]) => `<h3>${esc(T.attekintes[g])}</h3><ul>${l.map(([k, i]) => `<li><a href="${lap(k)}">${jelRajz(jelek[k][i])}<b>${inline(rovidek[k][i][0], alap)}</b><small>${inline(rovidek[k][i][1], alap)}</small></a></li>`).join('')}</ul>`).join('')}</section>`;
const osszeg = (o, ctx) => { const s = osszefoglalok[o.kulcs]; if (!s) { if (!o.hub && !o.kulon) warn('no summary: ' + o.slug); return ''; } if (s.length === 1) return `<p class="rovid">${inline(s[0], ctx)}</p>`; return `<div class="ossz" id="osszefoglalo"><h2>${esc(T.lap.lenyeg)}</h2><ul>${s.map(x => `<li>${inline(x, ctx)}</li>`).join('')}</ul></div>`; };
const tartalomjegyzek = toc => toc.length < 2 ? '' : `<details class="toc" open><summary>${esc(T.lap.tartalom)}</summary><ol>${toc.map(([i, t]) => `<li><a href="#${i}">${inline(t, { ...alap })}</a></li>`).join('')}</ol></details>`;

if (existsSync(join(D, 'images'))) cpSync(join(D, 'images'), join(OUT, 'images'), { recursive: true });
write('js/settings.js', `// "feliratok: false" hides every subtitle of ours and its buttons in this language.\nwindow.KOTO = ${JSON.stringify({ feliratok: !noSubs, nyelv: N.kod, nyelvnev: N.nev, v: BELYEG, hangv: HANGBELYEG, feliratosak: [...felirattal], tiltott: [...tiltott], t: T.js }, null, 1)};\n`);
for (const id of felirattal) { const p = `subtitles/${id}.${N.kod}.vtt`; if (!existsSync(join(D, p))) warn('subtitle file missing: ' + p); else write(p, readFileSync(join(D, p), 'utf8')); }

// which caption track YouTube has for a film: 'ja' made by hand, 'ja*' automatic; films without captions are not listed
write('js/youtube-subtitles.js', `window.YTFELIRAT = ${JSON.stringify(Object.fromEntries(Object.entries(youtube).filter(([i, v]) => v[3] && v[3] !== '?' && !felirattal.has(i)).map(([i, v]) => [i, v[3]])))};\n`);
const videok = videolista({ T, alap: videoAlap, F: join(D, 'videos'), cimek, youtube, feliratok, CSATORNA, secCh, leckesorok, warn, lap, page: u => pageLink(u, 'videos') });
write('js/videos-data.js', `window.VIDEOK = ${JSON.stringify({ kategoriak: T.fajtak, sorok: videok })};\n`);
let db = 0;
for (const o of oldalak) {
  const ctx = { ...alap, page: u => pageLink(u, ANGOL.oldalak[o.kulcs]?.[1]), term: termFinder(o), id: b => o.uid(slug(b)) };
  const { toc, html, text } = renderResz(o, ctx); szoveg.set(o.slug, text);
  let body = html, js = [], extra = '';
  if (o.hub) {
    let g = null; const lista = o.t.oldalak.map(p => { const c = p.csoport && p.csoport !== g ? (g = p.csoport, `</ul><h2>${esc(p.csoport)}</h2><ul class="lapok">`) : ''; const s = (osszefoglalok[p.kulcs] || [])[0]; return `${c}<li><a href="${p.slug}.html"><b>${esc(plain(p.cim))}</b>${p.jp ? ` <i>${esc(p.jp)}</i>` : ''}${p.szotag ? ` <span class="szotag">${T.lap.idezet[0]}${esc(p.szotag)}${T.lap.idezet[1]}</span>` : ''}</a>${s ? `<p>${inline(s, { ...alap, page: u => pageLink(u, null) })}</p>` : p.kulonrovid ? `<p>${esc(p.kulonrovid)}</p>` : ''}</li>`; }).join('');
    extra = `<ul class="lapok">${lista}</ul>`.replace('<ul class="lapok"></ul>', '');
  }
  if (o.kulon === 'videos') { js = ['videos-data.js', 'videos.js']; extra = sablon('videos.html', { count: String(videok.length) }) + extra; }
  if (o.kulon === 'search') { js = ['search.js']; body = sablon('search.html'); }
  if (o.kulon === 'glossary') { js = ['glossary.js']; body = sajat('szotar-bevezeto').trim().split(/\n\n+/).map(p => `<p>${inline(p.trim(), ctx)}</p>`).join('') + szotarHtml(ctx); }
  if (o.kulon === 'feliratos') body = feliratosHtml(ctx);
  if (o.kulon === 'channels') body += csatornaHtml(ctx);
  const eszk = ESZKOZOK[o.kulon], eszkH = eszk && eszk.nyelvek.find(x => x.kod === N.kod)?.H; if (eszk && !eszkH) warn('no words for the tool ' + o.kulon);
  if (eszkH) { js = eszk.js.map(j => j + '.js'); body = eszk.test(eszkH, N.kod, o.slug) + `<div class="hangoloszoveg">${eszk.szoveg(eszkH, { ...ctx, page: u => u }, lap)}</div>` + masNyelven(eszk, N.kod); text.push({ s: '', id: '', t: plain(eszkH.szoveg) }); }
  if (!o.kulon && /class="szol"|koto-rajz/.test(body)) js.push('sound-map.js', 'sound.js');
  if (mozdulatok[o.kulcs] && !o.hub) js = [...js, 'movement.js'];
  const fejlec = `<p class="morzsa"><span><a href="index.html">${esc(T.fej.kezdolap)}</a>${o.hub ? '' : ` › <a href="${o.t.slug}.html">${esc(o.t.cim)}</a>`}</span><a class="javitok" href="#correct">${esc(T.javit.fel)}</a></p><h1>${esc(plain(o.cim))}${o.jp ? ` <span class="jp">${esc(o.jp)}</span>` : ''}</h1>${o.szotag ? `<p class="enekelt">${esc(T.lap.enekelve)} <b>${esc(o.szotag)}</b></p>` : ''}${o.hub ? `<p class="rovid">${esc(o.t.rovid)}</p>` : ''}`;
  const main = `<div class="keret">${oldalsav(o)}<main id="tartalom" class="${o.hub ? 'hub' : 'lap'}">${fejlec}${o.kulcs === 'koto-tab' ? attekint() : ''}${jeldoboz(o, ctx)}${mozdulat(o, ctx)}${osszeg(o, ctx)}${o.eszkoz ? `<p class="hangolohoz"><a class="fogomb" href="${lap(o.eszkoz)}">${esc(T.lap.eszkoznyito[o.eszkoz][0])}</a> <span class="halk">${esc(T.lap.eszkoznyito[o.eszkoz][1])}</span></p>` : ''}${o.video ? kartya(o.video) : ''}${tartalomjegyzek(toc)}${body}${extra}${javitas(o)}${kapcsolodo(o)}${lapozo(o)}</main></div>`;
  let lapja = ja(shell(o, N.kanji && o.kulcs !== 'videos' ? kanjik(main, ANGOL.oldalak[o.kulcs]?.[1]) : main, { js, leiras: plain((osszefoglalok[o.kulcs] || [])[0] || '') })); if (eszkH) lapja = eszk.kesz(lapja, eszkH, N.kod, o.slug, write);
  write(o.slug + '.html', lapja); db++;
}
// ---- start page ----
{ const o = { kulcs: 'index', slug: 'index', cim: T.oldal.nev }; const h = sablon('home.html', { 'koto-drawing': kotoRajz(T, { jatszhato: true }), 'video-cards': ['1bZ8uiHknHI', 'WfY49XZMpoQ', '1PNl_ePC3bY'].filter(i => feliratok[i]).map(kartya).join(''), count: String(Math.floor(videok.length / 100) * 100) });
  write('index.html', ja(shell(o, (N.kanji ? kanjik(h, 'index') : h).replace('</main>', () => javitas(o) + '\n</main>'), { osztaly: 'kezdo', js: ['sound-map.js', 'sound.js'], leiras: T.oldal.leiras }))); }

// the words in *.html: {{key}} is the address of a page, {{subtitles}}…{{/subtitles}} stands only in a language that has subtitles of ours
function sablon(f, m = {}) { return readFileSync(join(D, f), 'utf8').replace(/\{\{subtitles\}\}([\s\S]*?)\{\{\/subtitles\}\}/g, (_, x) => Object.keys(feliratok).length ? x : '').replace(/\{\{([\w-]+)\}\}/g, (x, k) => k in m ? m[k] : ANGOL.oldalak[k] || TERV.some(t => t.kulcs === k) ? lap(k) : (warn(`${f}: ${x}`), '')); }

function szotarHtml(ctx) {
  const s = [...szotar].sort((a, b) => fold(a.olv || a.szo).localeCompare(fold(b.olv || b.szo)));
  return `<p class="szuro"><label for="szo">${esc(T.szotar.szures)}</label> <input id="szo" type="search" autocomplete="off" placeholder="${esc(T.szotar.pelda)}"></p><p id="szodb" class="halk" aria-live="polite"></p><dl class="szotar">${s.map(x => `<div id="sz-${slug(x.olv || x.szo)}"><dt>${x.olv ? `<em>${esc(x.olv)}</em>` : `<b>${esc(x.szo)}</b>`}${x.jp ? ` <span class="jp">${esc(x.jp)}</span>` : ''}</dt><dd>${x.olv ? `<b>${esc(x.szo)}</b>. ` : ''}${inline(x.leiras, ctx)}${x.nincs ? ` <span class="nincs">${esc(T.szotar.nincsSzo)}</span>` : ''}${x.oldal ? ` <a href="${lap(x.oldal)}">${esc(T.szotar.bovebben)}</a>` : ''}</dd></div>`).join('')}</dl>`;
}
function feliratosHtml(ctx) {
  const l = Object.values(feliratok); if (!l.length) return block(T.video.nincsFelirat, { ...ctx, page: u => pageLink(u, null) }, 2);
  const g = {}; for (const v of l) (g[v.csoport] ||= []).push(v);
  return block(sajat('feliratos-bevezeto'), ctx, 2) + Object.entries(g).map(([n, v]) => `<section><h2 id="${ctx.id(n)}">${esc(n)}</h2><div class="videok">${v.map(x => `<div>${kartya(x.id)}${x.oldal ? `<p class="halk">${esc(T.video.hozza)} <a href="${lap(x.oldal)}">${esc(plain(oldalak.find(o => o.kulcs === x.oldal)?.cim || (warn('feliratos: ' + x.oldal), '')))}</a></p>` : ''}</div>`).join('')}</div></section>`).join('');
}
function csatornaHtml(ctx) {
  const c = ctx, text = szoveg.get(lapNev(N, 'channels')), out = [];
  for (const [id, s] of resz) { if (!id.startsWith('video_index#') || hely.has(id)) continue; const h = headOf(s), t = s.replace(/^\s*#{1,4} .*\n/, '').split('\n').filter(l => !/^\|/.test(l)).join('\n').trim(); if (!t) continue; const n = +id.split('#')[1], ch = CSATORNA[secCh(n)] || T.video.masCsatornak; out.push([ch, h.t, t]); text.push({ s: `${ch}: ${plain(h.t)}`, id: 'lista-jegyzetek', t: plain(t) }); }
  const g = {}; for (const [ch, h, t] of out) (g[ch] ||= []).push([h, t]);
  return `<section id="lista-jegyzetek"><h2>${esc(T.video.csoportJegyzetek)}</h2>${Object.entries(g).map(([ch, v]) => `<details class="reszlet"><summary>${esc(ch)}</summary><div>${v.map(([h, t]) => `<h3>${inline(h, { ...c, term: null })}</h3>${block(t, c, 4)}`).join('')}</div></details>`).join('')}</section>`;
}

// ---- search data ----
const kereso = [];
for (const o of oldalak) { const oss = (osszefoglalok[o.kulcs] || []).map(plain).join(' '); const p = szoveg.get(o.slug) || []; kereso.push([o.slug, plain(o.cim) + (o.jp ? ' ' + o.jp : ''), '', '', oss]); for (const r of p) if (r.t.trim() || r.s) kereso.push([o.slug, '', r.s, r.id, r.t.replace(/\s*\|\s*/g, ' · ').replace(/[-·\s]{6,}/g, ' ').replace(/\s+/g, ' ').trim()]); }
for (const x of szotar) kereso.push([lapNev(N, 'glossary'), '', `${x.olv || x.szo}${x.jp ? ' ' + x.jp : ''}`, 'sz-' + slug(x.olv || x.szo), `${x.szo}. ${plain(x.leiras)}`]);
write('js/search-data.js', `window.KERESO = ${JSON.stringify({ cim: Object.fromEntries(oldalak.map(o => [o.slug, [plain(o.cim), o.t.cim]])), r: kereso })};\n`);

if (N.all) { const { regi, hianyzik, kezzel } = N.all; if (regi.length + hianyzik.length + kezzel.length) console.log(`${N.kod}: ${regi.length} pieces are older than the English, ${hianyzik.length} are not translated, ${kezzel.length} corrected by hand and not recorded. See: node tools/translation.mjs ${N.kod}`); }
console.log(`${N.kod}: ${db + 1} pages, ${videok.length} videos, ${felirattal.size} with our subtitles, ${kereso.length} search entries`);
if (problems.length) console.log(`${problems.length} problems:\n  ` + problems.join('\n  '));
return problems.length;
}

// ---- the tools: a page of their own in the languages whose wiki is not online, and the short addresses that are printed in the book ----
function eszkozLapok(E) {
  const HL = E.nyelvek; if (!HL.length) return; const V = '?v=' + BELYEG, ja = h => h.replace(/[\u3400-\u9fff]+/g, m => `<span lang="ja">${m}</span>`);
  for (const { kod, H, hely, lap } of HL.filter(x => x.sajat)) { mkdirSync(join(DOCS, kod), { recursive: true });
    const w = NY.find(n => n.kod === kod) || NY[0]; nyelv(w.T); const ctx = { url: () => null, page: () => null, rel: x => x, term: null, warn: m => { console.log(kod, E.rovid + ':', m); process.exitCode = 1; }, blocked: new Set(), id: slug, jelek: '' };
    writeFileSync(join(DOCS, kod, lap + '.html'), E.kesz(`<!DOCTYPE html>
<html lang="${kod}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(H.cim)} – Koto-wiki</title>
<meta name="description" content="${esc(H.leiras)}">
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Koto-wiki">
<meta property="og:title" content="${esc(H.cim)}">
<meta property="og:description" content="${esc(H.leiras)}">
<meta property="og:url" content="${CIM}${kod}/${lap}.html">
<meta property="og:locale" content="${hely}">
<meta name="twitter:card" content="summary">
${HL.map(x => `<link rel="alternate" hreflang="${x.kod}" href="${CIM}${x.kod}/${x.lap}.html">\n`).join('')}<link rel="icon" href="../img/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../css/style.css${V}">
${E.fej(H, kod)}<script>window.KOTO = { v: '${BELYEG}', hangv: '${HANGBELYEG}' };</script>
${E.js.map(j => `<script src="../js/${j}.js${V}" defer></script>\n`).join('')}</head>
<body class="csakhangolo">
<main id="tartalom"><h1>${esc(H.cim)} <span class="jp" lang="ja">箏</span></h1><p class="rovid">${esc(H.leiras)}</p>${E.test(H, kod, lap)}<div class="hangoloszoveg">${ja(E.szoveg(H, ctx, x => x))}</div>${masNyelven(E, kod)}</main>
</body>
</html>
`, H, kod, lap, (f, s) => writeFileSync(join(DOCS, kod, f), s))); }
  // tuner.html and not tuner/index.html: GitHub Pages then answers koto-wiki/tuner at once, without a detour over http, where browsers refuse the microphone
  const ide = Object.fromEntries(HL.map(x => [x.kod, `${x.kod}/${x.lap}.html`])), mas = HL[0];
  writeFileSync(join(DOCS, E.rovid + '.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(mas.H.cim)} – Koto-wiki</title>
<meta name="description" content="${esc(mas.H.leiras)}">
<meta name="robots" content="noindex">
<meta property="og:title" content="${esc(mas.H.cim)} – Koto-wiki">
<meta property="og:description" content="${esc(mas.H.leiras)}">
<meta property="og:url" content="${CIM}${E.rovid}">
<script>(function(){var h=${JSON.stringify(ide)},k;try{k=localStorage.getItem('koto-hangolo-nyelv')||localStorage.getItem('koto-nyelv')}catch(e){}if(!h[k])k=(navigator.languages||[navigator.language||'']).map(function(x){return x.slice(0,2).toLowerCase()}).filter(function(x){return h[x]})[0]||'${mas.kod}';location.replace(location.pathname.replace(/[^/]*$/,'')+h[k]+location.hash)})()</script>
</head>
<body><noscript><p>This page needs JavaScript.</p></noscript><ul>${HL.map(x => `<li><a href="${ide[x.kod]}" lang="${x.kod}">${esc(x.H.cim)} (${esc(x.nev)})</a></li>`).join('')}</ul></body>
</html>
`);
}

// ---- docs/index.html and docs/404.html ----
function fooldal() {
  const [e] = NY, keret = (cim, body, fej = '') => `<!DOCTYPE html>\n<html lang="${e.kod}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(cim)}</title>\n<meta name="robots" content="noindex">\n${fej}<style>:root{color-scheme:light dark}body{font:1.1rem/1.6 -apple-system,"Segoe UI",Roboto,sans-serif;max-width:32rem;margin:18vh auto;padding:0 1.2rem;background:#f5f6f3;color:#1f2733}a{color:#234a78}li{margin:.5rem 0}@media(prefers-color-scheme:dark){body{background:#13171d;color:#e4e6e3}a{color:#9cc0ea}}</style>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
  const lista = NY.map(n => `<li><a href="${n.kod}/index.html" lang="${n.kod}" hreflang="${n.kod}">${esc(n.nev)}</a>: <span lang="${n.kod}">${esc(n.T.oldal.leiras)}</span></li>`).join('\n');
  // GitHub Pages can't read the Accept-Language header, but the browser gives the page the same list, in the same order: navigator.languages.
  // 1. the language somebody chose in the head of a page (assets/js/page.js remembers it)   2. the first language of the browser that we have   3. the first language of the site. Without JavaScript: the list.
  const ugras = `<script>(function(){var k=${JSON.stringify(NY.map(n => n.kod))},l;try{l=localStorage.getItem('koto-nyelv')}catch(e){}if(k.indexOf(l)<0)l=(navigator.languages||[navigator.language||'']).map(function(x){return x.slice(0,2).toLowerCase()}).filter(function(x){return k.indexOf(x)>=0})[0]||k[0];location.replace(l+'/index.html'+location.hash)})()</script>\n`;
  writeFileSync(join(DOCS, 'index.html'), keret('Koto-wiki', `<h1>Koto-wiki</h1>\n<ul>\n${lista}\n</ul>`, elonezet(e, { cim: e.T.oldal.cim, leiras: e.T.oldal.leiras }) + (NY.length === 1 ? `<meta http-equiv="refresh" content="0; url=${e.kod}/index.html">\n` : '') + ugras));
  // GitHub shows this page at any depth, so its links are worked out from the address: the site stands at the top of its domain, or under /koto-wiki/ (serve.mjs)
  writeFileSync(join(DOCS, '404.html'), keret('404 – Koto-wiki', `<h1>404</h1>\n<p>${NY.map(n => `<a class="k" data-k="${n.kod}" href="${CIM}${n.kod}/" lang="${n.kod}">${esc(n.T.oldal.cim)}</a>`).join('<br>')}</p>\n<script>(function(){var t=/^\\/koto-wiki\\//.test(location.pathname)?'/koto-wiki/':'/',m=/\\/(${Object.values(ESZKOZOK).map(E => E.rovid).join('|')})[\\/.]*$/i.exec(location.pathname);if(m&&location.pathname!==t+m[1].toLowerCase())location.replace(t+m[1].toLowerCase()+location.hash);document.querySelectorAll('.k').forEach(function(a){a.href=t+a.dataset.k+'/index.html'})})()</script>`));
}
