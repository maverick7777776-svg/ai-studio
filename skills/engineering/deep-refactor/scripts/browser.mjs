// page.mjs 和 ui.mjs 共用：開瀏覽器、開本機伺服器（文字檔用 gzip 傳，和正式網站一樣）。
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { join, resolve, extname, sep } from 'node:path';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const TEXT = /\.(html|m?js|css|json|svg|txt|glsl|obj)$/;

async function chromiumOf() {
  for (const from of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core']) { try { return createRequire(from)(n).chromium; } catch { /* 換下一個 */ } }
  throw Error('找不到 Playwright');
}
export function serve(root) {
  const zipped = new Map();
  return new Promise(ok => { const s = createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = resolve(join(root, p)); if (f !== root && !f.startsWith(root + sep)) { r.writeHead(403); return r.end(); }
    try {
      const head = { 'content-type': MIME[extname(f).toLowerCase()] ?? 'application/octet-stream' };
      if (TEXT.test(f)) { if (!zipped.has(f)) zipped.set(f, gzipSync(await readFile(f))); r.writeHead(200, { ...head, 'content-encoding': 'gzip' }); return r.end(zipped.get(f)); }
      const b = await readFile(f); r.writeHead(200, head); r.end(b);
    } catch { r.writeHead(404); r.end(); }
  }); s.listen(0, '127.0.0.1', () => ok(s)); });
}
// 有 CHROME_BIN 就用它；沒有先用 Playwright 自己的，再找系統裝的 Chrome。
export async function launch() {
  const chromium = await chromiumOf(), args = ['--enable-unsafe-swiftshader'], bin = process.env.CHROME_BIN;
  if (bin) return chromium.launch({ executablePath: bin, args });
  try { return await chromium.launch({ args }); } catch (e) {
    const found = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
    if (!found) throw e; return chromium.launch({ executablePath: found, args });
  }
}
