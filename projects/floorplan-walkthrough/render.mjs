// 逐格輸出看房白模：node render.mjs <out-dir> [fps] [w] [h] [--stills]
// 產出：plan.png（平面圖＋路線）、frames/%04d.png（逐格）、first.png / last.png（Step 3 藍圖）
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2] || 'out');
const fps = +(process.argv[3] || 24), W = +(process.argv[4] || 1920), H = +(process.argv[5] || 1080);
const stillsOnly = process.argv.includes('--stills');
mkdirSync(`${out}/frames`, { recursive: true });
const page0 = pathToFileURL(resolve(here, '9f-canteen.html')).href;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const grab = async () => Buffer.from((await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'))).split(',')[1], 'base64');

await page.goto(`${page0}?mode=plan&w=${W}&h=${H}`); await page.waitForFunction('window.READY');
await page.screenshot({ path: `${out}/plan.png` });

await page.goto(`${page0}?mode=walk&w=${W}&h=${H}`); await page.waitForFunction('window.READY');
console.log('route length m =', await page.evaluate('window.ROUTE_LEN.toFixed(2)'), 'vfov =', await page.evaluate('window.VFOV.toFixed(1)'));
await page.evaluate('renderAt(0)'); writeFileSync(`${out}/first.png`, await grab());
await page.evaluate('renderAt(12)'); writeFileSync(`${out}/last.png`, await grab());
if (!stillsOnly) {
  const n = 12 * fps; const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => renderAt(t), i / fps);
    writeFileSync(`${out}/frames/${String(i).padStart(4, '0')}.png`, await grab());
    if (i % 24 === 0) console.log(`frame ${i}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
}
await browser.close();
