// The words of the metronome and rhythm tester (eszkozok/ritmus.mjs, sablon/js/ritmus.js) in Hungarian.
export default {
  cim: 'Metronóm és ritmuspróba', leiras: 'Kattog, villog, és megmutatja, hogy korán, későn vagy pont jókor koppintasz.',
  mod: 'Mit gyakorolsz?', utesek: 'Csak az ütések', korok: 'Egy ütem ütései karikákkal. Az első nagyobb.', savok: 'A Sakura első négy üteme csíkokkal: minél hosszabb a csík, annál tovább szól a hang, minél feljebb van, annál magasabb. Húrok: 7 7 8 hosszan, 7 7 8 hosszan, 7 8 9 8, 7, aztán 8 és 7 egy ütésen, végül 6 hosszan.', es: 'és',
  koran: 'korán', keson: 'későn', hallgasd: 'Meghallgatom', leallit: 'Megállítom', tempo: 'Tempó', lassabb: 'Lassabban', gyorsabb: 'Gyorsabban', utem: 'Ütés egy ütemben:', ujramer: 'Késés újramérése', mikrofon: 'Figyeljen a tapsomra', maganugy: 'Tapsot és kotót is meghall. A böngésző engedélyt fog kérni. A hangot a saját készüléked elemzi: az oldal semmit sem vesz fel, és semmit sem küld el.',
  js: {
    indit: 'Indítás', koppints: 'Koppints ide minden ütésre', koppintsHang: 'Koppints ide minden hangra', tapsolj: 'Tapsolj vagy pengess minden ütésre', tapsoljHang: 'Tapsolj vagy pengess minden hangra', figyeld: 'Figyeld a csíkokat', mikrofonBe: 'Figyeljen a tapsomra', mikrofonKi: 'Mikrofon ki',
    szamol: 'Számolok: utána jön a dal.', merek: 'Koppints a kattanásokra. Most mérem, mennyit késik a készüléked.', merekTaps: 'Tapsolj a kattanásokra. Most mérem, mennyit késik a készüléked.', kimertem: 'Megvan. Mostantól számít!', hallomMagam: 'Hallom a kattogást, a késés megvan. Tapsolj!',
    pont: 'Pont jó!', kicsitKoran: 'Egy kicsit korán.', kicsitKeson: 'Egy kicsit későn.', koran: 'Korán.', keson: 'Későn.', meg: 'Várj, az előző hang még szól.',
    mind: 'Mind a {n} pont jó volt!', eredmeny: '{n} közül {p} pont jó.', siet: 'A többinél inkább siettél.', kesik: 'A többinél inkább késtél.', vegyes: 'A többi hol korán, hol későn jött.', kimaradt: '{k} kimaradt.', semmi: 'Most egyet sem hallottam. Próbáld újra!',
    tiltva: 'A böngésző nem adta ide a mikrofont. Engedélyezd a cím melletti ikonnál, aztán próbáld újra.', nincs: 'Nem találok mikrofont ezen a készüléken.', foglalt: 'A mikrofont most valami más használja. Zárd be, aztán próbáld újra.', regi: 'Ebben a böngészőben nem működik a mikrofon. Koppintani így is tudsz.',
  },
  szoveg: `## Így használd

1. Nyomd meg az *Indítás* gombot, és koppints a nagy mezőre minden kattanásnál. A karikák mutatják, hol tartasz: a nagy az ütem első ütése.
2. Az első koppintásokból kiméri, mennyit késik a hang és az érintés a készülékeden. Utána minden koppintásról megmondja, hogy korán, későn vagy pont jókor jött.
3. Ha már egyenletes, jöhet a *Sakura*. Minden csík egy hang: minél hosszabb, annál tovább szól, minél feljebb van, annál magasabb. A szám a húr. Akkor koppints, amikor egy új csík kezdődik. A két rövid csík, a 8-as és a 7-es egyetlen ütésen osztozik.

## Tapssal vagy a kotóddal

Kapcsold be a mikrofont, tedd magad elé a telefont, és tapsolj, vagy pengess meg egy húrt minden ütésre. A kattogás ilyenkor vékonyabb és magasabb, hogy az oldal ne tévessze össze a tapsoddal.

## Jó tudni

- **Fülhallgatóval** később ér hozzád a hang. Ha ki- vagy bedugod, mérd újra a késést.
- **Nem hallod a kattogást?** Nézd meg, nincs-e lenémítva a telefon. A karikák hang nélkül is mutatják az ütést.
- **Lassan kezdd.** 60-nál egy ütés egy másodperc. Csak akkor gyorsíts, ha már könnyen megy.

Hogyan építs erre napi gyakorlást? [Gyakorlás napról napra](gyakorlas). A teljes dal: [Sakura, húrról húrra](sakura).
`,
};
