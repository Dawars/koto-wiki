// The words of the tuner (eszkozok/hangolo.mjs, sablon/js/hangolo.js) in English. The book sends its readers here, so this page is online before the rest of the English wiki.
export default {
  cim: 'Tuner', leiras: 'It tells you which note it hears, from your koto or from your own voice. There is nothing to install.',
  indit: 'Turn on the microphone', maganugy: 'Your browser will ask for permission. The sound is worked out on your own device: this page records nothing and sends nothing.',
  leallit: 'Mic off', mod: 'What are you tuning?', barmi: 'Any sound', koto: 'Koto', hangolas: 'Tuning', elsohur: 'String 1', a4: 'Where A4 is', hallgasd: 'How it should sound', elolrol: 'Start again', hurok: 'The strings: 13 is the nearest to you', mely: 'low', magas: 'high', vonal: 'The pitch over the last 8 seconds',
  hangolasok: { hira: 'Hirajōshi 平調子', nogi: 'Nogi-jōshi 乃木調子', gaku: 'Gaku-jōshi 楽調子', kumoi: 'Kumoi-jōshi 雲井調子', hon: 'Hon-kumoi 本雲井', han: 'Han-kumoi 半雲井', nakazora: 'Nakazora-jōshi 中空調子', kokin: 'Kokin-jōshi 古今調子', iwato: 'Iwato 岩戸', akebono: 'Akebono 曙' },
  js: {
    nevek: [['C', ''], ['C♯', 'D♭'], ['D', ''], ['E♭', 'D♯'], ['E', ''], ['F', ''], ['F♯', 'G♭'], ['G', ''], ['A♭', 'G♯'], ['A', ''], ['B♭', 'A♯'], ['B', '']], masnev: '= {x}',
    figyel: 'Listening. Hum a note and hold it.', figyelKoto: 'Pluck string {n} once.', csend: 'I hear nothing. Move closer to the microphone.', pont: 'Right on the note.', kicsitMely: 'A little low.', kicsitMagas: 'A little high.', kozott: 'Between two notes.', szolMost: 'The tuner is sounding.',
    tolJobbra: 'Too low. Slide the bridge to the right.', tolBalra: 'Too high. Slide the bridge to the left.', jo: 'Good, leave it there!', kesz: 'String {n} is done. Next is string {m}.', mind: 'All 13 strings are done. Pluck through them once more.', masik: 'This is {h}, the note of string {m}. Are you sure you plucked string {n}?', oktav: 'The right letter, but an octave too low.', oktavFel: 'The right letter, but an octave too high.',
    cent: '{x} cents', cent1: '{x} cent', felhang: 'about {x} half steps', felhang1: 'about {x} half step', hur: 'String {n}, {h}', hurKesz: 'String {n}, {h}, done', cel: 'String {n}: {h}',
    tiltva: 'The browser did not hand over the microphone. Allow it at the icon beside the address, then try again.', nincs: 'I cannot find a microphone on this device.', foglalt: 'Something else is using the microphone. Close it, then try again.', regi: 'The microphone does not work in this browser. Open the page in Safari, Chrome or Firefox.', vege: 'The microphone went off. Turn it on again.',
  },
  app: ['Koto tuner', 'Koto tuner'],
  mentes: { cim: 'Without internet too', leiras: 'You can keep the tuner on this device. It takes about 1 MB.', gomb: 'Save it on this device', megy: 'Saving…', kesz: 'Saved. It opens without internet now.', hiba: 'It could not be saved. Try again when the connection is better.',
    ios: 'It can have an icon too: tap “Share” (on newer iPhones it is in the menu at the left end of the address bar), then, further down, “Add to Home Screen”. Open it from the icon once while you have internet: only after that does the icon work without it.', android: 'Put it on your home screen as well: open the menu of the browser and choose “Add to Home screen”.', gep: 'Bookmark this page, so that you find it easily.' },
  szoveg: `## Try it with your voice

Hum a note and hold it. The big letter is the name of the note. The number beside it is the octave: A4 is the A in the middle of the piano, A5 the next one above it. If the needle stands to the left, you are a little low. To the right, a little high.

Now slide up with your voice, like a siren. The line climbs, and the letters come one after the other. When the first letter comes back, you are exactly one octave higher.

## Tune your koto

1. Choose *Koto*, then the tuning and the note of string 1. To begin with, take *hirajōshi* on D.
2. Pluck the string once, near the *ryūkaku*, the fixed bridge on the right, and wait until the needle is calm.
3. Too low? Slide the bridge to the right. Too high? To the left. Hold it low and keep it upright.
4. When it is right, the string gets a tick, and your next pluck counts for the next string. You can also tap any string.

On the low strings you have to move the bridge a good way. On the high ones a millimetre is a lot. You can also find strings 7 to 13 by ear: they are the same notes again, an octave higher.

## If it shows something strange

- **The letter keeps changing:** quiet the other strings with your hand, bring the phone closer and pluck again.
- **You expected another letter:** D♯ and E♭ are the same note, and so are A♯ and B♭. In German and Hungarian, B is called H, and B♭ is called B.
- **440 or 442?** That is how many times A4 swings in a second. Many tuners are set to 440, and koto players in Japan usually take 442. Alone it does not matter which one you choose. When you play with others, ask them.
`,
};
