// 截圖：node tools/shot.mjs <輸出.png> <查詢字串> [desktop|phone] [等待毫秒]
// 先在 projects/hd2d-lab/office 啟動：python3 -m http.server 8765
import { chromium, devices } from '/opt/node-tools/node_modules/playwright/index.mjs';
const [out, qs = '', kind = 'desktop', wait = '9000'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = kind === 'phone' ? await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }) : await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
await page.goto(`http://127.0.0.1:8765/roof.html?${qs}`);
await page.waitForFunction(() => window.__frames > 2, null, { timeout: 120000 });
await page.waitForTimeout(+wait);
await page.screenshot({ path: out });
console.log(JSON.stringify(await page.evaluate(() => window.__info && window.__info())));
if (errs.length) console.log(errs.slice(0, 8).join('\n'));
await browser.close();
