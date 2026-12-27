// The words of the tuner (eszkozok/hangolo.mjs, sablon/js/hangolo.js) in German: the English B is H, and B♭ is B.
export default {
  cim: 'Stimmgerät', leiras: 'Es sagt dir, welchen Ton es hört: von deiner Koto oder von deiner Stimme. Du musst nichts installieren.',
  indit: 'Mikrofon einschalten', maganugy: 'Der Browser fragt dich gleich um Erlaubnis. Der Ton wird auf deinem eigenen Gerät ausgewertet: Diese Seite nimmt nichts auf und sendet nichts.',
  leallit: 'Mikrofon aus', mod: 'Was stimmst du?', barmi: 'Beliebiger Ton', koto: 'Koto', hangolas: 'Stimmung', elsohur: 'Saite 1', a4: 'Höhe von A4', hallgasd: 'So soll es klingen', elolrol: 'Von vorn', hurok: 'Die Saiten: 13 liegt dir am nächsten', mely: 'tief', magas: 'hoch', vonal: 'Die Tonhöhe der letzten 8 Sekunden',
  hangolasok: { hira: 'Hirajōshi 平調子', nogi: 'Nogi-jōshi 乃木調子', gaku: 'Gaku-jōshi 楽調子', kumoi: 'Kumoi-jōshi 雲井調子', hon: 'Hon-kumoi 本雲井', han: 'Han-kumoi 半雲井', nakazora: 'Nakazora-jōshi 中空調子', kokin: 'Kokin-jōshi 古今調子', iwato: 'Iwato 岩戸', akebono: 'Akebono 曙' },
  js: {
    nevek: [['C', ''], ['C♯', 'D♭'], ['D', ''], ['E♭', 'D♯'], ['E', ''], ['F', ''], ['F♯', 'G♭'], ['G', ''], ['A♭', 'G♯'], ['A', ''], ['B', 'B♭ oder A♯'], ['H', 'englisch B']], masnev: '= {x}',
    figyel: 'Ich höre zu. Summ einen Ton und halte ihn.', figyelKoto: 'Zupf Saite {n} einmal an.', csend: 'Ich höre nichts. Geh näher ans Mikrofon.', pont: 'Genau getroffen.', kicsitMely: 'Ein wenig zu tief.', kicsitMagas: 'Ein wenig zu hoch.', kozott: 'Zwischen zwei Tönen.', szolMost: 'Jetzt klingt das Stimmgerät.',
    tolJobbra: 'Zu tief. Schieb den Steg nach rechts.', tolBalra: 'Zu hoch. Schieb den Steg nach links.', jo: 'Gut, lass ihn so!', kesz: 'Saite {n} ist fertig. Jetzt kommt Saite {m}.', mind: 'Alle 13 Saiten sind fertig. Zupf sie noch einmal der Reihe nach an.', masik: 'Das ist {h}, der Ton von Saite {m}. Hast du wirklich Saite {n} gezupft?', oktav: 'Der richtige Buchstabe, aber eine Oktave zu tief.', oktavFel: 'Der richtige Buchstabe, aber eine Oktave zu hoch.',
    cent: '{x} Cent', cent1: '{x} Cent', felhang: 'etwa {x} Halbtöne', felhang1: 'etwa {x} Halbton', hur: 'Saite {n}, {h}', hurKesz: 'Saite {n}, {h}, fertig', cel: 'Saite {n}: {h}',
    tiltva: 'Der Browser hat das Mikrofon nicht freigegeben. Erlaube es über das Symbol neben der Adresse und versuch es noch einmal.', nincs: 'Ich finde an diesem Gerät kein Mikrofon.', foglalt: 'Das Mikrofon wird gerade von etwas anderem benutzt. Schließ es und versuch es noch einmal.', regi: 'In diesem Browser geht das Mikrofon nicht. Öffne die Seite in Safari, Chrome oder Firefox.', vege: 'Das Mikrofon ist ausgegangen. Schalte es wieder ein.',
  },
  app: ['Koto-Stimmgerät', 'Stimmgerät'],
  mentes: { cim: 'Auch ohne Internet', leiras: 'Du kannst das Stimmgerät auf diesem Gerät speichern. Es braucht etwa 1 MB.', gomb: 'Auf diesem Gerät speichern', megy: 'Ich speichere…', kesz: 'Gespeichert. Es öffnet sich jetzt auch ohne Internet.', hiba: 'Das Speichern hat nicht geklappt. Versuch es noch einmal, wenn die Verbindung besser ist.',
    ios: 'Es kann auch ein Symbol bekommen: Tipp auf „Teilen“ (auf neueren iPhones im Menü am linken Ende der Adressleiste) und dann weiter unten auf „Zum Home-Bildschirm“. Öffne es einmal über das Symbol, solange du Internet hast: Erst danach geht das Symbol auch ohne Internet.', android: 'Leg es auch auf den Startbildschirm: Wähl im Menü des Browsers „Zum Startbildschirm hinzufügen“.', gep: 'Setz ein Lesezeichen, damit du es leicht wiederfindest.' },
  szoveg: `## Probier es mit deiner Stimme

Summ einen Ton und halte ihn. Der große Buchstabe ist der Name des Tons. Die Zahl daneben ist die Oktave: A4 ist das A in der Mitte des Klaviers, A5 das nächste darüber. Steht der Zeiger links, bist du ein wenig zu tief, rechts ein wenig zu hoch.

Jetzt gleite mit der Stimme nach oben wie eine Sirene. Die Linie steigt, und ein Buchstabe folgt auf den anderen. Wenn der erste wiederkommt, bist du genau eine Oktave höher.

## Stimm deine Koto

1. Wähl *Koto*, dann die Stimmung und den Ton von Saite 1. Nimm für den Anfang *hirajōshi* auf D.
2. Zupf die Saite einmal an, nahe am *ryūkaku*, dem festen Steg rechts, und warte, bis der Zeiger ruhig ist.
3. Zu tief? Schieb den Steg nach rechts. Zu hoch? Nach links. Fass ihn unten an und halte ihn gerade.
4. Wenn der Ton stimmt, bekommt die Saite einen Haken, und dein nächstes Zupfen gilt der nächsten Saite. Du kannst auch jede Saite antippen.

Bei den tiefen Saiten musst du den Steg ein gutes Stück verschieben, bei den hohen ist ein Millimeter viel. Die Saiten 7 bis 13 findest du auch nach Gehör: Es sind dieselben Töne noch einmal, eine Oktave höher.

## Wenn etwas nicht stimmt

- **Der Buchstabe springt:** Leg die Hand auf die anderen Saiten, hol das Telefon näher heran und zupf noch einmal.
- **Du hast einen anderen Buchstaben erwartet:** D♯ und E♭ sind derselbe Ton, ebenso A♯ und B♭. Das deutsche H heißt auf Englisch B, das deutsche B heißt B♭.
- **440 oder 442?** So oft schwingt A4 in der Sekunde. Viele Stimmgeräte stehen auf 440, Kotospieler in Japan nehmen meistens 442. Allein ist es egal. Wenn du mit anderen spielst, frag sie.
`,
};
