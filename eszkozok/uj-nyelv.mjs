// Lays out the folder of a new language from the English original: node eszkozok/uj-nyelv.mjs <code> <name in that language>
import { cpSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const [kod, nev] = process.argv.slice(2), R = join(dirname(fileURLToPath(import.meta.url)), '..', 'nyelvek'), D = join(R, kod || '');
if (!/^[a-z]{2}$/.test(kod || '') || !nev) { console.log('node eszkozok/uj-nyelv.mjs de Deutsch'); process.exit(1); }
if (existsSync(join(D, 'pages'))) { console.log(`nyelvek/${kod}/pages is there already; nothing changed`); process.exit(1); }
cpSync(join(R, 'en'), D, { recursive: true, force: false, filter: f => !/elonezet\.jpg$/.test(f) });      // the tuner or the rhythm page may be translated already: they stay
mkdirSync(join(D, 'feliratok'), { recursive: true }); writeFileSync(join(D, 'feliratok', 'lista.json'), '[]\n'); writeFileSync(join(D, 'javitasok.json'), '{\n "mindenhol": [],\n "helyben": []\n}\n');
console.log(`nyelvek/${kod}/ is ready, still in English. To translate there:
  pages/*.md          the pages: title, summary and sections. Keep the file names, the markers, the (@123) codes and the marks such as [T]
  felulet.mjs         buttons, menus, player, search (and the patterns for "in short" and "who says it"); add csakAngolul, ujabbAngol, angolLap and javit.eredeti as in the Hungarian file
  cimek.mjs           titles of the areas, and the addresses of the pages in the new language
  szotar.mjs          the glossary               jelek.mjs   the words beside the signs and films
  hangolo.mjs, ritmus.mjs   the tuner and the rhythm page
  *.html              the start page, the video and search pages
  videok/*.tsv        the descriptions of the videos
  images/*.svg        labels in the drawings     feliratok/   subtitles, if you want any (eszkozok/felirat.py)
Write down how you translate the terms, as in nyelvek/hu/forditasi-utmutato.md. Then add this line to nyelvek.mjs, look at it with "node epit.mjs --mind",
draw the card for shared links (node eszkozok/elonezet.mjs ${kod}), say "all up to date" (node eszkozok/forditas.mjs ${kod} alap), and set kint: true when it is ready:
  { kod: '${kod}', nev: '${nev}', hely: '${kod}_${kod.toUpperCase()}', kint: false },`);
