// Keeps a translation in step with the English original, and keeps the corrections people made in it.
//   node tools/translation.mjs hu                      what is out of date, what is missing, what was corrected by hand
//   node tools/translation.mjs hu record "why"         records the corrections made by hand in languages/hu/corrections.json. Do this BEFORE translating anew.
//   node tools/translation.mjs hu work [pages…]        writes work/translation-hu.md: for every piece to translate the old and the new English, the translation so far, and the corrections to keep
//   node tools/translation.mjs hu done [pages…]        after translating: puts the recorded corrections back where the new text lost them, says which ones no longer fit, and marks the pieces as up to date
//   node tools/translation.mjs hu base                 once, for a new language: everything as it stands is up to date
// A piece is one section of a page (between two <!-- markers -->), the title or the summary of a page, one entry of a word file (*.mjs), or one row of the video lists.
// languages/<code>/translation.json holds two fingerprints for each: of the English it was translated from, and of the translation as it was delivered.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { vag } from './pages.mjs';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), ELSO = 'en', SZOFAJLOK = ['titles', 'interface', 'signs', 'glossary', 'tuner', 'rhythm'], HTML = ['home.html', 'search.html', 'videos.html'];
export const ujj = s => createHash('sha1').update(s.replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 8);
const lapDarabok = (t, a) => { const { cim, reszek } = vag(t), m = new Map([[`${a}#title`, cim]]); for (const [k, s] of reszek) m.set(k === 'summary' ? `${a}#summary` : k, s.trim()); return m; };
const tsvDarabok = t => new Map(t.split('\n').filter(l => l.trim()).map(l => { const i = l.indexOf('\t'); return [`video ${l.slice(0, i)}`, l.slice(i + 1)]; }));
const szoDarabok = (o, f) => { const m = new Map(), be = (x, p) => { if (typeof x === 'string') { if (/\p{L}/u.test(x)) m.set(p, x); } else if (Array.isArray(x)) x.forEach((y, i) => be(y, `${p}/${y && typeof y === 'object' && !Array.isArray(y) && (y.jp || y.szo) ? y.olv || i : i}`)); else if (x && typeof x === 'object' && !(x instanceof RegExp)) for (const [k, y] of Object.entries(x)) if (!['jp', 'olv', 'oldal', 'hogyanLink'].includes(k)) be(y, `${p}/${k}`); }; for (const [k, x] of Object.entries(o)) be(x, k === 'default' ? f : `${f}/${k}`); return m; };
/** every piece of a language: name → { s, fajl } */
export async function darabok(kod) {
  const D = join(R, 'languages', kod), m = new Map(), be = (d, fajl) => { for (const [k, s] of d) m.set(k, { s, fajl }); };
  for (const f of readdirSync(join(D, 'pages')).filter(f => f.endsWith('.md')).sort()) be(lapDarabok(readFileSync(join(D, 'pages', f), 'utf8'), f.slice(0, -3)), `pages/${f}`);
  for (const f of SZOFAJLOK) if (existsSync(join(D, f + '.mjs'))) be(szoDarabok(await import(pathToFileURL(join(D, f + '.mjs')).href), f), f + '.mjs');
  for (const f of HTML) if (existsSync(join(D, f))) m.set(f, { s: readFileSync(join(D, f), 'utf8'), fajl: f });
  if (existsSync(join(D, 'videos'))) for (const f of readdirSync(join(D, 'videos')).filter(f => f.endsWith('.tsv')).sort()) be([...tsvDarabok(readFileSync(join(D, 'videos', f), 'utf8'))].map(([k, s]) => [f === 'clips.tsv' ? k.replace('video ', 'video A') : k, s]), `videos/${f}`);
  return m;
}
const J = (kod, f, alap) => { const p = join(R, 'languages', kod, f); return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : alap; };
const sorok = o => '{\n' + Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n';
/** names of pieces. regi: the English changed; hianyzik: no translation; kezzel: only the translation changed, so somebody corrected it; mindketto: both changed, so it is being translated, or a correction was not recorded in time */
export async function allapot(kod) {
  const E = await darabok(ELSO), F = await darabok(kod), A = J(kod, 'translation.json', {}), v = { regi: [], hianyzik: [], kezzel: [], mindketto: [], felesleg: [] };
  for (const [k, { s }] of E) { const f = F.get(k), a = A[k]; if (!f) { if (!/^(titles|interface)\//.test(k)) v.hianyzik.push(k); continue; } const r = !a || a[0] !== ujj(s); if (r) v.regi.push(k); if (a && a[1] !== ujj(f.s)) (r ? v.mindketto : v.kezzel).push(k); }
  for (const k of F.keys()) if (!E.has(k) && !/^(titles|interface|tuner|rhythm)\b/.test(k)) v.felesleg.push(k);
  return { ...v, E, F, A };
}
// an older version of a piece, found in git by its fingerprint
function regen(kod, fajl, nev, u) {
  if (!fajl || !/^pages|^videos/.test(fajl)) return null; const p = `languages/${kod}/${fajl}`; let l; try { l = execFileSync('git', ['-C', R, 'log', '--follow', '--name-only', '--format=%H', '-n', '200', '--', p], { encoding: 'utf8' }).split('\n').filter(Boolean); } catch { return null; }
  for (let i = 0; i + 1 < l.length; i += 2) { let t; try { t = execFileSync('git', ['-C', R, 'show', `${l[i]}:${l[i + 1]}`], { encoding: 'utf8', maxBuffer: 1e8, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { continue; } const s = (fajl.startsWith('pages') ? lapDarabok(t, fajl.slice(6, -3)) : tsvDarabok(t)).get(nev); if (s !== undefined && ujj(s) === u) return s; } return null;
}
// what changed between two texts, word by word; changes with less than five words between them, in one sentence, are one change, so that never half of a correction is put back: [{ volt, lett, elotte, utana }]
export function elteres(a, b) {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/), n = A.length, m = B.length; if (n * m > 6e7) return [{ volt: a, lett: b, elotte: '', utana: '' }];
  const W = m + 1, t = new Uint16Array((n + 1) * W); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i * W + j] = A[i] === B[j] ? t[(i + 1) * W + j + 1] + 1 : Math.max(t[(i + 1) * W + j], t[i * W + j + 1]);
  const ki = []; let i = 0, j = 0, d = null; const zar = () => { if (d) { d.i2 = i; d.j2 = j; ki.push(d); d = null; } };
  while (i < n || j < m) { if (i < n && j < m && A[i] === B[j]) { let e = 0; while (i + e < n && j + e < m && A[i + e] === B[j + e]) e++; if (d && e < 9 && i + e < n && j + e < m && !/[.!?|\n]/.test(A.slice(i, i + e).join(''))) { i += e; j += e; continue; } zar(); i += e; j += e; } else { d ||= { i1: i, j1: j }; if (j >= m || (i < n && t[(i + 1) * W + j] >= t[i * W + j + 1])) i++; else j++; } } zar();
  return ki.map(({ i1, i2, j1, j2 }) => ({ volt: A.slice(i1, i2).join('').trim(), lett: B.slice(j1, j2).join('').trim(), elotte: A.slice(Math.max(0, i1 - 8), i1).join('').trim(), utana: A.slice(i2, i2 + 8).join('').trim() })).filter(x => x.volt !== x.lett);
}
/** puts one recorded correction into a new text: { s, mi: 'there' | 'done' | 'lost' } */
export function visszatesz(s, { volt, lett, elotte, utana }) {
  const egyszer = x => x && s.split(x).length === 2; if (lett && s.includes(lett) && (!volt || !lett.includes(volt) || s.includes(`${lett}`))) return { s, mi: 'there' };
  if (!lett && volt && !s.includes(volt)) return { s, mi: 'there' };
  for (const [a, b] of [[`${elotte} ${volt} ${utana}`, `${elotte} ${lett} ${utana}`], [`${elotte} ${volt}`, `${elotte} ${lett}`], [`${volt} ${utana}`, `${lett} ${utana}`], [volt, lett]]) if (volt && egyszer(a.trim())) return { s: s.replace(a.trim(), () => b.trim()), mi: 'done' };
  if (!volt && elotte && utana && egyszer(`${elotte} ${utana}`)) return { s: s.replace(`${elotte} ${utana}`, () => `${elotte} ${lett} ${utana}`), mi: 'done' };
  return { s, mi: 'lost' };
}
export const mindenhol = kod => J(kod, 'corrections.json', { mindenhol: [], helyben: [] }).mindenhol.map(x => ({ ...x, r: new RegExp(x.nem, 'g') }));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [kod, mit = 'status', ...tobbi] = process.argv.slice(2); if (!kod || kod === ELSO || !existsSync(join(R, 'languages', kod, 'pages'))) { console.log('node tools/translation.mjs hu [record "why" | work | done | base]'); process.exit(1); }
  const S = await allapot(kod), { E, F, A } = S, nyers = readFileSync, D = join(R, 'languages', kod), J0 = J(kod, 'corrections.json', { mindenhol: [], helyben: [] }), ment = () => writeFileSync(join(D, 'translation.json'), sorok(Object.fromEntries(Object.entries(A).sort(([a], [b]) => a < b ? -1 : 1))));
  const lapja = k => (E.get(k) || F.get(k)).fajl.replace(/^pages\/|\.md$/g, ''), kell = k => !tobbi.length || tobbi.includes(lapja(k)), rovid = l => l.length ? `: ${[...new Set(l.map(lapja))].slice(0, 12).join(', ')}` : '';
  const jmentes = () => writeFileSync(join(D, 'corrections.json'), JSON.stringify(J0, null, 1) + '\n');
  if (mit === 'status') { console.log(`${kod}: ${S.regi.length} pieces older than the English${rovid(S.regi)}\n${S.hianyzik.length} not translated yet${rovid(S.hianyzik)}\n${S.kezzel.length} corrected by hand and not recorded${rovid(S.kezzel)}\n${S.mindketto.length} changed in both languages: being translated, or a correction not recorded yet${rovid(S.mindketto)}\n${S.felesleg.length} no longer in English${rovid(S.felesleg)}\n${J0.helyben.length} recorded corrections and ${J0.mindenhol.length} rules for every page`); }
  else if (mit === 'base') { for (const [k, { s }] of E) if (F.has(k)) A[k] = [ujj(s), ujj(F.get(k).s)]; ment(); console.log(Object.keys(A).length, 'pieces are up to date'); }
  else if (mit === 'record') {
    let n = 0; for (const k of [...S.kezzel, ...S.mindketto]) { const u = regen(kod, F.get(k).fajl, k, A[k][1]); const l = u === null ? [{ volt: '', lett: F.get(k).s, elotte: '', utana: '', egesz: true }] : elteres(u, F.get(k).s); for (const x of l) { J0.helyben.push({ hol: k, ...x, miert: tobbi.join(' '), mikor: new Date().toLocaleDateString('sv') }); n++; console.log(`${k}: “${x.volt.slice(0, 70)}” → “${x.lett.slice(0, 70)}”`); } A[k][1] = ujj(F.get(k).s); }
    jmentes(); ment(); console.log(n, 'corrections recorded'); }
  else if (mit === 'work') {
    if (S.kezzel.length + S.mindketto.length) { console.log(`First record the corrections made by hand: node tools/translation.mjs ${kod} record "why"`); process.exit(1); }
    let t = `# To translate into ${kod}\n\nChange only what the English change asks for, and leave the rest of the translation as it is. Keep markers, (@numbers), links and marks. Keep the corrections listed with a piece.\n\nRules for every page:\n${J0.mindenhol.map(x => `- never \`${x.nem}\`, always \`${x.hanem}\`. ${x.miert || ''}`).join('\n')}\n`, n = 0;
    for (const k of [...S.regi, ...S.hianyzik].filter(kell)) { n++; const e = E.get(k), f = F.get(k), o = A[k] && regen(ELSO, e.fajl, k, A[k][0]), j = J0.helyben.filter(x => x.hol === k); t += `\n\n---\n## ${k}  (languages/${kod}/${(f || e).fajl})\n\n### English now\n${e.s}\n`; if (o) t += `\n### What changed in the English\n${elteres(o, e.s).map(x => `- “${x.volt}” → “${x.lett}”   (after: …${x.elotte.slice(-60)})`).join('\n')}\n`; t += f ? `\n### Translation so far\n${f.s}\n` : '\n### No translation yet\n'; if (j.length) t += `\n### Corrections to keep\n${j.map(x => `- “${x.volt}” → “${x.lett}”${x.miert ? `. ${x.miert}` : ''}`).join('\n')}\n`; }
    mkdirSync(join(R, 'work'), { recursive: true }); writeFileSync(join(R, 'work', `translation-${kod}.md`), t); console.log(`${n} pieces in work/translation-${kod}.md`); }
  else if (mit === 'done') {
    const fajlok = {}; let vissza = 0, elveszett = []; const szoveg = f => fajlok[f] ??= nyers(join(D, f), 'utf8');
    for (const k of [...S.regi, ...S.kezzel].filter((k, i, l) => l.indexOf(k) === i && kell(k) && F.has(k))) { const { s, fajl } = F.get(k); let u = s; for (const j of J0.helyben.filter(x => x.hol === k && !x.elavult)) { const r = visszatesz(u, j); if (r.mi === 'done') { vissza++; u = r.s; console.log(`put back in ${k}: “${j.volt}” → “${j.lett}”`); } else if (r.mi === 'lost') elveszett.push(j); } for (const { r, hanem } of mindenhol(kod)) u = u.replace(r, hanem); if (u !== s) { if (szoveg(fajl).split(s).length !== 2) { console.log('cannot place the text of', k); continue; } fajlok[fajl] = szoveg(fajl).replace(s, () => u); } A[k] = [ujj(E.get(k).s), ujj(u)]; }
    for (const k of E.keys()) if (F.has(k) && !A[k] && kell(k)) A[k] = [ujj(E.get(k).s), ujj(F.get(k).s)]; for (const k of Object.keys(A)) if (!E.has(k) || !F.has(k)) delete A[k];
    for (const [f, t] of Object.entries(fajlok)) writeFileSync(join(D, f), t); ment(); console.log(`${vissza} corrections put back${elveszett.length ? `\nThese no longer fit. Look at the new sentence; if the correction is not needed any more, add "elavult": true to it in corrections.json:\n${elveszett.map(j => `  ${j.hol}: “${j.volt}” → “${j.lett}”`).join('\n')}` : ''}`); }
}
