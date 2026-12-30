// Compares a translation with the English, section by section: links, page links, source marks, numbers, table shape.
// node tools/compare-translation.mjs hu [page, for example thumb]
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const [kod = 'hu', only] = process.argv.slice(2), P = k => join(dirname(fileURLToPath(import.meta.url)), '..', 'languages', k, 'pages'), src = P('en'), out = P(kod);
export const cut = t => { const m = new Map(); let id = null; for (const l of t.split('\n')) { const x = l.match(/^<!-- (\S+#\d+) -->$/); if (x) { id = x[1]; m.set(id, ''); } else if (id) m.set(id, m.get(id) + l + '\n'); } return m; };
const count = (t, re, f = x => x[0]) => { const c = {}; for (const x of t.matchAll(re)) { const k = f(x); c[k] = (c[k] || 0) + 1; } return c; };
const diff = (a, b) => { const r = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if ((a[k] || 0) !== (b[k] || 0)) r.push(`${k} (${a[k] || 0}→${b[k] || 0})`); return r; };
const marks = t => count(t.replace(/\[(single view|egy kamera)\]/g, '[1v]').replace(/\[(multi-view|több kamera)\]/g, '[mv]').replace(/\[(sound|hang)\]/g, '[snd]').replace(/\[(score|kotta)\]/g, '[sco]'), /\[(P|M|V|W|K|A|T|B|D|N|O|J|1v|mv|snd|sco)[,\]]/g, x => x[1]);
const nums = t => count(t.replace(/\(@\d+\)/g, '').replace(/\]\([^)]*\)/g, ']').replace(/(\d)[   ,](\d{3})\b/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2'), /\d+(?:\.\d+)?(?::\d\d)?/g);
let bad = 0;
for (const f of readdirSync(src).filter(f => f.endsWith('.md') && (!only || f === only + '.md'))) {
  if (!existsSync(join(out, f))) { console.log('MISSING FILE', f); bad++; continue; }
  const a = cut(readFileSync(join(src, f), 'utf8')), b = cut(readFileSync(join(out, f), 'utf8'));
  for (const [id, s] of a) {
    const h = b.get(id), p = [];
    if (h === undefined) { console.log(id, 'MISSING SECTION'); bad++; continue; }
    const L = diff(count(s, /\(@\d+\)/g), count(h, /\(@\d+\)/g)); if (L.length) p.push('LINKS ' + L.join(' '));
    const pg = t => count(t.split('\n').filter(l => !/$^/.test(l)).join('\n'), /\]\(([\w-]+\.md(?:#[^)]*)?|#[^)]+)\)/g, x => x[1]);
    const I = diff(pg(s), pg(h)); if (I.length) p.push('PAGE LINKS ' + I.join(' '));
    const M = diff(marks(s), marks(h)); if (M.length) p.push('MARKS ' + M.join(' '));
    const rows = t => t.split('\n').filter(l => l.startsWith('|')).map(l => l.replace(/\\\|/g, '').split('|').length);
    if (rows(s).join() !== rows(h).join()) p.push(`TABLE rows ${rows(s).length}→${rows(h).length} or columns differ`);
    const N = diff(nums(s), nums(h)).filter(x => !/\(0→/.test(x)); if (N.length) p.push('numbers? ' + N.join(' '));
    if (!id.startsWith('forms') && /(?<![\p{L}–-])B\d?(?![♭\p{L}\p{N}′’'”:])/u.test(h.replace(/\[B[\],]/g, '').replace(/\[\[B\]\]/g, ''))) p.push('bare B? ' + (h.match(/.{15}(?<![\p{L}–-])B\d?(?![♭\p{L}\p{N}′’'”:]).{10}/gu) || []).slice(0, 4).join(' / '));
    if (p.length) { bad++; console.log(id + '\n   ' + p.join('\n   ')); }
  }
  for (const id of b.keys()) if (!a.has(id)) { console.log(id, 'NOT IN SOURCE'); bad++; }
}
console.log(bad ? bad + ' sections to look at' : 'all sections agree');
