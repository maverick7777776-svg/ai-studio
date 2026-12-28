// 把會動的網頁照固定時間一格一格拍下來（撥網頁的時鐘，不受機器快慢影響），存成 jpg 和 mp4。
// 用法：node capture.mjs 網址 輸出資料夾 [--sec 6] [--fps 20] [--size 1280x720] [--ready 選擇器] [--canvas 選擇器] [--warm 秒]
//   --warm 先往前走幾秒再開始拍（跳過開場飛鏡頭）
//   預設拍整個網頁（含文字、CSS 動畫）。重的 3D 網頁加 --canvas：只拍那塊畫布、只畫要拍的那一格，快很多，但不含疊在上面的文字。
import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {parseArgs} from 'node:util';

const load = () => { for (const base of [import.meta.url, process.cwd() + '/', '/']) try { return createRequire(base)('playwright'); } catch {} throw Error('找不到 Playwright'); };

/** 裝在網頁裡：叫 __hold() 之後，畫面只在 __next(毫秒) 時往前走一格，讀到的時間也跟著走。 */
export function stepper() {
  const raf = requestAnimationFrame.bind(window), caf = cancelAnimationFrame.bind(window), perf = performance.now.bind(performance), date = Date.now.bind(Date), RealDate = Date;
  let held = false, now = 0, wall = 0, id = 1e9, queue = new Map();
  window.requestAnimationFrame = f => { if (!held) return raf(t => held ? queue.set(++id, f) : f(t)); queue.set(++id, f); return id; };
  window.cancelAnimationFrame = n => { queue.delete(n); caf(n); };
  performance.now = () => held ? now : perf();
  window.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(window.Date.now()); } static now() { return held ? wall : date(); } };
  window.__hold = () => { now = perf(); wall = date(); held = true; };
  window.__next = ms => { now += ms; wall += ms; const run = [...queue.values()]; queue.clear(); for (const f of run) f(now); return run.length; };
}

async function main() {
  const {values: o, positionals: [url, out]} = parseArgs({allowPositionals: true, options: {sec: {type: 'string', default: '6'}, fps: {type: 'string', default: '20'}, size: {type: 'string', default: '1280x720'}, ready: {type: 'string'}, canvas: {type: 'string'}, warm: {type: 'string', default: '0'}}});
  if (!url || !out) { console.log('用法：node capture.mjs 網址 輸出資料夾 [--sec 6] [--fps 20] [--size 1280x720] [--ready 選擇器] [--canvas 選擇器] [--warm 秒]'); process.exitCode = 2; return; }
  const [width, height] = o.size.split('x').map(Number), fps = +o.fps, total = Math.round(o.sec * fps), errors = [];
  mkdirSync(out, {recursive: true});
  const browser = await load().chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  try {
    const page = await browser.newPage({viewport: {width, height}});
    page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 400)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 400)); });
    if (o.canvas) await page.addInitScript(stepper); else await page.clock.install();
    await page.goto(url, {waitUntil: 'load', timeout: 120000});
    // 剛打開的第一個畫面單獨留一張：後來正常不代表打開時正常
    await page.screenshot({path: `${out}/first.png`});
    if (o.ready) await page.waitForSelector(o.ready, {timeout: 180000, state: 'attached'});
    if (o.canvas) await page.evaluate(() => window.__hold()); else await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1000));
    for (let i = 0; i < o.warm * fps; i++) if (o.canvas) await page.evaluate(ms => window.__next(ms), 1000 / fps); else await page.clock.runFor(1000 / fps); // 步子不能跨大：很多場景會限制一格最多走多久，跨大步等於沒走完
    for (let i = 0; i < total; i++) {
      const path = `${out}/f${String(i).padStart(5, '0')}.jpg`;
      if (o.canvas) {
        // 畫完馬上在同一段程式裡取圖，不必要求網頁打開 preserveDrawingBuffer
        const shot = await page.evaluate(([ms, sel]) => { window.__next(ms); return document.querySelector(sel).toDataURL('image/jpeg', .92); }, [1000 / fps, o.canvas]);
        writeFileSync(path, Buffer.from(shot.slice(shot.indexOf(',') + 1), 'base64'));
      } else {
        await page.clock.runFor(Math.round((i + 1) * 1000 / fps) - Math.round(i * 1000 / fps));
        await page.screenshot({path, type: 'jpeg', quality: 92});
      }
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${out}/f%05d.jpg`, '-frames:v', String(total), '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', `${out}/clip.mp4`]);
    writeFileSync(`${out}/errors.json`, JSON.stringify(errors, null, 1));
    console.log(`${total} 格，主控台錯誤 ${errors.length} 個 → ${out}/clip.mp4`);
  } finally { await browser.close(); }
}
if (process.argv[1]?.endsWith('capture.mjs')) await main();
