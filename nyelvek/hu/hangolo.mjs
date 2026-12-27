// The words of the tuner (eszkozok/hangolo.mjs, sablon/js/hangolo.js) in Hungarian.
export default {
  cim: 'Hangoló', leiras: 'Megmutatja, milyen hangon szól a kotód vagy az énekhangod. Nem kell semmit telepíteni.',
  indit: 'Mikrofon bekapcsolása', maganugy: 'A böngésző engedélyt fog kérni. A hangot a saját készüléked elemzi: az oldal semmit sem vesz fel, és semmit sem küld el.',
  leallit: 'Mikrofon ki', mod: 'Mit hangolsz?', barmi: 'Bármilyen hang', koto: 'Koto', hangolas: 'Hangolás', elsohur: 'Az 1. húr', a4: 'Az A4 magassága', hallgasd: 'Így kell szólnia', elolrol: 'Elölről', hurok: 'A húrok: a 13. van hozzád a legközelebb', mely: 'mély', magas: 'magas', vonal: 'A hang magassága az utolsó 8 másodpercben',
  hangolasok: { hira: 'Hirajōshi 平調子', nogi: 'Nogi-jōshi 乃木調子', gaku: 'Gaku-jōshi 楽調子', kumoi: 'Kumoi-jōshi 雲井調子', hon: 'Hon-kumoi 本雲井', han: 'Han-kumoi 半雲井', nakazora: 'Nakazora-jōshi 中空調子', kokin: 'Kokin-jōshi 古今調子', iwato: 'Iwato 岩戸', akebono: 'Akebono 曙' },
  js: {
    az: [1, 5],      // "az 1. húr", "az 5. húr", but "a 2. húr"
    // the twelve notes: [the letter, what else it is called]
    nevek: [['C', ''], ['C♯', 'D♭'], ['D', ''], ['E♭', 'D♯'], ['E', ''], ['F', ''], ['F♯', 'G♭'], ['G', ''], ['A♭', 'G♯'], ['A', ''], ['B', 'B♭ vagy A♯'], ['H', 'angolul B']], masnev: '= {x}',
    figyel: 'Figyelek. Hümmögj egy hangot, és tartsd ki.', figyelKoto: 'Pengesd meg egyszer a {n}. húrt.', csend: 'Nem hallok semmit. Menj közelebb a mikrofonhoz.', pont: 'Pontosan eltaláltad.', kicsitMely: 'Egy kicsit mély.', kicsitMagas: 'Egy kicsit magas.', kozott: 'Két hang között jársz.', szolMost: 'Most a hangoló szól.',
    tolJobbra: 'Mély. Told a húrlábat jobbra.', tolBalra: 'Magas. Told a húrlábat balra.', jo: 'Jó, így maradjon!', kesz: 'A {n}. húr kész. Most a {m}. jön.', mind: 'Mind a 13 húr kész. Pengesd végig őket még egyszer.', masik: 'Ez {h}, a {m}. húr hangja. Biztosan a {n}. húrt pengetted?', oktav: 'A betű jó, de egy oktávval mélyebb.', oktavFel: 'A betű jó, de egy oktávval magasabb.',
    cent: '{x} cent', cent1: '{x} cent', felhang: 'kb. {x} félhang', felhang1: 'kb. {x} félhang', hur: '{n}. húr, {h}', hurKesz: '{n}. húr, {h}, kész', cel: '{n}. húr: {h}',
    tiltva: 'A böngésző nem adta ide a mikrofont. Engedélyezd a cím melletti ikonnál, aztán próbáld újra.', nincs: 'Nem találok mikrofont ezen a készüléken.', foglalt: 'A mikrofont most valami más használja. Zárd be, aztán próbáld újra.', regi: 'Ebben a böngészőben nem működik a mikrofon. Nyisd meg az oldalt Safariban, Chrome-ban vagy Firefoxban.', vege: 'A mikrofon kikapcsolt. Kapcsold be újra.',
  },
  // the name under the icon on the phone, and the option to keep the tuner there
  app: ['Kotohangoló', 'Hangoló'],
  mentes: { cim: 'Internet nélkül is', leiras: 'Elmentheted a hangolót erre a készülékre. Kb. 1 MB helyet foglal.', gomb: 'Mentés erre a készülékre', megy: 'Mentem…', kesz: 'Elmentve. Internet nélkül is megnyílik.', hiba: 'Nem sikerült elmenteni. Próbáld újra, ha jobb az internet.',
    ios: 'Ikont is kaphat: koppints a „Megosztás” gombra (az újabb iPhone-okon a címsor bal szélén nyíló menüben van), aztán lejjebb a „Főképernyőhöz adás” sorra. Nyisd meg egyszer az ikonról, amíg van interneted: az ikon csak ezután működik internet nélkül is.', android: 'Tedd ki a kezdőképernyőre is: a böngésző menüjében válaszd a „Hozzáadás a kezdőképernyőhöz” sort.', gep: 'Tedd a könyvjelzőid közé, hogy könnyen megtaláld.' },
  // below the tuner; links go to pages of the wiki
  szoveg: `## Próbáld ki a hangoddal

Hümmögj egy hangot, és tartsd ki. A nagy betű a hang neve. A szám mellette az oktávé: az A4 a zongora közepén lévő A, az A5 a következő fölötte. Ha a mutató balra áll, a hangod egy kicsit mély, ha jobbra, egy kicsit magas.

Most csússz felfelé a hangoddal, mint egy sziréna. A vonal emelkedik, és sorban jönnek a betűk. Amikor az első betű visszatér, pontosan egy oktávval feljebb jársz.

## Hangold be a kotódat

1. Válaszd a *Koto* gombot, aztán a hangolást és az 1. húr hangját. Kezdésnek a D-ről induló *hirajōshi* való.
2. Pengesd meg a húrt egyszer, a *ryūkaku* (a jobb oldali rögzített húrtartó) közelében, és várj, amíg a mutató megnyugszik.
3. Mély? Told a húrlábat jobbra. Magas? Told balra. Alul fogd meg, és tartsd egyenesen.
4. Ha jó, a húr pipát kap, és a következő pengetés már a következő húré. Bármelyik húrra rá is koppinthatsz.

A mély húrokon jó darabot kell tolni a húrlábon, a magasakon egy milliméter is sok. A 7–13. húrt fül után is megtalálod, mert ugyanazok a hangok jönnek egy oktávval feljebb: [így hangolj fül után](behangolas).

## Ha furcsát mutat

- **Ugrál a betű:** tompítsd a kezeddel a többi húrt, tedd közelebb a telefont, és pengesd meg újra.
- **Más betűt vársz:** a D♯ és az E♭ ugyanaz a hang, ahogy az A♯ és a B♭ is. A magyar H az angolban B, a magyar B pedig B♭. A wiki [táblázataiban](hangolasok) B♭ áll, hogy ne lehessen eltéveszteni.
- **440 vagy 442?** Ennyit rezeg az A4 másodpercenként. Sok hangoló 440-re van állítva, a japán kotósok általában 442-t vesznek. Egyedül mindegy, melyiket választod. Ha mással játszol, kérdezd meg.
`,
};
