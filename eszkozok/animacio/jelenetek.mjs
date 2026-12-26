// The short films of the techniques: what the two hands do and what sounds, from one list of events. Used by felvetel.html (picture) and felvesz.mjs (sound).
// Strings are numbered as in the scores, 1 to 13. Where a page has a drawing of the tab sign, the film plays the strings of that drawing.
// A scene: { hossz: seconds, b: what the hands know beforehand, e: touches, h: sounds }
// The rules for shape and timing that make the hands choose the right movement: "Checking the hand gestures" in the game's reports.
function jelenet(hossz, irni) {
  const b = [], e = [], h = [];
  const S = {
    // one or several strings at the same moment. o.jel: a movement asked for by name; o.elo: half tones the left hand presses before; o.v: strength; o.csupasz: 'left' = plucked by the bare left hand; o.uveg: harmonic; o.hely: metres from the end bridge
    p(t, hurok, o = {}) {
      for (const n of [hurok].flat()) { const s = n - 1, v = o.v ?? .62;
        b.push({ t, lane: s, notes: [{ s, t, gesture: o.jel, ...(o.elo ? { start: o.elo } : {}) }], state: '', ...(o.jel ? { gesture: o.jel } : {}), ...(o.uveg ? { bell: true } : {}), ...(o.csupasz ? { bare: o.csupasz === 'left' ? true : o.csupasz } : {}), ...(o.terv?.(s) ?? {}) });
        e.push([t - (o.elobb ?? 0), ['p', s, v, o.uveg ? .5 : 0, 0, ...(o.hely ? [o.hely] : [])]]); if (!o.nema) h.push([t, 'pluck', s, v, { uveg: o.uveg, csupasz: !!o.csupasz, hely: o.hely, gyors: o.gyors }]); }
    },
    // the left hand bends string n to so many half tones within a time
    b(t, n, fel, ido = .12) { e.push([t, ['b', n - 1, fel, ido, 0]]); h.push([t, 'press', n - 1, fel, ido]); },
    // a tremolo on one string
    r(t, n, meddig, { koz = .086, v = .5 } = {}) { const s = n - 1, db = Math.round(meddig / koz); b.push({ t, lane: s, notes: [{ s, t }], state: '', roll: { s, strings: [s], end: meddig } }); for (let i = 0; i <= db; i++) { e.push([t + i * koz, ['p', s, v, 0, 0]]); h.push([t + i * koz, 'pluck', s, v * (i % 2 ? .84 : 1) * (.75 + .25 * Math.min(1, i / 8)), { gyors: i > 0 }]); } },
    // the pick scrapes along one or two strings. jel: waren, chirashizume, surizume
    s(t, hurok, jel, { ido = .16, busy } = {}) { const L = [hurok].flat().map(n => n - 1), far = Math.min(...L); b.push({ t, lane: far, notes: L.map(s => ({ s, t, gesture: jel, ...(busy ? { busy } : {}) })), state: '', gesture: jel, rub: { s: far, end: busy ?? ido, ...(L.length < 2 ? { one: true } : {}) } }); L.forEach((s, i) => { e.push([t + .01 * i, ['r', s, .7, 0]]); h.push([t + .004 * i, 'rub', s, 1, { ido, ...(busy ? { vissza: busy } : {}) }]); }); },
    // the left hand stops string n
    n(t, n) { e.push([t - .34, ['t', n - 1, 1]]); h.push([t, 'still', n - 1]); },
    hang(...x) { h.push(x); },
  };
  irni(S); b.sort((a, c) => a.t - c.t); e.sort((a, c) => a[0] - c[0]); h.sort((a, c) => a[0] - c[0]); return { hossz, b, e, h };
}
const sor = (S, t, koz, hurok, o) => hurok.forEach((n, i) => S.p(t + i * koz, n, typeof o === 'function' ? o(i) : o));
const nyomva = (elo) => jelenet(6.2, S => { S.p(.9, 6); S.b(2.35, 6, elo, .16); S.p(2.75, 6, { elo, terv: s => ({ push: { s, up: elo, rise: 0, end: 1.9 } }) }); S.b(4.75, 6, 0, .16); });
export const jelenetek = {
  // right hand
  'huvelykujj-0': jelenet(6, S => sor(S, .9, .8, [8, 7, 6, 7, 8], { jel: 'thumb' })),
  'mutato-es-kozepso-0': jelenet(4.6, S => sor(S, .9, .7, [8, 7, 6, 8], { jel: 'index' })),
  'mutato-es-kozepso-1': jelenet(4.6, S => sor(S, .9, .7, [7, 6, 5, 7], { jel: 'middle' })),
  'hangszin-0': jelenet(8, S => [.03, .03, .1, .1, .2, .2].forEach((hely, i) => S.p(.9 + i * 1.05 + .2 * (i >> 1), 5, { hely, elobb: i && i % 2 === 0 ? .25 : 0 }))),
  'kororin-0': jelenet(7.4, S => { for (const [t, d1, d2, n] of [[.9, .12, .13, 7], [2.5, 1.0, .13, 7], ...[0, 1, 2].map(k => [5 + k * .52, .11, .12, 9 - k])]) { S.p(t, n); S.p(t + d1, n - 1, { v: .5 }); S.p(t + d1 + d2, n - 2); } }),
  'tote-tote-0': jelenet(5.2, S => sor(S, .9, .3, [5, 10, 5, 10, 5, 10, 4, 9, 4, 9])),
  'sukuizume-0': jelenet(6.4, S => { S.p(.9, 7); S.p(1.7, 7, { jel: 'sukui', v: .5 }); [7, 8, 9, 7].forEach((n, i) => { S.p(2.9 + i * .56, n); S.p(3.18 + i * .56, n, { jel: 'sukui', v: .5 }); }); }),
  'awasezume-0': jelenet(5, S => { S.p(.9, [1, 5]); S.p(2, [2, 7]); S.p(3.1, [5, 10]); }),
  'akkordok-0': jelenet(4.4, S => { S.p(.9, [8, 9, 10], { v: .55 }); S.p(2.4, [7, 8, 9], { v: .55 }); }),
  'akkordok-1': jelenet(5, S => { for (const [t, L] of [[.9, [5, 8, 10]], [2.7, [4, 7, 9]]]) L.forEach((n, i) => S.p(t + i * .1, n, i ? { v: .55 } : { jel: 'three', v: .55 })); }),
  'kakizume-0': jelenet(5, S => { S.p(.9, [7, 8], { jel: 'kakizume', v: .55 }); S.p(1.9, [1, 2], { jel: 'kakizume', v: .55 }); S.p(3, [7, 8], { v: .55 }); S.p(3.4, 12); }),
  'warizume-0': jelenet(5, S => { for (const [t, d] of [[.9, .42], [2.9, .26]]) { S.p(t, [7, 8], { v: .5 }); S.p(t + d, [7, 8], { v: .55 }); S.p(t + 2 * d, 12); } }),
  'kakezume-0': jelenet(6, S => { for (const [t, d] of [[.9, .42], [3.6, .24]]) [6, 7, 5, 6, 10].forEach((n, i) => S.p(t + i * d, n, { jel: ['index', 'index', 'middle', 'middle', 'thumb'][i] })); }),
  'gyors-hangok-0': jelenet(4.6, S => sor(S, .9, .16, [10, 9, 8, 7, 9, 8, 7, 6, 8, 7, 6, 5, 7], i => ({ v: i % 4 ? .5 : .66 }))),
  'gyors-hangok-1': jelenet(4.6, S => sor(S, .9, .2, [10, 9, 8, 9, 8, 7, 8, 7, 6, 7], i => ({ v: i % 3 ? .5 : .66 }))),
  'siklasok-0': jelenet(4.6, S => { S.p(.9, [1, 2]); [3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((n, i) => S.p(1.12 + i * .105, n, { v: .45 })); S.p(2.08, [12, 13]); }),
  'siklasok-1': jelenet(4.6, S => [13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].forEach((n, i) => S.p(.9 + i * .1 + (i > 10 ? .1 * (i - 10) : 0), n, { v: i && i < 11 ? .45 : .62 }))),
  'uraren-0': jelenet(5.4, S => { S.r(.9, 13, 1.3, { v: .42 }); [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].forEach((n, i) => S.p(2.32 + i * .095 + (i > 9 ? .09 * (i - 9) : 0), n, { v: i < 9 ? .4 : .6 })); }),
  'suhintasok-0': jelenet(4.2, S => { S.s(.9, [1, 2], 'waren', { ido: .3 }); S.s(2.4, [1, 2], 'waren', { ido: .3 }); }),
  'suhintasok-1': jelenet(4.2, S => { S.s(.9, 5, 'chirashizume', { ido: .12 }); S.s(2.2, 5, 'chirashizume', { ido: .12 }); }),
  'suhintasok-2': jelenet(4.8, S => { S.s(.9, [1, 2], 'surizume', { ido: .55, busy: .84 }); S.s(2.7, [1, 2], 'surizume', { ido: .55, busy: .84 }); }),
  'suhintasok-3': jelenet(4.2, S => { for (const t of [.9, 2.3]) { S.p(t, [5, 6], { jel: 'namigaeshi', nema: true }); S.hang(t, 'rub', 4, .55, { ido: .07 }); S.hang(t + .012, 'rub', 5, .55, { ido: .07 }); } }),
  'suhintasok-4': jelenet(4.2, S => { for (const [t, n] of [[.9, 5], [1.7, 7], [2.5, 5]]) { S.p(t, n, { jel: 'uchizume', nema: true }); S.hang(t, 'hit', n - 1, 1.1); } }),
  'tremolo-0': jelenet(5.4, S => { S.r(.9, 10, 1.9); S.p(3.25, 9); }),
  'glissando-0': jelenet(5.6, S => { const t = i => .9 + 1.15 * (i / 12 - .07 * Math.sin(2 * Math.PI * i / 12)); for (let i = 0; i <= 12; i++) S.p(t(i), 13 - i, { v: .42 + .2 * Math.abs(i - 6) / 6 }); const u = i => 2.9 + 1.15 * (i / 12 - .07 * Math.sin(2 * Math.PI * i / 12)); for (let i = 0; i <= 12; i++) S.p(u(i), 1 + i, { v: .42 + .2 * Math.abs(i - 6) / 6 }); }),
  'nagyon-hangosan-0': jelenet(5.6, S => [.22, .5, 1].forEach((v, i) => S.p(.9 + i * 1.35, 7, { v, jel: 'thumb' }))),
  'enekelt-szotagok-0': jelenet(4.6, S => { for (const t of [.9, 2.7]) { S.p(t, [7, 8], { v: .55 }); S.p(t + .44, 12); } }),
  // left hand
  'nyomas-0': nyomva(1), 'nyomas-1': nyomva(2), 'nyomas-2': nyomva(3),
  'kake-oshi-0': jelenet(6.2, S => { S.b(.7, 7, 1, .16); S.p(1.1, 7, { elo: 1, terv: s => ({ push: { s, up: 1, rise: 0, end: 2.6 } }) }); S.b(1.85, 6, 2, .16); S.p(2.2, 6, { elo: 2, terv: s => ({ push: { s, up: 2, rise: 0, end: 1.8 } }) }); S.p(3.1, 7, { elo: 1 }); S.b(4.4, 7, 0, .16); S.b(4.42, 6, 0, .16); }),
  'kake-oshi-1': jelenet(6, S => { S.p(.9, 8); S.b(1.9, 7, 2, .16); S.p(2.3, 7, { elo: 2, terv: s => ({ push: { s, up: 2, rise: 0, end: 2.4 } }) }); S.p(3.3, [7, 8], { elo: 0 }); S.b(4.8, 7, 0, .16); }),
  'utannyomas-0': jelenet(6.4, S => { for (const t of [.9, 3.5]) { S.p(t, 9, { terv: s => ({ push: { s, up: 2, rise: .45, end: 1.6 } }) }); S.b(t + .5, 9, 2, .2); S.b(t + 1.9, 9, 0, .14); } }),
  'utannyomas-1': jelenet(6.4, S => { for (const t of [1.1, 3.7]) { S.b(t - .4, 9, 2, .16); S.p(t, 9, { elo: 2, terv: s => ({ push: { s, up: 2, rise: 0, end: .7 } }) }); S.b(t + .75, 9, 0, .12); } }),
  'utannyomas-2': jelenet(5.8, S => { for (const t of [.9, 2.4, 3.9]) { S.p(t, 9, { terv: s => ({ push: { s, up: 2, rise: .12, end: .3 } }) }); S.b(t + .2, 9, 2, .05); S.b(t + .32, 9, 0, .06); } }),
  'huzas-0': jelenet(6, S => { for (const t of [.9, 3.3]) { S.p(t, 9, { terv: s => ({ pull: { s, down: -1, rise: .3, end: 1.2 } }) }); S.b(t + .35, 9, -.7, .14); S.b(t + 1.25, 9, 0, .14); } }),
  'rezegtetes-0': jelenet(6.4, S => { for (const t of [1.1, 3.8]) { S.b(t - .4, 9, 2, .16); S.p(t, 9, { elo: 2, terv: s => ({ push: { s, up: 2, rise: 0, end: 1.7 } }) }); S.b(t + .55, 9, .9, .09); S.b(t + .72, 9, 2, .09); S.b(t + 1.75, 9, 0, .14); } }),
  'rezegtetes-1': jelenet(5.8, S => { S.p(.9, 7); for (let i = 0; i < 26; i++) S.b(1.35 + .1 * i, 7, i % 2 ? 0 : .5, .035); }),
  'zizego-hang-0': jelenet(5, S => { for (const [t, n] of [[.9, 9], [2.6, 9]]) { S.p(t, n, { jel: 'keshizume', nema: true }); S.hang(t, 'buzz', n - 1, .62); } }),
  'pizzicato-0': jelenet(6, S => { sor(S, .9, .7, [5, 7, 6, 8], { csupasz: 'left' }); S.p(3.9, [5, 8], { csupasz: 'left' }); }),
  'uveghangok-0': jelenet(6.4, S => sor(S, 1.1, 1.3, [8, 10, 11], { uveg: true })),
  'staccato-0': jelenet(5.2, S => [10, 9, 8, 9, 10].forEach((n, i) => { const t = .9 + i * .62; S.p(t, n, { jel: 'damp' }); S.hang(t + .16, 'still', n - 1); })),
  'staccato-1': jelenet(5.2, S => { for (const [t, n] of [[.9, 10], [2.8, 10]]) { S.p(t, n); S.n(t + .75, n); } }),
};
