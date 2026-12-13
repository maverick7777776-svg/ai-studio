#!/usr/bin/env node
// 畫面截圖：用環境內建的 Playwright＋Chromium 打開網頁或本機 html，存成 PNG，當作「真的看過畫面」的證據。
// 用法：node tools/setup/shot.mjs <網址或 html 路徑> <輸出.png> [--width 1280] [--height 800] [--wait 1500] [--full]
// 會回報畫面上有沒有超出視窗的元素（測試抓不到的「選單畫到螢幕外面」），輸出一行 JSON。
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [target, out] = process.argv.slice(2).filter((x, i, a) => !x.startsWith('--') && !(a[i - 1] || '').startsWith('--'));
const opt = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
if (!target || !out) { console.error('用法：node tools/setup/shot.mjs <網址或 html 路徑> <輸出.png> [--width 1280] [--height 800] [--wait 1500] [--full]'); process.exit(2); }
const url = /^[a-z]+:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch {
  const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
  ({ chromium } = createRequire(path.join(globalRoot, 'noop.js'))('playwright'));
}
const errors = [];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
try {
  const page = await browser.newPage({ viewport: { width: opt('width', 1280), height: opt('height', 800) } });
  page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 200)));
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  await page.waitForTimeout(opt('wait', 1500));
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  await page.screenshot({ path: path.resolve(out), fullPage: process.argv.includes('--full') });
  const offscreen = await page.evaluate(() => {
    const W = document.documentElement.clientWidth;
    // 在可捲動或會裁切的容器裡（例如寬表格）不算跑版
    const clipped = (el) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflowX !== 'visible') return true; return false; };
    return [...document.querySelectorAll('body *')].filter((el) => {
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.position !== 'fixed' && (r.right > W + 2 || r.left < -2) && !clipped(el);
    }).slice(0, 5).map((el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''));
  });
  console.log(JSON.stringify({ ok: errors.length === 0 && offscreen.length === 0, file: path.resolve(out), title: await page.title(), errors, offscreen }));
} finally { await browser.close(); }
