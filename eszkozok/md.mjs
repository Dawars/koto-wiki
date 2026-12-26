// A small Markdown to HTML converter for this site. It knows only what our pages use:
// headings, paragraphs, lists (one level inside another), tables, quotes, code blocks, pictures, bold, italics, links, source marks.
export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const plain = s => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[\[[^\]]*\]\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*|\*|`/g, '').replace(/\\\|/g, '|').trim();
const accents = { á: 'a', é: 'e', í: 'i', ó: 'o', ö: 'o', ő: 'o', ú: 'u', ü: 'u', ű: 'u', ā: 'a', ī: 'i', ū: 'u', ē: 'e', ō: 'o', ô: 'o' };
export const fold = s => s.toLowerCase().replace(/[áéíóöőúüűāīūēōô]/g, c => accents[c]);
export const slug = s => fold(plain(s)).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'resz';

// the words of the language being built, from nyelvek/<code>/felulet.mjs
let T, MARKS, markRe;
export const nyelv = felulet => { T = felulet; MARKS = { ...T.jelek, ...T.szojelek }; markRe = new RegExp(`\\[((?:P|M|V|W|K|A|T|B|D|N|O|J)(?:, [^\\]\\[]{1,40})?|${Object.keys(T.szojelek).join('|')})\\]`); };
const markHtml = (m, href, ctx) => {
  const key = m.length > 1 && /^[A-Z],/.test(m) ? m[0] : m, t = MARKS[key] || '';
  const cls = 'jel' + (/^[A-Z]/.test(key) ? ' j-' + key.toLowerCase() : ' j-szo');
  return href ? `<a class="${cls}" href="${esc(href)}" rel="noopener" title="${esc(t)}: ${esc(host(href))}">${esc(m)}</a>`
    : `<a class="${cls}" href="${ctx.jelek}" title="${esc(t)}">${esc(m)}</a>`;
};
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
export const yt = u => { const m = u.match(/youtu(?:\.be\/|be\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/); if (!m) return null; const t = u.match(/[?&]t=(\d+)/); return { id: m[1], t: t ? +t[1] : 0 }; };

/** ctx: { url(code) → address, page(link) → href or null, rel(path), term(text) → {href,title} or null, warn(msg), blocked:Set } */
export function inline(s, ctx) {
  const hold = [], put = h => `\u0001${hold.push(h) - 1}\u0002`;
  s = s.replace(/`([^`]+)`/g, (_, c) => put(`<code>${esc(c)}</code>`));
  s = s.replace(/!\[([^\]]*)\]\(([^)]*)\)/g, (_, a, u) => put(`<img src="${esc(ctx.rel(u))}" alt="${esc(a)}" loading="lazy">`));
  // a mark that is a link: [[W]](@12), [[B]](page.md#x)
  s = s.replace(/\[\[([^\]]+)\]\]\(([^)\s]+(?:\([^)]*\))?[^)]*)\)/g, (_, m, u) => put(link(m, u, ctx, true)));
  s = s.replace(/\[((?:[^\[\]]|\[[^\]]*\])*)\]\(((?:[^()\s]|\([^)]*\))+)\)/g, (_, l, u) => put(link(l, u, ctx, false)));
  s = s.replace(new RegExp(markRe, 'g'), (_, m) => put(markHtml(m, null, ctx)));
  s = esc(s).replace(/&lt;br&gt;/g, '<br>').replace(/&amp;(nbsp|shy);/g, '&$1;');
  s = s.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\s](?:[^*]*[^*\s])?)\*(?!\*)/g, (_, a, b) => a + em(b, ctx)).replace(/\*([^*\s][^*]*)\*/g, (_, b) => em(b, ctx));
  s = s.replace(/\\([|*_])/g, '$1');
  for (let i = 0; i < 4 && s.includes('\u0001'); i++) s = s.replace(/\u0001(\d+)\u0002/g, (_, n) => hold[+n]);
  return s;
}
const em = (b, ctx) => { const t = ctx.term && !/\u0001/.test(b) ? ctx.term(b) : null; return t ? `<a class="szo" href="${t.href}" title="${esc(t.title)}"><em>${b}</em></a>` : `<em>${b}</em>`; };
function link(label, u, ctx, mark) {
  const inner = { ...ctx, term: null };
  if (u.startsWith('@')) {
    const a = ctx.url(+u.slice(1)); if (!a) { ctx.warn('unknown address ' + u); return esc(label); }
    if (mark || (/^(?:P|W|B)(?:, .*)?$/.test(label) && !yt(a))) return markHtml(label, a, ctx);
    const y = yt(a);
    if (y) return `<a class="yt${ctx.blocked.has(y.id) ? ' csak' : ''}" href="${esc(a)}" data-v="${y.id}"${y.t ? ` data-t="${y.t}"` : ''} rel="noopener">${inline(label, inner)}</a>`;
    return `<a class="ki" href="${esc(a)}" rel="noopener">${inline(label, inner)}</a>`;
  }
  if (/^https?:/.test(u)) return `<a class="ki" href="${esc(u)}" rel="noopener">${inline(label, inner)}</a>`;
  const h = ctx.page(u); if (!h) { ctx.warn('page link without target: ' + u); return inline(label, inner); }
  return mark ? `<a class="jel j-b" href="${esc(h)}">${esc(label)}</a>` : `<a href="${esc(h)}">${inline(label, inner)}</a>`;
}
const cells = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim());
export function block(md, ctx, base = 2) {
  const L = md.replace(/\r/g, '').split('\n'), out = []; let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (!l.trim() || /^<!--.*-->$/.test(l.trim())) { i++; continue; }
    if (l.startsWith('```')) { const b = []; i++; while (i < L.length && !L[i].startsWith('```')) b.push(L[i++]); i++; out.push(`<div class="fa" tabindex="0" role="group" aria-label="${esc(T.szoveg.csaladfa)}"><pre>${esc(b.join('\n'))}</pre></div>`); continue; }
    const h = l.match(/^(#{1,5}) (.*)$/); if (h) { const n = Math.min(6, Math.max(2, h[1].length + (base - 2))); out.push(`<h${n} id="${ctx.id(h[2])}">${inline(h[2], { ...ctx, term: null })}</h${n}>`); i++; continue; }
    if (l.startsWith('|') && /^\|[\s:|-]+\|?$/.test((L[i + 1] || '').trim())) { const head = cells(l), rows = []; i += 2; while (i < L.length && L[i].startsWith('|')) rows.push(cells(L[i++])); out.push(table(head, rows, ctx)); continue; }
    if (l.startsWith('>')) { const b = []; while (i < L.length && L[i].startsWith('>')) b.push(L[i++].replace(/^> ?/, '')); out.push(`<blockquote>${block(b.join('\n'), ctx, base)}</blockquote>`); continue; }
    if (/^\s*(?:[-*]|\d+\.) /.test(l)) { const b = []; while (i < L.length && (/^\s*(?:[-*]|\d+\.) /.test(L[i]) || /^\s{2,}\S/.test(L[i]))) b.push(L[i++]); out.push(list(b, ctx)); continue; }
    const p = []; while (i < L.length && L[i].trim() && !/^(#{1,5} |\||>|```|\s*(?:[-*]|\d+\.) )/.test(L[i])) p.push(L[i++]); if (!p.length) { p.push(L[i++]); }
    const t = p.join(' '), short = T.szoveg.roviden.test(t);
    out.push(`<p${short ? ' class="roviden"' : ''}>${inline(t, ctx)}</p>`);
  }
  return out.join('\n');
}
function list(b, ctx) {
  const ord = /^\s*\d+\. /.test(b[0]), items = []; const ind = b[0].match(/^\s*/)[0].length;
  for (const l of b) { const m = l.match(/^(\s*)(?:[-*]|\d+\.) (.*)$/); if (m && m[1].length <= ind + 1) items.push([m[2]]); else items[items.length - 1].push(l); }
  const li = items.map(([t, ...sub]) => { const s = sub.filter(x => /^\s*(?:[-*]|\d+\.) /.test(x)); return `<li>${inline(t + (s.length ? '' : ' ' + sub.join(' ')), ctx).trim()}${s.length ? list(s, ctx) : ''}</li>`; });
  return ord ? `<ol>${li.join('')}</ol>` : `<ul>${li.join('')}</ul>`;
}
const chips = (c, ctx) => c === '–' || !c ? '' : `<span class="kik">${inline(c, ctx).replace(/<\/a>, (?=<a)/g, '</a> ')}</span>`;
function table(head, rows, ctx) {
  // "advice | who says it": a list with the lessons under each point reads better than a table, above all on a phone
  if (head.length === 2 && T.szoveg.kiMondja.test(plain(head[1]))) return `<ul class="tanacs">${rows.map(r => `<li><span>${inline(r[0], ctx)}</span>${chips(r[1] || '', ctx)}</li>`).join('')}</ul>`;
  const strings = head.map(plain).filter(h => /^(?:[1-9]|1[0-3]|斗|為|巾)$/.test(h)).length >= 12;      // a tuning table
  const wide = head.length > 4;
  const th = head.map(c => `<th scope="col">${inline(c, ctx)}</th>`).join('');
  const tr = rows.map(r => {
    const play = strings ? tuning(head, r) : null;
    return `<tr>${head.map((_, k) => `<td data-c="${esc(plain(head[k]))}">${inline(r[k] ?? '', ctx)}${k === 0 && play ? ` <button class="szol" type="button" data-hang="${play}" aria-label="${esc(T.szoveg.meghallgatom)}: ${esc(plain(r[0]))}">▶&#xFE0E;</button>` : ''}</td>`).join('')}</tr>`;
  }).join('');
  return `<div class="tabla${wide ? ' szeles' : ''}${strings ? ' hangolas' : ''}${!wide && head.length > 2 ? ' kartya' : ''}" tabindex="0" role="region" aria-label="${esc(T.szoveg.tablazat)}"><table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
}
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 };
function tuning(head, r) {
  const n = []; head.forEach((h, k) => { if (!/^(?:[1-9]|1[0-3]|斗|為|巾)$/.test(plain(h))) return; const m = plain(r[k] || '').match(/^([A-H])([♭♯]?)(\d)(?:\s*([+−-])\s*(\d+))?/); if (m) { let s = m[1] === 'B' ? 11 : STEP[m[1]]; s += m[2] === '♭' ? -1 : m[2] === '♯' ? 1 : 0; n.push(((+m[3] + 1) * 12 + s + (m[5] ? (m[4] === '+' ? 1 : -1) * m[5] / 100 : 0)).toFixed(2).replace(/\.?0+$/, '')); } });
  return n.length >= 12 ? n.join(' ') : null;
}
