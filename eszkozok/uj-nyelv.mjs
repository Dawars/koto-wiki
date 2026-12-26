// Lays out the folder of a new language: node eszkozok/uj-nyelv.mjs <code> <name in that language> [folder with the English source cut by darabol.mjs]
// Everything starts as a copy of the Hungarian; with the English source folder, the long texts start in English. Then translate in place.
import { cpSync, existsSync, readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const [kod, nev, forras] = process.argv.slice(2), R = join(dirname(fileURLToPath(import.meta.url)), '..', 'nyelvek'), D = join(R, kod || '');
if (!/^[a-z]{2}$/.test(kod || '') || !nev) { console.log('node eszkozok/uj-nyelv.mjs de Deutsch [folder with the English source]'); process.exit(1); }
if (existsSync(D)) { console.log(`nyelvek/${kod}/ is there already; nothing changed`); process.exit(1); }
cpSync(join(R, 'hu'), D, { recursive: true, filter: f => !/feliratok|forditasi-utmutato/.test(f) }); mkdirSync(join(D, 'feliratok')); writeFileSync(join(D, 'feliratok', 'lista.json'), '[]\n');
if (forras) { for (const f of readdirSync(join(D, 'forras')).filter(f => f.endsWith('.md'))) rmSync(join(D, 'forras', f)); for (const f of readdirSync(forras).filter(f => f.endsWith('.md'))) cpSync(join(forras, f), join(D, 'forras', f)); }
console.log(`nyelvek/${kod}/ is ready. To translate there:
  felulet.mjs         buttons, menus, player, search (and the patterns for "in short" and "who says it")
  cimek.mjs           titles of areas and pages; ['title', 'address'] gives a page an address in the new language
  osszefoglalok.mjs   the short summaries        szotar.mjs   the glossary
  jelek.mjs           the words beside the signs at the top of the technique pages
  sajat/*.md, *.html  our own pages, the start page, the video and search pages
  forras/*.md, *.tsv  the long texts and the video lists: keep the markers, the (@123) codes and the marks such as [T]
  images/*.svg        labels in the drawings     feliratok/   subtitles, if you want any (eszkozok/felirat.py)
Then add this line to nyelvek.mjs, look at it with "node epit.mjs --mind", and set kint: true when it is ready:
  { kod: '${kod}', nev: '${nev}', kint: false },`);
