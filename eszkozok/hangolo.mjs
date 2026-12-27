// The page of the tuner. The same panel stands in the wiki of a published language and, for a language with "hangolo: true" in nyelvek.mjs, on a page of its own.
import { block, esc } from './md.mjs';
// the thirteen strings in half steps from string 1; the names as in the Ikuta school (nyelvek/hu/forras/tunings.md, teachers_tunings.md)
export const HANGOLASOK = {
  hira: [0, -7, -5, -4, 0, 1, 5, 7, 8, 12, 13, 17, 19], nogi: [0, -7, -5, -3, 0, 2, 5, 7, 9, 12, 14, 17, 19], gaku: [0, -7, -5, -2, 0, 2, 5, 7, 10, 12, 14, 17, 19],
  kumoi: [0, -7, -6, -2, 0, 1, 5, 6, 10, 12, 13, 17, 19], hon: [0, -7, -6, -2, 0, 1, 5, 6, 10, 12, 13, 17, 18], han: [0, -7, -5, -4, 0, 1, 5, 6, 10, 12, 13, 17, 19],
  nakazora: [0, -7, -5, -4, 0, 2, 3, 7, 8, 12, 14, 15, 19], kokin: [0, 5, -5, -2, 0, 1, 5, 7, 10, 12, 13, 17, 19], iwato: [0, -7, -6, -2, -1, 3, 5, 6, 10, 11, 15, 17, 18], akebono: [0, -7, -5, -3, -2, 2, 3, 7, 9, 10, 14, 15, 19],
};
const ALAP = [[62, 'D'], [60, 'C'], [57, 'A'], [55, 'G']];
const mikrofon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5v3M8.5 21.5h7"/></svg>';
// a string, its bridge and an arrow beside it: which way to push
const hurlab = '<svg class="tol" viewBox="0 0 300 54" aria-hidden="true"><path class="hu" d="M4 18H296"/><path class="ta" d="M290 6v36"/><path class="hl" d="M150 18l-11 24h22z"/><path class="nyil j" d="M178 33h62m-15-12l15 12-15 12"/><path class="nyil b" d="M122 33H60m15-12L60 33l15 12"/></svg>';
export function panel(H, kod) {
  const g = (n, v, sz, be) => `<button type="button" data-${n}="${v}" aria-pressed="${be}">${esc(sz)}</button>`;
  return `<section class="hangolo" id="hangolo" data-mod="barmi" data-all="ki" aria-label="${esc(H.cim)}">
<div class="modok" role="group" aria-label="${esc(H.mod)}">${g('mod', 'barmi', H.barmi, true)}${g('mod', 'koto', H.koto, false)}</div>
<div class="kezdes"><button type="button" class="mikrofon">${mikrofon}<span>${esc(H.indit)}</span></button><p>${esc(H.maganugy)}</p></div>
<div class="kijelzo"><p class="cel"></p><p class="nagyhang" aria-hidden="true"><b></b><sub></sub></p><p class="masnev"></p>
<div class="skala" aria-hidden="true"><i class="zona"></i><i class="mutato"></i><span>${esc(H.mely)}</span><span>${esc(H.magas)}</span></div><p class="centek" aria-hidden="true"></p></div>
<p class="uzenet" role="status"></p>
<canvas class="vonal" role="img" aria-label="${esc(H.vonal)}"></canvas>
<div class="kotohoz">${hurlab}<p class="hint"></p><div class="hurok13" role="group" aria-label="${esc(H.hurok)}"></div>
<div class="kotogombok"><button type="button" class="hallgasd">${esc(H.hallgasd)}</button><button type="button" class="elolrol">${esc(H.elolrol)}</button></div>
<div class="valaszt"><label>${esc(H.hangolas)} <select class="hangolas">${Object.keys(HANGOLASOK).map(k => `<option value="${k}">${esc(H.hangolasok[k])}</option>`).join('')}</select></label><label>${esc(H.elsohur)} <select class="alap">${ALAP.map(([m, n]) => `<option value="${m}">${n}</option>`).join('')}</select></label></div></div>
<div class="also"><div class="a4" role="group" aria-label="${esc(H.a4)}"><span aria-hidden="true">A4 =</span>${g('a4', 440, '440', true)}${g('a4', 442, '442', false)}<span aria-hidden="true">Hz</span></div><button type="button" class="leallit">${esc(H.leallit)}</button></div>
<script type="application/json">${JSON.stringify({ kod, t: H.js, h: HANGOLASOK }).replace(/</g, '\\u003c')}</script>
</section>`;
}
// the option to keep the tuner on the device; hidden until the script has seen that the browser can do it
export const mentes = (H, lap) => `<section class="mentes" id="mentes" data-lap="${lap}.html" hidden><h2>${esc(H.mentes.cim)}</h2><p class="mi">${esc(H.mentes.leiras)}</p><p><button type="button" class="fogomb">${esc(H.mentes.gomb)}</button></p><p class="allapot" role="status"></p><p class="hova"></p><script type="application/json">${JSON.stringify(H.mentes).replace(/</g, '\\u003c')}</script></section>`;
// what the head of such a page needs: name and icon of the app, and the list of files for sablon/hangolo-sw.js
export const fej = (H, kod) => `<link rel="manifest" href="hangolo.webmanifest"><link rel="apple-touch-icon" href="../kep/hangolo-180.png"><meta name="apple-mobile-web-app-title" content="${esc(H.app[1])}"><meta name="theme-color" content="#f5f6f3" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#13171d" media="(prefers-color-scheme: dark)">\n`;
export const manifest = (H, kod, lap) => JSON.stringify({ name: H.app[0], short_name: H.app[1], description: H.leiras, lang: kod, start_url: `${lap}.html`, scope: `${lap}.html`, display: 'standalone', background_color: '#f5f6f3', theme_color: '#234a78', icons: [192, 512].map(n => ({ src: `../kep/hangolo-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any maskable' })) }, null, 1);
export const fajllista = (html, hang) => { const l = [...new Set([...html.matchAll(/<(?:script|link)[^>]* (?:src|href)="([^"#:]+\.(?:js|css|svg|png|webmanifest)(?:\?[^"]*)?)"/g)].map(m => m[1])), hang]; return html.replace('</title>', `</title>\n<meta name="hangolo-fajlok" content="${l.join(' ')}">`); };
export const szoveg = (H, ctx, link) => block(H.szoveg.replace(/\]\((?!https?:|@)([\w-]+)\)/g, (_, k) => `](${link(k)})`), ctx, 2);
