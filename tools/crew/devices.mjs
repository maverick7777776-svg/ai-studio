#!/usr/bin/env node
/* 試機匠（裝置相容性測試工程師）：多尺寸截圖＋檢查
 * 用法：node tools/crew/devices.mjs [頁面，預設 index.html] [--out 資料夾]
 * 檢查：橫向捲軸（頁面比螢幕寬）、手機／平板上小於 44×44 的可點元素、字小於 12px 的可見文字
 * 雲端沒有真 GPU、模擬裝置不等於真機：重要的請 Quan 用真機再看一次。
 */
import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { DEVICES, logWork, rel } from '../lib/crew.mjs';
import { writeText, today } from '../lib/core.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const DASH = join(ROOT, 'dashboard');
const args = process.argv.slice(2);
const page0 = args.find((a) => !a.startsWith('--')) || 'index.html';
const date = today();
const OUT = resolve(args.includes('--out') ? args[args.indexOf('--out') + 1] : join(ROOT, 'memory/works/devicelab/runs', date));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };
const server = createServer(async (req, res) => {
  try { let q = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (q.endsWith('/')) q += 'index.html'; const f = join(DASH, q); if (!f.startsWith(DASH)) throw 0; await stat(f); res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, r));
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const rows = [];
for (const d of DEVICES) {
  const ctx = await browser.newContext({ viewport: { width: d.w, height: d.h }, hasTouch: !!d.touch, isMobile: !!d.touch });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto(`http://127.0.0.1:${server.address().port}/${page0}`, { waitUntil: 'load', timeout: 60000 }).catch((e) => errs.push(e.message));
  await pg.waitForTimeout(1500);
  const r = await pg.evaluate((touch) => {
    const vis = (e) => { const b = e.getBoundingClientRect(); const s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && b.bottom > 0 && b.top < innerHeight * 3; };
    const small = touch ? [...document.querySelectorAll('a,button,[role=button],input,select,summary')].filter(vis).filter((e) => { const b = e.getBoundingClientRect(); return b.width < 44 || b.height < 44; }).slice(0, 50).map((e) => { const b = e.getBoundingClientRect(); return `${(e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 20)}（${Math.round(b.width)}×${Math.round(b.height)}）`; }) : [];
    const tiny = [...document.querySelectorAll('body *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && vis(e) && parseFloat(getComputedStyle(e).fontSize) < 12).length;
    return { overflow: document.documentElement.scrollWidth - innerWidth, small, tiny };
  }, !!d.touch);
  const shot = join(OUT, `${d.w}x${d.h}.jpg`);
  await pg.screenshot({ path: shot, type: 'jpeg', quality: 60 });
  rows.push({ d, ...r, errs, shot });
  await ctx.close();
}
await browser.close(); server.close();
const md = join(OUT, 'report.md');
writeText(md, `# 裝置相容性報告：${page0}（${date}）\n\n> 試機匠用 Playwright 模擬 ${DEVICES.length} 種尺寸。觸控目標標準：至少 44×44（Apple 人機介面指南；WCAG 2.5.5 AAA）。模擬不等於真機。\n\n| 裝置 | 橫向超出 | 太小的可點元素 | 小於 12px 的文字 | 頁面錯誤 | 截圖 |\n|---|---|---|---|---|---|\n${rows.map((x) => `| ${x.d.name} | ${x.overflow > 0 ? `✗ ${x.overflow}px` : '✓'} | ${x.d.touch ? (x.small.length ? `✗ ${x.small.length} 個` : '✓') : '（非觸控）'} | ${x.tiny ? `${x.tiny} 處` : '✓'} | ${x.errs.length || '✓'} | ${x.d.w}x${x.d.h}.jpg |`).join('\n')}\n\n## 太小的可點元素（前 50 個）\n\n${rows.filter((x) => x.small.length).map((x) => `- ${x.d.name}：${x.small.join('、')}`).join('\n') || '- 沒有'}\n\n交給展圖匠改；擋上線的問題同時告訴關印司。\n`);
logWork('devicelab', { title: `裝置相容性報告：${page0}`, file: rel(md), note: rows.map((x) => `${x.d.w}×${x.d.h}${x.overflow > 0 || x.small.length ? '✗' : '✓'}`).join(' '), date });
console.log(`✓ ${rel(md)}`);
for (const x of rows) console.log(`  ${x.d.name}：超出 ${x.overflow}px、小按鈕 ${x.small.length}、小字 ${x.tiny}、錯誤 ${x.errs.length}`);
