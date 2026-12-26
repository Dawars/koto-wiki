// Cuts the English source pages into numbered sections and replaces every web address by a short code (@12), so that translating cannot damage a link.
// node darabol.mjs <folder with the English .md files> <output folder>
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const [src, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const urls = [], byUrl = new Map(), sections = {}, manifest = {};
const code = u => { if (!byUrl.has(u)) { byUrl.set(u, urls.length); urls.push(u); } return '@' + byUrl.get(u); };
const slug = h => h.replace(/^#+ /, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replace(/ /g, '-');
for (const f of readdirSync(src).filter(f => f.endsWith('.md')).sort()) {
  const raw = readFileSync(join(src, f), 'utf8');
  manifest[f] = createHash('sha256').update(raw).digest('hex');
  const name = f.replace('.md', '');
  // an address may hold one pair of brackets, as in Wikipedia
  const text = raw.replace(/\]\(<?(https?:\/\/(?:[^()\s]|\([^()\s]*\))+)>?\)/g, (_, u) => `](${code(u)})`).replace(/<(https?:\/\/[^>\s]+)>/g, (_, u) => `<${code(u)}>`);
  const parts = text.split(/^(?=#{1,4} )/m);
  let n = 0, res = '';
  for (const p of parts) {
    if (!p.trim()) continue;
    const id = `${name}#${String(n).padStart(2, '0')}`, head = p.split('\n')[0];
    sections[id] = { head, anchor: slug(head), words: p.split(/\s+/).length };
    res += `<!-- ${id} -->\n${p.trimEnd()}\n\n`;
    n++;
  }
  writeFileSync(join(out, name + '.md'), res);
}
writeFileSync(join(out, 'urls.json'), JSON.stringify(urls, null, 0));
writeFileSync(join(out, 'sections.json'), JSON.stringify(sections, null, 1));
writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log(urls.length, 'addresses,', Object.keys(sections).length, 'sections');
