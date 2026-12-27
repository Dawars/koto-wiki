// The page with the metronome and the rhythm tester: the panel, with the pictures of the book (circles for beats, blocks for the beginning of Sakura).
import { block, esc } from './md.mjs';
// Sakura, the first four bars: [string, beats, syllable]. 8 and 7 in the last bar share one beat.
export const SAKURA = [[7, 1, 'sa'], [7, 1, 'ku'], [8, 2, 'ra'], [7, 1, 'sa'], [7, 1, 'ku'], [8, 2, 'ra'], [7, 1, 'ya'], [8, 1, 'yo'], [9, 1, 'i'], [8, 1, 'no'], [7, 1, 'so'], [8, .5, 'ra'], [7, .5, ''], [6, 2, 'wa']];
const U = 41, X = 8, SOR = 126;      // width of a beat, left edge, height of a row of two bars
export function savok(H) {
  let t = 0, s = ''; const v = (x, y0, y1, c) => `<path class="${c}" d="M${x} ${y0}V${y1}"/>`;
  for (let r = 0; r < 2; r++) { const y = r * SOR; for (let b = 0; b <= 8; b++) s += v(X + b * U, y + (b % 4 ? 92 : 8), y + 98, b % 4 ? 'oszt' : 'utemv'); s += `<path class="alap" d="M${X} ${y + 98}h${8 * U}"/>`; for (let b = 0; b < 8; b++) s += `<text class="szam" x="${X + (b + .5) * U - (r && b === 5 ? 9 : 0)}" y="${y + 123}">${b % 4 + 1}</text>`; if (r) s += `<text class="szam" x="${X + 5.76 * U}" y="${y + 123}">${esc(H.es)}</text>`; s += `<path class="allas" data-sor="${r}" d="M0 ${y + 6}V${y + 98}"/>`; }
  SAKURA.forEach(([h, l, sz], i) => { const r = t >= 8 ? 1 : 0, x = X + (t - r * 8) * U + 1.5, y = r * SOR + 74 - (h - 6) * 20, w = l * U - 3; s += `<g class="sav-hang" data-i="${i}"><rect x="${x}" y="${y}" width="${w}" height="17" rx="2"/><text x="${x + Math.min(w, U - 3) / 2}" y="${y + 13}">${h}</text><text class="itelet" x="${x + w / 2}" y="${y - 4}"></text>${sz ? `<text class="szotag" x="${x + Math.min(w, U - 3) / 2}" y="${r * SOR + 110}">${sz}</text>` : ''}</g>`; t += l; });
  return `<svg class="savok" viewBox="0 0 ${8 * U + 2 * X} ${2 * SOR}" role="img" aria-label="${esc(H.savok)}">${s}</svg>`;
}
const mikrofon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3M8.5 21.5h7"/></svg>';
export function ritmusPanel(H, kod) {
  const g = (n, v, sz, be, l = '') => `<button type="button" data-${n}="${v}" aria-pressed="${be}"${l ? ` aria-label="${esc(l)}"` : ''}>${esc(sz)}</button>`;
  return `<section class="hangolo ritmus" id="ritmus" data-mod="utes" data-all="ki" aria-label="${esc(H.cim)}">
<div class="modok" role="group" aria-label="${esc(H.mod)}">${g('mod', 'utes', H.utesek, true)}${g('mod', 'sakura', 'Sakura', false)}</div>
<div class="rajzok"><svg class="korok" viewBox="0 0 344 96" role="img" aria-label="${esc(H.korok)}"></svg>${savok(H)}</div>
<p class="uzenet" role="status"></p>
<div class="skala" aria-hidden="true"><i class="zona"></i><span>${esc(H.koran)}</span><span>${esc(H.keson)}</span></div>
<button type="button" class="pad"><span>${esc(H.js.indit)}</span></button>
<div class="kotogombok"><button type="button" class="hallgasd">${esc(H.hallgasd)}</button><button type="button" class="leallit">${esc(H.leallit)}</button></div>
<div class="tempo"><label for="tempo">${esc(H.tempo)}</label><button type="button" data-lep="-4" aria-label="${esc(H.lassabb)}">−</button><output for="tempo">60</output><button type="button" data-lep="4" aria-label="${esc(H.gyorsabb)}">+</button><input id="tempo" type="range" min="40" max="160" step="1" value="60"></div>
<div class="also"><div class="a4" role="group" aria-label="${esc(H.utem)}"><span aria-hidden="true">${esc(H.utem)}</span>${g('utem', 3, '3', false)}${g('utem', 4, '4', true)}</div><button type="button" class="ujramer" hidden>${esc(H.ujramer)}</button></div>
<div class="fulel"><button type="button" class="mikrofon">${mikrofon}<span>${esc(H.mikrofon)}</span></button><p>${esc(H.maganugy)}</p></div>
<script type="application/json">${JSON.stringify({ kod, t: H.js, sakura: SAKURA.map(([h, l]) => [h, l]), u: U, x: X }).replace(/</g, '\\u003c')}</script>
</section>`;
}
export const ritmusSzoveg = (H, ctx, link) => block(H.szoveg.replace(/\]\((?!https?:|@)([\w-]+)\)/g, (_, k) => `](${link(k)})`), ctx, 2);
