# Koto-wiki

A website about the Japanese koto: techniques, tunings, history and more than a thousand videos. Plain HTML, CSS and JS with relative links, no outside fonts, no tracking. Each language has a folder of its own; for now there is one, Hungarian: **[dawars.me/koto-wiki/hu](https://dawars.me/koto-wiki/hu/)**.

*An experiment: the Hungarian text is a machine translation of English notes, and nobody has checked it yet. The same is true of the subtitles under some of the videos.*

**Look at it:** `node szolgal.mjs`, then <http://localhost:8171/koto-wiki/>.

**Build it:** `node epit.mjs && node eszkozok/vizsgal.mjs`. The finished site is in `docs/`. Only Node is needed.

| Part | What it is |
|---|---|
| `nyelvek.mjs` | **The languages**, and which of them are published (`kint: true`) |
| `terv.mjs` | **The page plan**, the same for every language: which section stands on which page. The build complains if a section is missing or used twice |
| `jelek.mjs` | The signs of the techniques in koto tab, drawn at the top of the technique pages, with the lesson that shows each one. All of them stand together at the start of "A kotokotta alapjai", where the button in the top bar leads. The words are in `nyelvek/<code>/jelek.mjs` |
| `nyelvek/hu/` | Everything in Hungarian: `felulet.mjs` (buttons, menus, player), `cimek.mjs` (titles and addresses), `osszefoglalok.mjs` (the boxes "A lényeg"), `szotar.mjs` (glossary), `sajat/` and `*.html` (pages of our own), `forras/` (the long texts and video lists), `images/`, `feliratok/` (subtitles), `forditasi-utmutato.md` (tone, terms, spelling: Japanese words always in Hepburn) |
| `adatok/` | Data without words: web addresses behind the codes `(@123)`, the videos, which film has captions, fingerprints of the English pages |
| `sablon/` | Styles, scripts and sounds shared by all languages |
| `eszkozok/` | Tools, see below |

## The tuner

`koto-wiki/tuner` is **printed in a book and coded into its QR code, so this address must never change**. It leads to the tuner in the visitor's language (Hungarian, English, German; English for everybody else) and remembers the language somebody chose. `tuner#koto` opens the koto side at once.

- `eszkozok/hangolo.mjs` makes the panel and holds the ten tunings, `nyelvek/<code>/hangolo.mjs` the words and the names of the notes (H and B in Hungarian and German). A language with `hangolo: true` in `nyelvek.mjs` has the tuner online although the rest of its wiki is not.
- `sablon/js/hangmagassag.js` is the ear, `sablon/js/hangolo.js` the page. Everything is worked out in the browser; nothing is recorded or sent.
- `node eszkozok/hangolo-proba.mjs` tests the ear with about a thousand computed sounds: strings with a neighbour still ringing, sung vowels, humming, noise. It was also tried on 624 plucks of real kotos in 16 tunings (every one right, and all but one of them through a bad phone microphone) and on 97 held notes of real singing; those recordings are not ours and not in here.
- **Offline:** a button on the page stores the tuner on the device (`sablon/hangolo-sw.js`, about 1 MB, the tuner only). With internet the page comes from the net and a newer version is stored for next time; without an answer within three seconds the stored one opens. The list of files is in the page itself (`<meta name="hangolo-fajlok">`, made by the build). On an iPhone the icon on the Home Screen has a storage of its own, so it must be opened once with internet; tried in the simulator with the server switched off.
- **Old phones:** these scripts use nothing younger than 2019 (`vizsgal.mjs` checks it), the ear works at half the sampling rate, and a slow phone looks less often. The guiding idea of the wiki: it works for everyone, on any hardware; what needs a strong machine belongs in the koto game.
- The file is `docs/tuner.html` and not `docs/tuner/index.html`: GitHub Pages then answers at once. A folder is first sent to an `http` address, and there browsers refuse the microphone. The 404 page catches `Tuner` and `tuner/`.

## The rhythm page

`koto-wiki/rhythm` is **printed in the same book**, so this address must never change either. A metronome with circles, a tap test, the beginning of *Sakura* as blocks (the pictures follow figures 2 and 3 of the book), and a microphone that hears claps and koto strings. Hungarian and English; everybody else gets English.

- `eszkozok/ritmus.mjs` draws the panel, `nyelvek/<code>/ritmus.mjs` holds the words, `sablon/js/ritmus.js` the timing, `sablon/js/ritmus-ful.js` the ear. The list `ESZKOZOK` in `epit.mjs` knows both tools and their short addresses.
- **Delay:** every phone is late by a different amount. The first five taps measure it, and it is remembered. With the microphone on, the click is a tone at 5200 Hz, far above claps and strings, so the page hears its own click and knows the delay exactly; with headphones it learns it from the first five claps.
- "On the beat" means within 45 to 75 ms, depending on the speed. A koto player lays the pick on the string before the note sounds; the ear waits for the note.
- `node eszkozok/ritmus-proba.mjs` tests the ear with claps and strings at known moments, with the click running. It was also tried on 425 plucks of real kotos: 416 heard, half of them within 2 ms and nine in ten within 13 ms.

## Another language

1. `node eszkozok/uj-nyelv.mjs de Deutsch` lays out the folder and lists what to translate. With the folder of the English source as a third word (cut by `eszkozok/darabol.mjs`), the long texts start in English instead of Hungarian. That makes English the easiest next language: only titles, summaries, glossary and buttons are missing. 
2. Add the line it prints to `nyelvek.mjs`, with `kint: false`. `node epit.mjs --mind` builds the unfinished languages too, to look at them; without `--mind` they stay out of `docs/`.
3. `kint: true` publishes it with the next build. From two languages on, a language menu appears in the head of every page and leads to the same page in the other language, and `koto-wiki/` picks the language of the browser. With one language it leads straight there.

## Tools

| Tool | What it does |
|---|---|
| `eszkozok/ellenoriz.mjs <English cut> nyelvek/hu/forras` | Compares a translation with its source: links, marks, numbers, tables |
| `eszkozok/vizsgal.mjs` | Checks the finished site: links, anchors, video ids, unwanted words, left-over English |
| `eszkozok/darabol.mjs` | Cuts the English pages into numbered sections. New web addresses get new numbers, so take the numbers from the new cut for a whole file |
| `eszkozok/felirat.py` | Makes the `.vtt` files from `feliratok.txt`; a line stays until the speaker has finished |
| `eszkozok/hangok.mjs <docs of the koto game>` | Records our simulated koto: the 13 strings of the start page and every half step for the tuning tables. Run it again when the sound model changes |
| `eszkozok/animacio/` | The films of the movements at the top of the technique pages: 3D hands and simulated koto of the game. The hands replay movements measured on lesson videos (`mozgas/<name>.json`), `idok.mjs` says what sounds when; both are made together, see `meres/README.md`. `jelenetek.mjs` turns them into scenes, `node eszkozok/animacio/felvesz.mjs <docs of the koto game>` starts the recorder; open the address it prints and run `anim.all()` or `anim.all(['kororin-0'])`. Films without a background, each as WebM and as HEVC for Safari, in `sablon/anim/`; slow motion has a sound of its own, `<name>-lassu.mp3`, made with `felvesz.mjs <docs> --lassu`, so after a change in the movements make both; `kez.mjs` corrects the game's hands on the way, `nyomas.mjs` bends a pressed string along the real skin of the finger, `kar.bin.gz` is the hand with the whole arm and its joints (cut from the body model by `kar_kivag.py`), `husom.bin.gz` how its flesh swells and folds; captions in `nyelvek/<code>/jelek.mjs` |
| `eszkozok/felugro.py <folder>` | Subtitles for the films that open in the floating player, from transcripts and translations with fixed line numbers. List: `nyelvek/<code>/feliratok/felugro.json` |
| `eszkozok/elonezet.mjs <code>` | Draws the picture of the card that a chat shows for a shared link, `nyelvek/<code>/images/elonezet.jpg`; only on a Mac. A new language needs its own. Title, text and address of the card differ from page to page and come from `epit.mjs`; `hely` in `nyelvek.mjs` is the language and country (`hu_HU`) |

**Subtitles off:** `node epit.mjs --felirat-nelkul` leaves every subtitle file of ours out. Other films show YouTube's captions, machine-translated by YouTube; that uses a call that is missing from YouTube's documentation, so it may stop working one day.

**Old and new files don't mix:** styles, scripts, sounds and subtitles carry a stamp in their address (`?v=…`) that changes with every change, because Cloudflare keeps such files for hours.

## Publishing

`node epit.mjs && node eszkozok/vizsgal.mjs`, commit, `git push`. GitHub Pages serves the folder `docs/` of the branch `main`. While this is an experiment, every page says `noindex`, so search engines stay away; that line is in `epit.mjs`.
