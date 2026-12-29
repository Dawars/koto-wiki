// The languages of the site. Each has its own folder, nyelvek/<code>/, and its own address, koto-wiki/<code>/.
// kint: true  = published. Only these are built by "node epit.mjs"; "node epit.mjs --mind" builds the unfinished ones too, to look at them.
// The language switch in the head of the pages appears by itself as soon as two languages are published.
// eszkozok: the tools that are online in this language although its wiki is not (nyelvek/<code>/hangolo.mjs, ritmus.mjs), because the book sends readers from everywhere to koto-wiki/tuner and koto-wiki/rhythm. The first one is for visitors whose language we do not have.
// A new language: node eszkozok/uj-nyelv.mjs de Deutsch   (makes the folder and says what to translate), then add a line here.
export const CIM = 'https://koto-wiki.org/';      // the site's own domain. The build writes it into docs/CNAME, which GitHub Pages needs; and it is for what is read from outside the site: the cards of shared links, and the hints that tell search engines which pages are the same in another language
export const nyelvek = [
  { kod: 'hu', nev: 'Magyar', hely: 'hu_HU', kint: true },
  { kod: 'en', nev: 'English', hely: 'en_GB', kint: false, eszkozok: ['hangolo', 'ritmus'] },
  { kod: 'de', nev: 'Deutsch', hely: 'de_DE', kint: false, eszkozok: ['hangolo'] },
];
