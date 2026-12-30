// The languages of the site. Each has its own folder, languages/<code>/, and its own address, koto-wiki.org/<code>/.
// The FIRST one, English, is the source: the others are translated from it (tools/translation.mjs says what is out of date), and visitors whose language we don't have get it.
// kint: true  = published. Only these are built by "node build.mjs"; "node build.mjs --all" builds the unfinished ones too, to look at them.
// The language switch in the head of the pages appears by itself as soon as two languages are published.
// kanji: true = the build puts the Japanese characters beside a word at its first place on every page (data/japanese.tsv).
// eszkozok: the tools that are online in this language although its wiki is not (languages/<code>/tuner.mjs, rhythm.mjs), because the book sends readers from everywhere to koto-wiki.org/tuner and /rhythm.
// A new language: node tools/new-language.mjs de Deutsch   (makes the folder and says what to translate), then add a line here.
export const CIM = 'https://koto-wiki.org/';      // the site's own domain. The build writes it into docs/CNAME, which GitHub Pages needs; and it is for what is read from outside the site: the cards of shared links, and the hints that tell search engines which pages are the same in another language
export const nyelvek = [
  { kod: 'en', nev: 'English', hely: 'en_GB', kint: true, kanji: true },
  { kod: 'hu', nev: 'Magyar', hely: 'hu_HU', kint: true },
  { kod: 'de', nev: 'Deutsch', hely: 'de_DE', kint: false, eszkozok: ['tuner'] },
];
