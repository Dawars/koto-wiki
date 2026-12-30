// Lays out the folder of a new language from the English original: node tools/new-language.mjs <code> <name in that language>
import { cpSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const [kod, nev] = process.argv.slice(2), R = join(dirname(fileURLToPath(import.meta.url)), '..', 'languages'), D = join(R, kod || '');
if (!/^[a-z]{2}$/.test(kod || '') || !nev) { console.log('node tools/new-language.mjs de Deutsch'); process.exit(1); }
if (existsSync(join(D, 'pages'))) { console.log(`languages/${kod}/pages is there already; nothing changed`); process.exit(1); }
cpSync(join(R, 'en'), D, { recursive: true, force: false, filter: f => !/preview\.jpg$/.test(f) });      // the tuner or the rhythm page may be translated already: they stay
mkdirSync(join(D, 'subtitles'), { recursive: true }); writeFileSync(join(D, 'subtitles', 'list.json'), '[]\n'); writeFileSync(join(D, 'corrections.json'), '{\n "mindenhol": [],\n "helyben": []\n}\n');
console.log(`languages/${kod}/ is ready, still in English. To translate there:
  pages/*.md          the pages: title, summary and sections. Keep the file names, the markers, the (@123) codes and the marks such as [T]
  interface.mjs         buttons, menus, player, search (and the patterns for "in short" and "who says it"); add csakAngolul, ujabbAngol, angolLap and javit.eredeti as in the Hungarian file
  titles.mjs          titles of the areas, and the addresses of the pages in the new language (as in languages/hu/titles.mjs; without them the English ones are used)
  glossary.mjs          the glossary               signs.mjs   the words beside the signs and films
  tuner.mjs, rhythm.mjs   the tuner and the rhythm page
  *.html              the start page, the video and search pages
  videos/*.tsv        the descriptions of the videos
  images/*.svg        labels in the drawings     subtitles/   subtitles, if you want any (tools/subtitles.py)
Write down how you translate the terms, as in languages/hu/translation-guide.md. Then add this line to languages.mjs, look at it with "node build.mjs --all",
draw the card for shared links (node tools/preview.mjs ${kod}), say "all up to date" (node tools/translation.mjs ${kod} base), and set kint: true when it is ready:
  { kod: '${kod}', nev: '${nev}', hely: '${kod}_${kod.toUpperCase()}', kint: false },`);
