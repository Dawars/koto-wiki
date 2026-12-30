// The short films of the techniques: what the two hands do and what sounds, from one list of events. Used by recording.html (picture) and record.mjs (sound).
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
    // the picks strike strings and spring off them. v: metres a second; at: how far from the end bridge, metres, one for each string
    u(t, hurok, v, { at = [] } = {}) { hurok.forEach((n, i) => { e.push([t, ['p', n - 1, .5, 0, 0]]); h.push([t + .004 * i, 'hit', n - 1, v, at[i] ? { at: at[i] } : {}]); }); },
    hang(...x) { h.push(x); },
  };
  irni(S); b.sort((a, c) => a.t - c.t); e.sort((a, c) => a[0] - c[0]); h.sort((a, c) => a[0] - c[0]); return { hossz, b, e, h };
}
// The times are those of the measured movements (movements/<film>.json): both are made together by measuring/filmek.py, which writes times.mjs
import { idok } from './times.mjs';
export const jelenetek = Object.fromEntries(Object.entries(idok).map(([n, { hossz, m }]) => [n, jelenet(hossz, S => { for (const [mit, ...a] of m) S[mit](...a); })]));
