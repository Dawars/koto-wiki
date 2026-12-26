// The picture of the card that shows when somebody shares a link: name of the site and the koto drawing of the start page, 1200 × 630.
//   node eszkozok/elonezet.mjs hu      writes nyelvek/hu/images/elonezet.jpg; only on a Mac, whose WebKit draws it
// Run it again when the drawing, the colours or the name of the site change, then build.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kotoRajz } from './rajz.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), kod = process.argv[2];
if (!/^[a-z-]+$/.test(kod || '')) { console.error('which language? node eszkozok/elonezet.mjs hu'); process.exit(1); }
const T = (await import(join(ROOT, 'nyelvek', kod, 'felulet.mjs'))).default, { nev, cim } = T.oldal;
const css = readFileSync(join(ROOT, 'sablon/css/stilus.css'), 'utf8'), rajz = kotoRajz(T, { jatszhato: true }).match(/<svg class="nagy"[\s\S]*?<\/svg>/)[0];
const html = `<!DOCTYPE html><html lang="${kod}"><meta charset="utf-8"><style>${css}
:root { color-scheme: light; } html, body { margin: 0; padding: 0; width: 1200px; height: 630px; overflow: hidden; background: var(--papir); }
.kartya { padding: 46px 40px 0; } .kartya h1 { font: 600 92px/1.1 var(--cim); margin: 0 0 0 28px; color: var(--tinta); } .kartya h1 span { color: var(--piros); margin-right: .12em; }
.kartya p { font: 38px/1.3 var(--szoveg); margin: 6px 0 24px 32px; color: var(--halk); } .kartya svg.nagy { display: block; width: 1120px; height: auto; } .kartya svg.kicsi { display: none; }
</style><div class="kartya"><h1><span lang="ja">箏</span>${nev}</h1><p>${cim.startsWith(nev + ': ') ? cim[nev.length + 2].toUpperCase() + cim.slice(nev.length + 3) : cim}</p><div class="koto-rajz">${rajz}</div></div></html>`;
const swift = `import WebKit
class Rajzolo: NSObject, WKNavigationDelegate {
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) { DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
    let c = WKSnapshotConfiguration(); c.snapshotWidth = 1200
    w.takeSnapshot(with: c) { kep, hiba in
      guard let kep, let ki = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: 1200, pixelsHigh: 630, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0) else { print(hiba as Any); exit(1) }
      NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: ki); kep.draw(in: NSRect(x: 0, y: 0, width: 1200, height: 630)); NSGraphicsContext.current?.flushGraphics()
      try! ki.representation(using: .jpeg, properties: [.compressionFactor: 0.88])!.write(to: URL(fileURLWithPath: CommandLine.arguments[2])); exit(0) } } }
}
let app = NSApplication.shared; app.setActivationPolicy(.prohibited); app.appearance = NSAppearance(named: .aqua)      // light, also when the Mac is dark
let w = WKWebView(frame: NSRect(x: 0, y: 0, width: 1200, height: 630)), r = Rajzolo(); w.navigationDelegate = r
w.loadHTMLString(try! String(contentsOfFile: CommandLine.arguments[1], encoding: .utf8), baseURL: nil)
DispatchQueue.main.asyncAfter(deadline: .now() + 20) { print("WebKit did not answer"); exit(1) }
app.run()
`;
const tmp = mkdtempSync(join(tmpdir(), 'elonezet-')), ki = join(ROOT, 'nyelvek', kod, 'images/elonezet.jpg');
try {
  writeFileSync(join(tmp, 'kartya.html'), html); writeFileSync(join(tmp, 'rajzolo.swift'), swift); mkdirSync(dirname(ki), { recursive: true });
  execFileSync('swift', [join(tmp, 'rajzolo.swift'), join(tmp, 'kartya.html'), ki], { stdio: 'inherit' }); console.log(ki);
} finally { rmSync(tmp, { recursive: true, force: true }); }
