// Shows the built site on this computer under a subpath, as GitHub Pages does: node szolgal.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, normalize, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = join(dirname(fileURLToPath(import.meta.url)), 'docs'), port = +process.argv[2] || 8171, base = '/koto-wiki/';
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.vtt': 'text/vtt; charset=utf-8', '.mp3': 'audio/mpeg' };
createServer(async (q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (!p.startsWith(base)) { r.writeHead(302, { Location: base }); return r.end(); }
  p = normalize(p.slice(base.length) || 'index.html'); if (p === '.') p = 'index.html'; if (p.endsWith('/')) p += 'index.html';
  const send = async (f, c) => { const b = await readFile(f); r.writeHead(c, { 'Content-Type': T[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(b); };
  try { if (p.startsWith('..')) throw 0; if ((await stat(join(D, p))).isDirectory()) { r.writeHead(301, { Location: base + p + '/' }); return r.end(); } await send(join(D, p), 200); } catch { try { await send(join(D, '404.html'), 404); } catch { r.writeHead(404); r.end(); } }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}${base}`));
