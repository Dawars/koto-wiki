// Shows the built site on this computer under a subpath, as GitHub Pages does: node szolgal.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = join(dirname(fileURLToPath(import.meta.url)), 'docs'), port = +process.argv[2] || 8171, base = '/koto-wiki/';
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.vtt': 'text/vtt; charset=utf-8', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (!p.startsWith(base)) { r.writeHead(302, { Location: base }); return r.end(); }
  p = normalize(p.slice(base.length) || 'index.html'); if (p === '.') p = 'index.html'; if (p.endsWith('/')) p += 'index.html';
  if (!extname(p)) try { await stat(join(D, p + '.html')); p += '.html'; } catch {}      // GitHub Pages finds tuner.html under /tuner
  const send = async (f, c) => { const b = await readFile(f), h = { 'Content-Type': T[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' }, m = c === 200 && /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
    if (m && (m[1] || m[2])) { const a = m[1] ? +m[1] : Math.max(0, b.length - m[2]), z = m[1] && m[2] ? Math.min(+m[2], b.length - 1) : b.length - 1; if (a > z) { r.writeHead(416, { 'Content-Range': `bytes */${b.length}` }); return r.end(); } r.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${z}/${b.length}`, 'Content-Length': z - a + 1 }); return r.end(b.subarray(a, z + 1)); }      // a part of a file, as GitHub Pages gives it: films and sounds can only jump with this
    r.writeHead(c, { ...h, 'Content-Length': b.length }); r.end(b); };
  try { if (p.startsWith('..')) throw 0; if ((await stat(join(D, p))).isDirectory()) { r.writeHead(301, { Location: base + p + '/' }); return r.end(); } await send(join(D, p), 200); } catch { try { await send(join(D, '404.html'), 404); } catch { r.writeHead(404); r.end(); } }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${base}`));
