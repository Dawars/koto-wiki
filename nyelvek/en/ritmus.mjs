// The words of the metronome and rhythm tester (eszkozok/ritmus.mjs, sablon/js/ritmus.js) in English. The book sends its readers here.
export default {
  cim: 'Metronome and rhythm check', leiras: 'It clicks, it lights up, and it shows you whether you tapped early, late or on the beat.',
  mod: 'What are you practising?', utesek: 'Plain beats', korok: 'The beats of one bar as circles. The first one is bigger.', savok: 'The first four bars of Sakura as blocks: the longer the block, the longer the note; the higher it lies, the higher the note. Strings: 7 7 8 long, 7 7 8 long, 7 8 9 8, 7, then 8 and 7 sharing a beat, and 6 long.', es: 'and',
  koran: 'early', keson: 'late', hallgasd: 'Listen first', leallit: 'Stop', tempo: 'Speed', lassabb: 'Slower', gyorsabb: 'Faster', utem: 'Beats in a bar:', ujramer: 'Measure the delay again', mikrofon: 'Listen to my clapping', maganugy: 'It hears a clap and a koto. Your browser will ask for permission. The sound is worked out on your own device: this page records nothing and sends nothing.',
  js: {
    indit: 'Start', koppints: 'Tap here on every beat', koppintsHang: 'Tap here for every note', tapsolj: 'Clap or pluck on every beat', tapsoljHang: 'Clap or pluck for every note', figyeld: 'Watch the blocks', mikrofonBe: 'Listen to my clapping', mikrofonKi: 'Mic off',
    szamol: 'Counting in. Then the song begins.', merek: 'Tap along with the clicks. I am measuring how late your device is.', merekTaps: 'Clap along with the clicks. I am measuring how late your device is.', kimertem: 'Got it. From now on it counts!', hallomMagam: 'I can hear the clicks, so I know the delay. Clap!',
    pont: 'On the beat!', kicsitKoran: 'A little early.', kicsitKeson: 'A little late.', koran: 'Early.', keson: 'Late.', meg: 'Wait, the last note is still sounding.',
    mind: 'All {n} were on the beat!', eredmeny: '{p} of {n} were on the beat.', siet: 'The others came mostly early.', kesik: 'The others came mostly late.', vegyes: 'The others came now early, now late.', kimaradt: '{k} missed.', semmi: 'I did not catch any this time. Try again!',
    tiltva: 'The browser did not hand over the microphone. Allow it at the icon beside the address, then try again.', nincs: 'I cannot find a microphone on this device.', foglalt: 'Something else is using the microphone. Close it, then try again.', regi: 'The microphone does not work in this browser. You can still tap.',
  },
  szoveg: `## How to use it

1. Press *Start* and tap the big field on every click. The circles show you where you are: the big one is the first beat of the bar.
2. From your first taps it measures how late sound and touch are on your device. After that it tells you for every tap whether it was early, late or on the beat.
3. When your taps are even, try *Sakura*. Every block is a note: the longer the block, the longer the note, and the higher it lies, the higher the note. The number is the string. Tap when a new block begins. The two short blocks, 8 and 7, share one beat.

## By clapping, or with your koto

Turn on the microphone, put the phone in front of you, and clap or pluck a string on every beat. The click becomes thinner and higher, so that the page does not mistake it for you.

## Good to know

- **With headphones** the sound reaches you later. When you plug them in or out, measure the delay again.
- **You hear no click?** See whether the phone is muted. The circles show the beat without sound too.
- **Begin slowly.** At 60, one beat is one second. Go faster only when it has become easy.
`,
};
