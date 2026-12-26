# Fordítási útmutató a Koto-wikihez

Aim: a Hungarian website that reads as if it had been written in Hungarian, for people who may never have touched a koto. Not word for word. Facts, numbers, doubts and source marks stay exactly as they are.

## File format

- Each source file is cut into sections. Every section starts with a marker such as `<!-- teachers_left_hand#03 -->`. **Keep every marker line, unchanged and in the same order.** Sections listed as "skip" for your file: leave out marker and text.
- Links have short codes: `[Hasegawa 0:42](@1747)`. **Keep every `(@number)` exactly**, each as often as in the source section. Never invent or drop one. Translate the words in the square brackets if they are ordinary words; keep names and times.
- Links to other pages, such as `(techniques.md#left-hand-左手-hidarite)`, stay exactly as they are (the build program finds the right Hungarian page). Only the words in the square brackets are translated. Drop the line `[Back to the index](README.md)`, and long "Jump to" / "Find it quickly" / "Teachers' pages" lists of links.
- `[J]` is a mark that stands for our unpublished research notes. Keep it where it stands, and make the sentence around it natural: "(részletek: [J])".
- Same Markdown: `##`/`###` levels, tables with the same number of columns and rows, bold where the source has bold, *italics* for Japanese words in Latin letters.

## Source marks: keep letter for letter

[P] [P, web] [M] [V] [W] [K] [A] [T] [B] [D] [N] [O], also inside links like `[[W]](@273)`. Words inside: "[P, photo]" → "[P, fénykép]", "[W, same]" → "[W, ugyanott]", "[single view]" → "[egy kamera]", "[multi-view]" → "[több kamera]", "[sound]" → "[hang]", "[score]" → "[kotta]", "[our comparison]" → "[saját összevetés]", "[our conclusion]" → "[saját következtetés]", "[calc]" → "[számítás]", "same" as a source → "ugyanott".

## Tone

- Say **te** to the reader, friendly and plain ("Told át a húrt", "Ne emeld fel a kezed"). Short sentences. No officialese ("kerül megvalósításra", "történik"), no needless passive, no English word order, no dashes where a comma or colon does. Use the normal Hungarian quotation marks „…”.
- Hungarian has no gender in pronouns; do not add "férfi", "nő", "mesternő", "úr". Never guess anything about a person.
- Vary the reporting verbs: szerint, azt tanítja, azt kéri, nála…
- Numbers: decimal comma (0,1 s), space in thousands (28 000), "3–4 cm" for ranges, "kb." is fine in tables. Metronome: "♩ = 88", "80-as tempó". Keep every number.
- Dates: 1989. február 11. Centuries: 17. század.
- Uncertainty stays: "valószínűleg", "a mi olvasatunk", "nem tudjuk", "senki sem ellenőrizte".
- "we / our" → "mi / a mi…". "The author" (of the notes) → "a jegyzetek írója". Never add a name. Leave out sentences that only make sense for the makers of the game or the simulation ("For the game", "For the simulation", "our player page"), and wording about private folders, files on disk or a planned book ("for the book" → "ha kiadnád").

## Names and script

- Japanese in Hepburn with macrons, as in the source, with the Japanese characters beside it where the source has them. Persons: family name first, as in the source (that is also the Hungarian order). Pieces in italics: *Rokudan no shirabe*.
- Instruments and places are in Hepburn too: shamisen, shakuhachi, sanshin, Kyoto, Osaka, Okinawa, Kyushu. Endings go straight on: shamisennel, Kyotóban, okinawai. Never samiszen, Kiotó, Okinava.
- **koto** takes normal endings: kotó? No: *a koto, a kotót, a kotón, kotóra, kotóhoz, kotós, kotójátékos*; compounds with short o: kotozene, kotokotta, kotóiskola → "kotoiskola", basszuskoto (*jūshichigen*, 17 húros koto).
- Endings on Japanese words: *kororint*, *Rokudanban*, *sukuizumét*, *sukuizume* → *sukuizumével*, *oshidét*; after a final vowel that is pronounced, lengthen a/e (sukuizume → sukuizumét, tegoto → tegotót, hirajōshi → hirajōshit, koto → kotót). Put the ending inside the italics: *sukuizumét*.
- Strings: "a 7. húr". String 11 = 斗 *to*, 12 = 為 *i*, 13 = 巾 *kin*. Where the source writes "kin-i-to" write *kin–i–to*. In running text prefer "a *kin* (13.) húr" at the first use in a section.

## Note names

International letters with ♭ and ♯ as on a tuner, but the English **B natural is H** and never a bare B: B → **H**, B3 → H3, B♭ → **B♭** (unchanged), E♭, F♯, C♯, A♭ unchanged. So "E♭ to E" → "E♭-ról E-re", "D major" → "D-dúr", "A minor" → "a-moll", "Bm" → "Hm". (Form letters such as A B A′ are not notes: leave them.) half step = félhang, whole step = egészhang, quarter tone = negyedhang, cent = cent, fifth = kvint, fourth = kvart, third = terc, octave = oktáv.

## Terms (one word for each thing)

| English | Hungarian |
|---|---|
| movable bridge, ji | húrláb (柱 *ji*) |
| ryūkaku, end bridge, fixed bridge on the right | *ryūkaku*; at first mention "a *ryūkaku* (a jobb oldali rögzített húrtartó)" |
| unkaku | *unkaku* (bal oldali rögzített húrtartó) |
| head / tail of the koto | a koto feje / farka |
| pick; plate; ring of the pick; corner; edge | pengető; pengetőlap; pengetőgyűrű; sarok; él |
| to pluck, stroke | pengetni, megpendíteni; pengetés, mozdulat |
| open string | üres húr |
| tuning (the set) / to tune / to retune | hangolás / behangolni / áthangolni |
| scale | hangsor |
| press, oshide | nyomás; half press = félhangos nyomás, whole press = egészhangos nyomás, triple / deepest press = másfél hangos nyomás |
| after-press, ato-oshi | utánnyomás |
| press and let go, oshi-hanashi | nyomás és elengedés |
| poke, tsukiiro | bökés |
| pull, hikiiro | húzás |
| shake, yuriiro; vibrato | rezegtetés; vibrato |
| kake-oshi | *kake-oshi* (két nyomás egymás után) |
| buzz, keshizume | zizegő hang (*keshizume*) |
| scoop, sukuizume | visszapengetés (*sukuizume*) |
| awasezume | *awasezume* (két húr egyszerre) |
| kakizume, warizume, kakezume | the Japanese name; first time with a gloss |
| sweep, run (hikiren, nagashizume, uraren) | siklás, futam |
| scrape (waren, chirashizume) | suhintás |
| rub (surizume) | dörzsölés |
| glissando, tremolo, arpeggio, pizzicato, staccato | glissando, tremoló, arpeggio, pizzicato, staccato |
| harmonic | üveghang |
| damping, muting | tompítás |
| sung syllables, shōga | énekelt szótagok (*shōga*) |
| supporting fingers | támasztó ujjak |
| tone, tone colour | hang, hangszín |
| loud / soft (sound) | hangos / halk; "soft tone" (not quiet) = lágy; "firm" = határozott, telt |
| beat; on-beat / off-beat; bar; rest | ütés; ütésre / ütés közé; ütem; szünet |
| score; koto tab; staff notation | kotta; kotokotta; ötvonalas kotta |
| fingering | ujjrend |
| phrase, phrasing | frázis, tagolás |
| chord, chord progression | akkord, akkordmenet |
| arrangement, to arrange | átirat, átírni; feldolgozás |
| school (ryū); teaching line, lineage | iskola; tanítási vonal |
| court music, gagaku | udvari zene (*gagaku*) |
| lesson video; teacher; player; beginner | leckevideó; tanár; kotós / játékos; kezdő |
| play-along | együttjátszós felvétel |
| warm-up | bemelegítés |
| noise | zörej |
| silk / synthetic strings | selyemhúr / műszálas húr |
| stand | állvány |

If a technical word has no settled Hungarian equivalent, use the Japanese or a plain description and note it in your report.

## Fixed headings and labels

In short: → **Röviden:** · The short version → Röviden · Common mistakes: → **Gyakori hibák:** · How to practise: → **Így gyakorold:** · Teachers differ: → **Amiben a tanárok eltérnek:** · Point / Who says it, with link → `| Tanács | Ki mondja |` · Technique → Technika · Sign → Jel · Length → Hossz · Limits → A mérés korlátai (or "Korlátok") · Still open → Még nyitott · How far to trust it → **Mennyire biztos:** · To check with a Japanese speaker → Japánul tudó ellenőrzésére vár

A heading like "## Sukuizume, スクイ爪 / すくい爪 (scoop)" → "## Visszapengetés: *sukuizume* スクイ爪".

## Sample

English:

> **In short:** The straight thumb pushes the string away from the player, and the pick comes to rest on the next string. The push comes from the wrist, elbow and arm weight more than from the thumb itself.
> | Push through the string so that the pick stops on the next string (play 7, stop on 6). Hasegawa says this gives a full sound. | [Hitori-goto 0:42](@1677) |
> - Flicking the string up with the other fingers off the strings.
> - Wobbling and slipping are normal at first. Push gently and do not tense up.
> **Teachers differ:** Pick angle: most tilt the pick and use the corner. For the first big sound, Kajigano wants the lower edge of the pick parallel to the string and says other ways exist.

Hungarian:

> **Röviden:** A nyújtott hüvelykujj eltolja magától a húrt, és a pengető a következő húron áll meg. A lendület inkább a csuklóból, a könyökből és a kar súlyából jön, mint magából az ujjból.
> | Told át a pengetőt a húron úgy, hogy a következőn álljon meg (a 7. húrt pengeted, a 6.-on állsz meg). Hasegawa szerint ettől lesz telt a hang. | [Hitori-goto 0:42](@1677) |
> - Felfelé pöckölöd a húrt, miközben a többi ujjad a levegőben van.
> - Eleinte normális, ha billeg és megcsúszik az ujjad. Tolj finoman, és ne feszülj be.
> **Amiben a tanárok eltérnek:** A pengető szöge: a legtöbben megdöntik, és a sarkával pengetnek. Kajigano az első nagy hanghoz a pengető alsó élét a húrral párhuzamosan tartja, de azt mondja, másképp is lehet.
