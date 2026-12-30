// The koto from above, drawn from numbers: with equal tension the sounding length of a string goes as 1/frequency,
// so the bridges stand where hirajōshi puts them (string 13 about 22 cm from the ryūkaku, string 2 about 100 cm).
const HIRA = [62, 55, 57, 58, 62, 63, 67, 69, 70, 74, 75, 79, 81], NEV = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '斗', '為', '巾'], HANG = ['D4', 'G3', 'A3', 'B♭3', 'D4', 'E♭4', 'G4', 'A4', 'B♭4', 'D5', 'E♭5', 'G5', 'A5'];
let R;
export function kotoRajz(felulet, { jatszhato = false, feliratok = false } = {}) {
  R = felulet.rajz;
  // a second, narrower drawing for the phone, with room for a finger on every string
  if (jatszhato) return `<figure class="koto-rajz jatszhato">${svg({ jatszhato, W: 1000, gap: 21, cls: 'nagy' })}${svg({ jatszhato, W: 440, gap: 27, cls: 'kicsi' })}<figcaption>${R.jatszhato}</figcaption></figure>`;
  return `<figure class="koto-rajz">${svg({ feliratok, W: 1000, gap: 13, cls: 'nagy' })}<figcaption>${R.szamitott}</figcaption></figure>`;
}
function svg({ jatszhato, feliratok, W, gap, cls }) {
  const f = m => 440 * 2 ** ((m - 69) / 12), cm = m => 100 * f(55) / f(m), x0 = W > 600 ? 60 : 26, x1 = W > 600 ? 930 : 384, s = (x1 - x0) / 150, top = feliratok ? 74 : 16, y = i => top + 14 + i * gap, H = y(12) + 14, tot = H + (feliratok ? 92 : 16);
  const strings = HIRA.map((m, i) => { const bx = x1 - cm(m) * s, w = (3 - i * .11).toFixed(2);
    return `<g class="hur" data-m="${m}"${jatszhato ? ` tabindex="0" role="button" aria-label="${R.hur.replace('{n}', i + 1).replace('{hang}', HANG[i])}"` : ''}><rect class="fogo" x="${x0}" y="${y(i) - gap / 2}" width="${x1 - x0 + 60}" height="${gap}"/><line class="nyug" x1="${x0}" x2="${bx.toFixed(1)}" y1="${y(i)}" y2="${y(i)}" stroke-width="${w}"/><line class="zeng" x1="${bx.toFixed(1)}" x2="${x1}" y1="${y(i)}" y2="${y(i)}" stroke-width="${w}"/><path class="lab" d="M${(bx - 5).toFixed(1)} ${y(i) + 7}L${bx.toFixed(1)} ${y(i) - 5}L${(bx + 5).toFixed(1)} ${y(i) + 7}"/><text class="hurnev" x="${x1 + 34}" y="${y(i) + 5}" lang="ja">${NEV[i]}</text></g>`; }).join('');
  const t = (x, yy, a, b, anchor = 'middle') => `<text class="cimke" x="${x}" y="${yy}" text-anchor="${anchor}">${a}${b ? ` <tspan class="jpc">${b}</tspan>` : ''}</text>`;
  const lab = !feliratok ? '' : `<g class="cimkek">
<path d="M${x1 - 100 * s} ${y(1) - 8}V52M${x1} ${top}V30M${x0} ${top}V30"/>${t(x1, 22, R.jobbTarto, '<tspan font-style="italic">ryūkaku</tspan>', 'end')}${t(x0, 22, R.balTarto, '<tspan font-style="italic">unkaku</tspan>', 'start')}${t(x1 - 100 * s, 46, R.hurlab, '<tspan font-style="italic">ji</tspan>')}
<path class="ny" d="M${x0 + 30} ${H + 34}H${x1 - 104 * s - 6}M${x1 - 30} ${H + 34}h26"/>${t(230, H + 28, R.balKez)}${t(x1 - 20, H + 28, R.jobbKez, '', 'end')}
${t(x0, H + 66, R.farok, '', 'start')}${t(x1, H + 66, R.fej, '', 'end')}${t(640, H + 66, R.itt)}</g>`;
  return `<svg class="${cls}" viewBox="0 0 ${W} ${tot}" role="${jatszhato ? 'group' : 'img'}" aria-label="${R.leiras}"><rect class="test" x="${W > 600 ? 24 : 6}" y="${top}" width="${W > 600 ? W - 74 : 398}" height="${H - top}" rx="16"/><rect class="tarto" x="${x0 - 4}" y="${top}" width="8" height="${H - top}"/><rect class="tarto" x="${x1 - 4}" y="${top}" width="8" height="${H - top}"/>${strings}${lab}</svg>`;
}
