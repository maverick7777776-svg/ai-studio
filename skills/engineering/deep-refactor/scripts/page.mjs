#!/usr/bin/env node
// 量網頁：傳輸量、請求數、載入時間、記憶體；有 3D 的再量每格 draw calls、三角形、貼圖。
//   node page.mjs --root dashboard --path /office3d.html [--phone] [--runs 3] [--ready "window.__ready===true"] [--settle 3000] [--json 現在.json] [--compare 之前.json]
//   node page.mjs --url http://127.0.0.1:8788/        量已經跑起來的網站（--root 會自己開一個有 gzip 的本機伺服器）
// 雲端沒有 GPU：載入時間和幀數只能同一台機器新舊相比；傳輸量、請求數、draw calls、三角形是準的。
// 要 Playwright（或 playwright-core 加 CHROME_BIN）。
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { join, resolve, extname, sep } from 'node:path';

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.wasm': 'application/wasm', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const TEXT = /\.(html|m?js|css|json|svg|txt|glsl|obj)$/;

async function chromiumOf() {
  for (const from of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core']) { try { return createRequire(from)(n).chromium; } catch { /* 換下一個 */ } }
  throw Error('找不到 Playwright');
}
function serve(root) {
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
// 在頁面最前面掛勾：每一格數 draw calls 和三角形；貼圖用建立和刪除的差。
const HOOK = () => {
  const S = window.__pageMetrics = { gl: false, frames: [], calls: 0, tris: 0, textures: 0, long: 0 };
  for (const G of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!G) continue; const P = G.prototype;
    const wrap = (name, count) => { const old = P[name]; if (old) P[name] = function (...a) { S.gl = true; const [n, inst] = count(a); S.calls++; if (a[0] === 4) S.tris += n / 3 * inst; else if (a[0] === 5 || a[0] === 6) S.tris += Math.max(0, n - 2) * inst; return old.apply(this, a); }; };
    wrap('drawArrays', a => [a[2], 1]); wrap('drawElements', a => [a[1], 1]); wrap('drawArraysInstanced', a => [a[2], a[3]]); wrap('drawElementsInstanced', a => [a[1], a[4]]);
    const mk = P.createTexture, rm = P.deleteTexture; P.createTexture = function () { S.textures++; return mk.call(this); }; P.deleteTexture = function (t) { if (t) S.textures--; return rm.call(this, t); };
  }
  const tick = () => { if (S.calls) S.frames.push([S.calls, S.tris]); S.calls = S.tris = 0; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) S.long += e.duration; }).observe({ type: 'longtask', buffered: true }); } catch { /* 瀏覽器不支援就不量 */ }
};
const median = a => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };

const browser = await (await chromiumOf()).launch({ executablePath: process.env.CHROME_BIN || undefined, args: ['--enable-unsafe-swiftshader'] });
const site = opt('url') ? null : await serve(resolve(opt('root', '.'))), url = opt('url') ?? `http://127.0.0.1:${site.address().port}${opt('path', '/')}`;
const rows = [], kinds = {}, errors = new Set();
try {
  for (let i = 0; i < Number(opt('runs', 3)); i++) {
    const ctx = await browser.newContext(args.includes('--phone') ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), type = new Map(); let bytes = 0, requests = 0;
    await cdp.send('Network.enable'); await cdp.send('Performance.enable'); await page.addInitScript(HOOK);
    cdp.on('Network.responseReceived', e => { type.set(e.requestId, e.type); requests++; if (e.response.status >= 400) errors.add(`${e.response.status} ${e.response.url.replace(/^https?:\/\/[^/]+/, '')}`); });
    cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; if (!i) { const t = type.get(e.requestId) ?? '其他'; kinds[t] = (kinds[t] ?? 0) + e.encodedDataLength; } });
    page.on('pageerror', e => errors.add(String(e).slice(0, 200)));
    await page.goto(url, { waitUntil: 'load', timeout: 180000 });
    let ready = null; if (opt('ready')) { await page.waitForFunction(opt('ready'), null, { timeout: 180000 }); ready = await page.evaluate(() => performance.now()); }
    await page.waitForTimeout(Number(opt('settle', 3000)));
    await cdp.send('HeapProfiler.collectGarbage');
    const heap = (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name === 'JSHeapUsedSize').value;
    const m = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0], S = window.__pageMetrics, fcp = performance.getEntriesByName('first-contentful-paint')[0]; const last = S.frames.slice(-20); return { dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd, fcp: fcp?.startTime ?? null, long: S.long, gl: S.gl, calls: last.map(x => x[0]), tris: last.map(x => x[1]), textures: S.textures }; });
    rows.push({ 傳輸KB: bytes / 1024, 請求數: requests, 首次畫面ms: m.fcp, DOM完成ms: m.dcl, 載入完成ms: m.load, ...(ready == null ? {} : { 可以用ms: ready }), 卡住主執行緒ms: m.long, 記憶體MB: heap / 1048576, ...(m.gl ? { 每格drawCalls: median(m.calls), 每格三角形: median(m.tris), 貼圖數: m.textures } : {}) });
    await ctx.close();
  }
} finally { await browser.close(); site?.close(); }
const now = Object.fromEntries(Object.keys(rows[0]).map(k => [k, median(rows.map(r => r[k]))]).map(([k, v]) => [k, v == null ? null : +v.toFixed(1)]));
const old = opt('compare') ? JSON.parse(await readFile(opt('compare'), 'utf8')).metrics : null;
console.log(`${opt('path', url)}　${args.includes('--phone') ? '手機' : '電腦'}，${rows.length} 次取中位數`);
for (const [k, v] of Object.entries(now)) console.log(`  ${k}：${old?.[k] != null && v != null ? `${old[k]} → ${v}（${old[k] ? `${v > old[k] ? '+' : ''}${((v / old[k] - 1) * 100).toFixed(1)}%` : '原本是 0'}）` : v ?? '量不到'}`);
console.log('  傳輸量分類（KB）：' + Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)}`).join('、'));
if (errors.size) console.log(`  頁面錯誤 ${errors.size} 個：${[...errors].slice(0, 5).join('；')}`);
if (opt('json')) await writeFile(opt('json'), JSON.stringify({ path: opt('path', url), phone: args.includes('--phone'), runs: rows.length, metrics: now, kinds, errors: [...errors] }, null, 1));
