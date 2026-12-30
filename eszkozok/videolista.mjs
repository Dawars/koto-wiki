// One list out of three sources: the video index (channels), the archive's clips and the lesson tables.
// The kind of a video (lesson, solo, duo ...) is stored in adatok/videok_alap.json, so that it does not depend on the language.
// A row: [code, title(html), channel, category, length in seconds, note(html), youtube id, start, group, notes used]
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { inline, yt, slug } from './md.mjs';

const sec = t => { const p = String(t).trim().split(':').map(Number); return p.some(isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0); };

// the names used on the lesson pages, before the channel's own name
export const CSATORNANEV = { '教育芸術社': 'Hasegawa (教育芸術社)', 'ひとり箏': 'Hitori-goto ひとり箏', '小野正志': 'Ono 小野正志', '麗明佑美香 Yumiko Reimei ~箏（琴）三味線ちゃんねる~Japan koto music': 'Reimei 麗明佑美香', '箏弾き いせきん': 'Iseki 箏弾き いせきん', '宙舞高校箏曲部': 'Chūbu High 宙舞高校箏曲部', '吉崎箏派のお琴三昧': 'Yoshizaki 吉崎箏派のお琴三昧', '桐の音楽院きりのねがくいん': 'Kajigano, Kirinone 桐の音楽院', '島村楽器 ミュージックサロン船堀': 'Shimamura 島村楽器', '全音楽譜出版社': 'Zen-On 全音楽譜出版社', 'おっくん': 'Okkun おっくん', '箏演奏家ー金子さやか': 'Kaneko 金子さやか', '箏で爆音フォルテシモ': 'Bakuon 箏で爆音フォルテシモ', '阿佐美穂芽のほのかな音色CH': 'Asami 阿佐美穂芽', '京都教育大学公式YouTube kyokyochannel': 'Kyoto 京都教育大学', 'いぶくろ聖志': 'Ibukuro いぶくろ聖志' };
export function videolista({ T, alap, F, cimek, youtube, feliratok, CSATORNA, secCh, leckesorok, warn, lap, page }) {
  const notes = s => T.szoveg.h ? s.replace(/(?<![A-Za-z])B(?!♭)/g, 'H') : s;
  const ctx = { url: n => cimek[n], page, jelek: lap('forrasok') + '#jelek', rel: x => x, term: null, warn, blocked: new Set(), id: slug };
  const html = s => s === '–' ? '' : inline(s, ctx), out = [], seen = new Set();
  const hu = {}; for (const c of readdirSync(F).filter(f => /^videok_\w+\.tsv$/.test(f))) for (const l of readFileSync(join(F, c), 'utf8').split('\n')) if (l.trim()) { const v = l.split('\t'); hu[v[0]] = v.slice(1); }
  const add = (kod, cim, csat, kat, h, megj, a, csop, hangok = '') => { const y = yt(a); if (!y) { warn('video without address: ' + kod); return; } seen.add(y.id); out.push([kod, cim, csat, kat, h || (youtube[y.id]?.[1] || 0), megj, y.id, y.t, csop, hangok]); };
  for (const r of alap) {
    const v = hu[r.id]; if (!v || v.length !== r.oszlop.length) { warn(`video ${r.id}: ${v ? v.length : 0} columns, not ${r.oszlop.length}`); continue; }
    const n = +r.sec.split('#')[1], ch = r.cs || CSATORNA[secCh(n)], d = Object.fromEntries(r.oszlop.map((k, i) => [k, v[i].trim()])), hk = notes(r.hangok === '–' ? '' : r.hangok);
    if (d.Recordings !== undefined) {      // one piece, several recordings
      const parts = [...d.Recordings.matchAll(/\[([\d:]+)\]\(@(\d+)\)([^;]*)/g)]; if (!parts.length) warn('no recording in ' + r.id);
      parts.forEach((p, n) => { const t = p[3].trim().replace(/^[,–\s]+/, ''); add(r.id, html(d.Piece), ch, r.kat[n], sec(p[1]), html([d['Composer or arranger'], t].filter(x => x && x !== '–').join('. ')), cimek[+p[2]], r.sec.split('#')[1], hk); });
      continue;
    }
    const cim = d.Video ?? d.Piece, m = cim.match(/^\[((?:[^\[\]]|\[[^\]]*\])*)\]\(@(\d+)\)(.*)$/s); if (!m) { warn('no link in ' + r.id); continue; }
    add(r.id, html(m[1]) + html(m[3]), ch, r.kat[0], sec(r.hossz), html([d.Composer, d.For, d['What it shows'] ?? d.Notes].filter(x => x && x !== '–').join('. ').replace(/\.\. /g, '. ')), cimek[+m[2]], r.sec.split('#')[1], hk);
  }
  // the archive's 99 clips
  for (const l of readFileSync(join(F, 'klippek.tsv'), 'utf8').split('\n')) { if (!l.trim()) continue; const [k, cim, ki, ev, h, a, kat] = l.split('\t'); add('A' + k, html(cim), T.video.archivum, kat, sec(h), html(`${ki}, ${ev}`), cimek[+a], 'klipp'); }
  // lessons that are only in the technique tables; the same channel has the same name in the whole list
  const ujnev = {}; for (const r of alap) if (r.cs && hu[r.id]) { const y = yt(cimek[+(hu[r.id][0].match(/\]\(@(\d+)\)/)?.[1] ?? -1)] || ''); if (y && youtube[y.id]) ujnev[youtube[y.id][0]] = r.cs; }
  const names = {}; let nr = 0;
  for (const [tech, row] of leckesorok) for (const m of row.matchAll(/\[([^\]]*)\]\(@(\d+)\)([^;]*)/g)) { const y = yt(cimek[+m[2]]); if (!y || seen.has(y.id)) { if (y && names[y.id]) names[y.id].tech.add(tech); continue; } if (names[y.id]) { names[y.id].tech.add(tech); continue; } names[y.id] = { ki: m[1], tech: new Set([tech]), a: `https://www.youtube.com/watch?v=${y.id}` }; }
  for (const [id, v] of Object.entries(names)) add('L' + ++nr, html(feliratok[id]?.cim || [...v.tech].join(' · ')), ujnev[youtube[id]?.[0]] || CSATORNANEV[youtube[id]?.[0]] || youtube[id]?.[0] || T.video.masCsatornak, 'lecke', 0, html(v.ki), v.a, 'lecke');
  return out;
}
