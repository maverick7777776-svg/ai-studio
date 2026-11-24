// 逐格錄動態：node tools/motion.mjs <輸出資料夾> <查詢字串> [格數=300]（第 2 輪用 450 格＝15 秒）
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const [dir, qs, n = '300'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })).newPage();
await page.goto(`http://127.0.0.1:8765/roof.html?${qs}&manual=1`);
await page.waitForFunction(() => window.__frames > 2, null, { timeout: 120000 });
const t0 = Date.now();
for (let i = 0; i < +n; i++) { await page.evaluate(() => window.__step(1, 1 / 30)); await page.screenshot({ path: `${dir}/f${String(i).padStart(4, '0')}.png` }); if (i === 4) console.log('每格約', ((Date.now() - t0) / 5000).toFixed(2), '秒'); }
await browser.close();
