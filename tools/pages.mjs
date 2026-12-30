// The texts of the pages: languages/<code>/pages/<English address>.md, one file for each page, with the same file name in every language.
//   # Title of the page
//   <!-- summary -->              the box at the top, a list; its first line also stands under the page's name in the lists
//   <!-- teachers_sakura#15 -->   a section. Its name is the same in every language, so a translation can be compared with the English piece by piece
// The order of the sections and which ones are folded is in plan.mjs.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const JEL = /^<!-- (\S+) -->$/;
/** one file → { cim, reszek: Map(name → text) } */
export function vag(t) { const reszek = new Map(); let id = null, cim = ''; for (const l of t.replace(/\r/g, '').split('\n')) { const m = l.match(JEL); if (m) reszek.set(id = m[1], ''); else if (id) reszek.set(id, reszek.get(id) + l + '\n'); else if (/^# /.test(l)) cim = l.slice(2).trim(); } return { cim, reszek }; }
export const lista = s => s.split('\n').filter(l => /^- /.test(l)).map(l => l.slice(2).trim());
/** every page of a language → { lap: { address: { cim, reszek } }, resz: Map(section → text), fajl: Map(section → address) } */
export function olvas(D) {
  const lap = {}, resz = new Map(), fajl = new Map(), ketszer = [], P = join(D, 'pages');
  for (const f of existsSync(P) ? readdirSync(P).filter(f => f.endsWith('.md')).sort() : []) { const a = f.slice(0, -3), v = lap[a] = vag(readFileSync(join(P, f), 'utf8')); for (const [k, s] of v.reszek) if (k !== 'summary') { if (resz.has(k)) ketszer.push(k); resz.set(k, s); fajl.set(k, a); } }
  return { lap, resz, fajl, ketszer };
}
// the name GitHub gives a heading, so that links between the files work there as well
export const horgony = h => h.replace(/^#+ /, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replace(/ /g, '-');
/** the places a link can lead to, from the ENGLISH pages: 'thumb#what-the-teachers-say' → section */
export function horgonyok(lapok) {
  const m = new Map(), vissza = new Map();
  for (const [a, { cim, reszek }] of Object.entries(lapok)) { const db = {}, nev = h => { const x = horgony(h); db[x] = (db[x] ?? -1) + 1; return db[x] ? `${x}-${db[x]}` : x; }; nev(cim);
    for (const [id, s] of reszek) { let elso = true; for (const l of s.split('\n')) if (/^#{1,5} /.test(l)) { const n = nev(l); if (elso) { m.set(`${a}#${n}`, id); vissza.set(id, n); elso = false; } } } }
  return { m, vissza };
}
