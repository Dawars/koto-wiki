// The signs of the techniques in koto tab, drawn for the top of the technique pages. The same for every language; the words are in nyelvek/<code>/jelek.mjs.
// k: the boxes from the top down; f: what is drawn over them (from the top of the first box); from: who shows the sign, and the number of the link in adatok/cimek.json.
// Looked at in the lessons themselves on 26 December 2026. A box is 72 wide and 50 high. n = name of a string, j = the sign (red).
const n = (t, x = 36, y = 25, s = 25) => `<text class="hn" x="${x}" y="${y}" font-size="${s}">${t}</text>`, j = (t, x = 36, y = 25, s = 23) => `<text class="hj" x="${x}" y="${y}" font-size="${s}">${t}</text>`;
const szam = (t, x = 60, y = 16) => `<text class="hj sz" x="${x}" y="${y}" font-size="14">${t}</text>`, ut = d => `<path class="hv" d="${d}"/>`;
const hullam = (x, a, b, w = 7, p = 11) => { let d = `M${x} ${a}`, s = 1; for (let y = a; y < b - 1; y += p, s = -s) d += `Q${x + s * w * 2} ${y + p / 2} ${x} ${y + p}`; return ut(d); };
const nyil = (x0, x1, y) => { const s = Math.sign(x1 - x0); return ut(`M${x0} ${y}H${x1}M${x1 + -s * 7} ${y - 5}L${x1} ${y}L${x1 - s * 7} ${y + 5}`); };
const rovatkas = (x0, x1, y) => { const s = Math.sign(x1 - x0); let d = ''; for (let i = 0; i < 5; i++) { const x = x0 + s * (3 + i * 6); d += `M${x} ${y}l${-s * 4} -6`; } return nyil(x0, x1, y) + ut(d); };
const par = (a, b, y = 25) => n(a, 22, y) + n(b, 48, y);
const J = {
  nincs: { k: [n('八'), n('七')], from: [['Hokutokai', 525]] },
  kettes: { k: [n('八') + szam(2)], from: [['Hokutokai', 525]] }, harmas: { k: [n('七') + szam(3)], from: [['Hokutokai', 525]] },
  fel: { k: [j('ヲ', 20) + n('六', 46)], from: [['Kajigano', 535]] }, egesz: { k: [j('オ', 20) + n('六', 46)], from: [['Kajigano', 536]] }, masfel: { k: [j('禾', 20) + n('六', 46)], from: [['Kajigano', 537]] },
  utan: { k: [n('九'), j('オ')], from: [['Kajigano', 538]] }, enged: { k: [j('オ', 20) + n('九', 46), j('ハ')], from: [['Kajigano', 539]] }, bok: { k: [n('九'), j('ツ')], from: [['Kajigano', 540]] },
  huz: { k: [n('九'), j('ヒ')], from: [['Kajigano', 541]] }, razNyomott: { k: [j('オ', 20) + n('九', 46), j('ユ')], from: [['Kajigano', 542], ['Yoshihara', 547]] }, razNyitott: { k: [n('七'), j('ユ')], from: [['Yoshihara', 910]] },
  zizeg: { k: [n('九') + ut('M53 9l4 5M59 7l4 5')], from: [['Kajigano', 933]] },
};
export const jelek = {
  'huvelykujj': [J.nincs],
  'tamaszto-ujjak': [], 'hajlo-huvelykujj': [], 'hangszin': [], 'glissando': [], 'laza-kez': [], 'kulonleges-jatekmodok': [],
  'mutato-es-kozepso': [J.kettes, J.harmas],
  'kororin': [{ k: [n('七', 36, 11, 19) + n('六', 36, 27, 13) + n('五', 36, 41, 19)], from: [['Chūbu High', 1845]] }],
  'tote-tote': [{ k: [n('五', 36, 14, 20) + szam(3, 56, 12) + n('十', 36, 37, 20), n('五', 36, 14, 20) + szam(3, 56, 12) + n('十', 36, 37, 20)], from: [['Hokutokai', 525]] }],
  'sukuizume': [{ k: [n('七'), j('ス')], from: [['Kajigano', 1915]] }],
  'awasezume': [{ k: [par('一', '五')], from: [['Kajigano', 3045]] }],
  'akkordok': [{ k: [n('八', 15, 25, 22) + n('九', 36, 25, 22) + n('十', 57, 25, 22)], from: [['Nerd Nite', 564]] }, { k: [n('五', 23, 25, 20) + n('八', 42, 25, 20) + n('十', 61, 25, 20) + hullam(8, 9, 42, 2.5, 5.5)], from: [['Obina', 533]] }],
  'kakizume': [{ k: [n('七', 19) + n('八', 44) + szam(3, 63, 18)], from: [['Kajigano', 3055], ['Kaneko', 571]] }],
  'warizume': [{ k: [n('七', 19, 15, 22) + n('八', 43, 15, 22) + szam(2, 63, 12) + j('ゝ', 31, 37, 26) + szam(3, 63, 38), n('為')], from: [['Kajigano', 3063], ['Nerd Nite', 565]] }],
  'kakezume': [{ k: [n('六', 32, 14, 20) + n('七', 32, 37, 20) + szam(2, 55, 12) + ut('M55 21V46'), n('五', 32, 14, 20) + n('六', 32, 37, 20) + szam(3, 55, 12) + ut('M55 21V46'), n('十', 32)], from: [['Kajigano', 3067]] }],
  'gyors-hangok': [{ m: 72, k: [['十', '九', '八', '七'].map((t, i) => n(t, 36, 10 + i * 17.3, 15.5)).join('')], from: [['Kirinone', 513]] }, { m: 60, k: [['十', '九', '八'].map((t, i) => n(t, 40, 11 + i * 19, 17)).join('') + ut('M25 7Q13 30 25 53') + szam(3, 11, 30)], from: [['Nerd Nite', 531]] }],
  'siklasok': [{ k: [par('一', '二'), '', n('巾')], f: hullam(36, 44, 104), from: [['Kajigano', 3071]] }, { k: [j('カ'), '', n('二', 46, 14, 18) + n('一', 30, 35, 22)], f: hullam(36, 41, 101), from: [['Kajigano', 3073]] }],
  'uraren': [{ k: [j('サ'), '', n('二', 46, 14, 18) + n('一', 30, 35, 22)], f: hullam(36, 41, 101), from: [['Kajigano', 3080]] }],
  'suhintasok': [{ k: [par('一', '二', 33) + nyil(60, 12, 11)], from: [['Kajigano', 529]] }, { k: [n('五', 36, 33) + nyil(47, 25, 11)], from: [['Kajigano', 3087]] },
    { k: [par('一', '二', 34) + rovatkas(56, 14, 13), par('一', '二', 34) + rovatkas(16, 58, 13)], from: [['Kajigano', 3089]] }, { k: [par('五', '六', 34) + ut('M58 21Q50 6 26 10M33 4L26 10L34 15')], from: [['Kajigano', 3090]] }],
  'uchizume': [{ k: [n('一', 14, 23, 20) + szam(3, 28, 12) + n('二', 43, 23, 20) + szam(2, 61, 12) + j('打', 58, 40, 15)], from: [['Shōjinaga', 4565]] }],
  'tremolo': [{ k: [n('十'), ''], f: hullam(36, 44, 94), from: [['Obina', 527], ['Nerd Nite', 567]] }],
  'bal-kez': [J.fel, J.egesz, J.utan, J.enged, J.bok, J.huz, J.razNyomott, J.zizeg],
  'nyomas': [J.fel, J.egesz, J.masfel],
  'kake-oshi': [{ k: [j('ヲ', 24) + n('七', 50), j('オ', 24) + n('六', 50)], f: ut('M13 20L6 25V75L13 80'), from: [['Kajigano', 2994]] }, { k: [j('オ', 13, 25, 19) + n('七', 34, 25, 22) + n('八', 57, 25, 22)], from: [['Kajigano', 844]] }],
  'utannyomas': [J.utan, J.enged, J.bok],
  'huzas': [J.huz],
  'rezegtetes': [J.razNyomott, J.razNyitott],
  'zizego-hang': [J.zizeg],
  'pizzicato': [{ k: [n('五', 36, 25, 21) + '<circle class="hv" cx="36" cy="25" r="16.5"/>'], from: [['Obina', 546]] }],
  'uveghangok': [{ k: [n('巾') + szam(8)], from: [['Nerd Nite', 532]] }],
  'staccato': [{ k: [n('十', 40) + '<circle class="hp" cx="19" cy="25" r="3.4"/>'], from: [['Yoshizaki', 545], ['Nerd Nite', 566]] }, { k: [n('十', 36, 14, 20) + ut('M36 31L29 43H43Z') + j('ケ', 52, 32, 12)], from: [['Yoshizaki', 545]] }],
  'nagyon-hangosan': [{ k: [n('七', 28) + '<text class="hj ero" x="56" y="19" font-size="19">ff</text>'], from: [['Obina', 527]] }],
  'enekelt-szotagok': [{ k: [j('シャ', 12, 14, 11) + j('ン', 12, 36, 11) + n('七', 33) + n('八', 57), j('テ', 12, 14, 11) + j('ン', 12, 36, 11) + n('為', 44)], from: [['Kaneko', 571]] }],
};
// one drawing
export function jelRajz({ k, f = '', m = 50 }) {
  const H = k.length * m; return `<svg class="kjel" viewBox="-1.5 -1.5 75 ${H + 3}" style="aspect-ratio:75/${H + 3}" aria-hidden="true" lang="ja"><rect class="hd" width="72" height="${H}"/>${k.slice(1).map((_, i) => `<path class="hd" d="M0 ${(i + 1) * m}H72"/>`).join('')}${k.map((x, i) => x && (i ? `<g transform="translate(0 ${i * m})">${x}</g>` : x)).join('')}${f}</svg>`;
}
// The overview of both hands at the start of the page on reading koto tab: which drawing of which page, in this order. Their short names: "rovidek" in nyelvek/<code>/jelek.mjs.
export const attekintes = {
  jobb: [['huvelykujj', 0], ['mutato-es-kozepso', 0], ['mutato-es-kozepso', 1], ['awasezume', 0], ['akkordok', 0], ['akkordok', 1], ['kakizume', 0], ['kororin', 0], ['gyors-hangok', 1], ['gyors-hangok', 0], ['sukuizume', 0], ['warizume', 0], ['tote-tote', 0], ['tremolo', 0], ['kakezume', 0], ['siklasok', 0], ['siklasok', 1], ['uraren', 0], ['suhintasok', 0], ['suhintasok', 1], ['suhintasok', 3], ['suhintasok', 2], ['uchizume', 0]],
  bal: [['nyomas', 0], ['nyomas', 1], ['nyomas', 2], ['kake-oshi', 1], ['kake-oshi', 0], ['utannyomas', 0], ['utannyomas', 1], ['utannyomas', 2], ['huzas', 0], ['rezegtetes', 0], ['rezegtetes', 1], ['zizego-hang', 0], ['pizzicato', 0], ['uveghangok', 0], ['staccato', 0], ['staccato', 1]],
  egyeb: [['nagyon-hangosan', 0], ['enekelt-szotagok', 0]],
};
