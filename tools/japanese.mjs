// The Japanese characters beside a name or a term at its first place on every page, from data/japanese.tsv. It works on the finished HTML of <main>, so it knows what really comes first:
// the title, the box with the signs, the film, the summary, then the text. In running text they stand in brackets, in tables and headings without, as in the author's book.
// Characters that are in the text already stay; in running text they get brackets too. Lists of links, buttons and the chips "who says it" are left alone.
//   node tools/japanese.mjs [en]    lists the words in italics that have no characters anywhere on their page
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'), HAN = '\\u3040-\\u30ff\\u3400-\\u9fff々〆〇', RUN = `[${HAN}][${HAN}ー・ヶ!]*`;
const re = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const lista = () => readFileSync(join(R, 'data/japanese.tsv'), 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#').map(l => { const [a, jp, f, hol = ''] = l.split('\t'); return { alak: a.split('|'), jp, f, hol: hol.replace(/^!/, '').split(',').filter(Boolean), nem: hol[0] === '!' }; });
const SZAVAK = lista().flatMap(e => e.alak.map(a => ({ e, a, r: new RegExp(`(?<![\\p{L}\\p{N}’'-])${(e.f === 't' || e.f === 'T') ? `[${a[0].toUpperCase()}${a[0].toLowerCase()}]${re(a.slice(1))}` : re(a)}(?![\\p{L}\\p{N}]|[-’'](?!s(?![\\p{L}]))\\p{L})`, 'gu') }))).sort((x, y) => y.a.length - x.a.length);
const KIHAGY = /^<(nav|svg|button|script|style|pre|select|form|dl|aside|video)\b|class="(?:[^"]* )?(?:kik|toc|morzsa|chipek|jgombok|filmek|filmgombok|gomb|enekelt|nyelvek)(?: [^"]*)?"/;
const BLOKK = /^<\/?(p|li|ul|ol|div|section|h[1-6]|table|tr|thead|tbody|figcaption|figure|details|summary|blockquote|dt|dd|small|br)\b/, URES = /^<(br|img|input|meta|link|hr|col|source)\b|\/>$/;
export function kanjik(html, cim) {
  const T = html.split(/(<[^>]*>)/); let s = ''; const db = [], v = [];      // db: one entry for every piece of text; v: the open elements
  for (let i = 0; i < T.length; i++) {
    if (i % 2) { const t = T[i]; if (/^<(td|th)\b/.test(t)) s += '\t'; else if (BLOKK.test(t)) s += '\n';
      if (/^<\//.test(t)) v.pop(); else if (!URES.test(t) && t[1] !== '!') { const n = t.match(/^<([\w-]+)/)[1], sz = v[v.length - 1] || {}; v.push({ n, ki: sz.ki || KIHAGY.test(t), em: sz.em || n === 'em', jp: /class="jp"/.test(t), yt: sz.yt || /^<a class="yt/.test(t), csupasz: sz.csupasz || /^(td|th|h[1-6]|summary|b)$/.test(n) }); if (v[v.length - 1].ki && !sz.ki) s += '\u0003'; } continue; }
    const c = v[v.length - 1] || {}; if (!T[i]) continue; const szo = T[i].replace(/&(\w+|#\d+);/g, m => '\u0004'.repeat(m.length)); if (c.ki) { continue; } if (c.jp) s += '\u0005'; db.push({ i, a: s.length, z: s.length + szo.length, em: !!c.em, yt: !!c.yt, csupasz: !!c.csupasz }); s += szo;
  }
  const hol = p => db.find(d => p >= d.a && p < d.z), zarojelben = p => { let n = 0; for (let k = p - 1; k >= 0 && s[k] !== '\n' && s[k] !== '\t'; k--) { if (s[k] === ')') n--; else if (s[k] === '(' && ++n > 0) return true; } return false; };
  // every place of every word, the longer ones first; on a link to a video only the name of a piece counts, not the teacher
  const foglalt = [], elso = new Map();
  for (const { e, r } of SZAVAK) { if (e.hol.length && e.hol.includes(cim) === e.nem) continue; for (const m of s.matchAll(r)) { const a = m.index, z = a + m[0].length; if (foglalt.some(([x, y]) => a < y && z > x)) continue; const d = hol(a); if (!d || d !== hol(z - 1)) continue; if ((e.f === 't' || e.f === 'm' || d.yt) && !d.em) continue; foglalt.push([a, z]); (elso.get(e) || elso.set(e, []).get(e)).push([a, z, d]); } }
  const be = [], vanMar = [], kozos = (x, y) => [...x].some(c => y.includes(c) && /[\u3400-\u9fff\u30a0-\u30ff\u3040-\u309f]/.test(c)), utan = new RegExp(`^(?:[’']s)?[”"\\]]?,?[ \\t]?[(（]?[ \\t]*(${RUN})`), elott = new RegExp(`(${RUN})[”"]?[,:]?[ \\t]?[(（]?[ \\t]*$`);
  for (const [e, h] of [...elso].map(([e, h]) => [e, h.sort((x, y) => x[0] - y[0])]).sort((x, y) => x[1][0][0] - y[1][0][0])) {
    if (vanMar.some(j => j.includes(e.jp))) continue; const elso = h.find(([a]) => !/^[^\n]*\u0005/.test(s.slice(s.lastIndexOf('\n', a) + 1))); if (!elso) continue; const [a, z, d] = elso; vanMar.push(e.jp);
    // (a title that has its characters already, \u0005, gets no more)
    const u = s.slice(z, z + 40).match(utan), l = s.slice(Math.max(0, a - 40), a).match(elott); if ((u && kozos(u[1], e.jp)) || (l && kozos(l[1], e.jp)) || s.slice(s.lastIndexOf('\n', a) + 1, (s.indexOf('\n', z) + 1 || s.length + 1) - 1).includes(e.jp)) continue;      // they are there, beside it or in the same line
    let p = z; const birt = s.slice(z).match(/^(?:\u0004{5}|[’'])s(?![A-Za-z])/); if (birt && z + birt[0].length <= d.z) p = z + birt[0].length;
    be.push([p, d, d.csupasz || zarojelben(a) || /^[^\S\n\t]*\(/.test(s.slice(p, p + 3)) ? ` ${e.jp}` : ` (${e.jp})`]);
  }
  // characters that were in the text without brackets: *kin* 巾, Sawai Tadao 沢井忠夫
  const zar = []; for (const m of s.matchAll(new RegExp(`(?<=[\\p{L}!.] )${RUN}(?: [\\u3400-\\u9fff]{1,4}(?![${HAN}]))?`, 'gu'))) { const a = m.index, d = hol(a), w = hol(a - 2); if (!d || !w || d.csupasz || zarojelben(a)) continue; const elo = s.slice(Math.max(0, a - 30), a - 1).match(/([\p{L}’'-]+[!.]?)$/u)?.[1] || ''; if (!(w.em && (!d.em || d === w)) && !(m[0].length > 1 && /^\p{Lu}|[āīūēōĀĪŪĒŌ]/u.test(elo))) continue; if (/^[^\S\n\t]*\(/.test(s.slice(a + m[0].length, a + m[0].length + 3)) || hol(a + m[0].length - 1) !== d) continue; zar.push([a, d, '('], [a + m[0].length, d, ')']); }
  // into the HTML, from the end; a word in italics gets its characters after the italics and after the link to the glossary
  const irni = new Map(); for (const [p, d, mit] of [...be, ...zar]) { if (p === d.z && mit !== '(' && mit !== ')') { let k = d.i; while (/^<\/(em|strong)>$/.test(T[k + 1]) && T[k + 2] !== undefined) { k += 2; if (T[k]) break; } if (T[k + 1] === '</a>' && !T[k] && /<a class="szo"/.test(T.slice(Math.max(0, d.i - 4), d.i).join(''))) k += 2; if (k !== d.i) { (irni.get(k) || irni.set(k, []).get(k)).push([0, mit]); continue; } } (irni.get(d.i) || irni.set(d.i, []).get(d.i)).push([p - d.a, mit]); }
  for (const [k, l] of irni) for (const [p, mit] of l.sort((x, y) => y[0] - x[0])) T[k] = T[k].slice(0, p) + mit + T[k].slice(p);
  return T.join('');
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const k = process.argv[2] || 'en', D = join(R, 'docs', k), hiany = {}; for (const f of readdirSync(D).filter(f => f.endsWith('.html'))) { const h = (readFileSync(join(D, f), 'utf8').match(/<main[\s\S]*<\/main>/) || [''])[0].replace(/<(nav|svg|dl)[\s\S]*?<\/\1>/g, ''); for (const [, w] of h.matchAll(/<em>([^<]{3,40})<\/em>/g)) { if (!/[āīūēōĀĪŪĒŌ]|[aeiou]$/i.test(w) || /[\u3040-\u9fff]/.test(w)) continue; const t = h.replace(/<[^>]+>/g, ''), i = [...t.matchAll(new RegExp(re(w), 'g'))].some(m => /[\u3040-\u9fff]/.test(t.slice(Math.max(0, m.index - 14), m.index + w.length + 14))); if (!i) (hiany[w] ||= new Set()).add(f.slice(0, -5)); } }
  for (const [w, s] of Object.entries(hiany).sort((a, b) => b[1].size - a[1].size)) console.log(w, '|', [...s].slice(0, 4).join(', '));
}
