#!/usr/bin/env node
/* 餘裕之境辦公大樓：自動驗證（每日排程與手動都用這支）
 * 用法：node tools/verify/office-check.mjs [--out 資料夾] [--quick]
 * 會做：
 *  1. 起一個本機靜態伺服器（dashboard/）
 *  2. 電腦 1600×900、手機 390×844 各開 intro.html、office3d.html、journey.html
 *  3. 收集主控台錯誤、頁面例外、404 與載入失敗的資源
 *  4. 量載入時間、首載大小、draw calls、三角形數、貼圖數、記憶體、幀數（雲端沒 GPU，幀數只當相對比較）
 *  5. 畫面檢查：乾淨模式下不能有看得到的常駐按鈕；面板不能超出畫面；手機觸控目標至少 40px
 *  6. 操作檢查：輕點叫出控制、幾秒自動收；點樓層、點角色開卡片、點沙盤、模擬 60 秒角色走位不卡死
 *  7. 結果寫成 report.json ＋ report.md（問題分級：嚴重／中／輕）與截圖
 */
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../dashboard');
const args = process.argv.slice(2);
const OUT = resolve(args.includes('--out') ? args[args.indexOf('--out') + 1] : 'reference/verify/latest');
const QUICK = args.includes('--quick');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp3': 'audio/mpeg', '.obj': 'text/plain', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ktx2': 'image/ktx2', '.glb': 'model/gltf-binary' };

const bytes = { total: 0, byPage: {} };
const server = createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = join(ROOT, p);
    if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    const s = await stat(f); const buf = await readFile(f);
    res.writeHead(200, { 'content-type': MIME[extname(f).toLowerCase()] || 'application/octet-stream', 'content-length': s.size });
    res.end(buf);
  } catch { res.writeHead(404); res.end('404'); }
});
await new Promise(r => server.listen(0, r));
const BASE = `http://127.0.0.1:${server.address().port}`;
await mkdir(OUT, { recursive: true });

const issues = [];   // { sev: '嚴重'|'中'|'輕', where, what }
const metrics = {};
const add = (sev, where, what) => issues.push({ sev, where, what });
const shot = (page, path) => page.screenshot({ path, quality: 70, timeout: 120000 }).catch(e => add('輕', '截圖', path.split('/').pop() + ' 截圖逾時（雲端沒 GPU 太慢）'));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const VIEWS = [
  { id: 'desktop', viewport: { width: 1600, height: 900 }, isMobile: false, hasTouch: false },
  { id: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
];

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });

async function open(view, path, waitMs) {
  const ctx = await browser.newContext({ viewport: view.viewport, isMobile: view.isMobile, hasTouch: view.hasTouch, deviceScaleFactor: view.deviceScaleFactor || 1, locale: 'zh-TW', timezoneId: 'Asia/Taipei' });
  const page = await ctx.newPage();
  const log = { errors: [], warns: [], failed: [], bytes: 0, reqs: 0 };
  page.on('console', m => { if (m.type() === 'error') log.errors.push(m.text().slice(0, 300)); else if (m.type() === 'warning') log.warns.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => log.errors.push('例外：' + String(e.message || e).slice(0, 300)));
  page.on('requestfailed', r => log.failed.push(r.url().replace(BASE, '') + ' ' + (r.failure() && r.failure().errorText)));
  page.on('response', async r => { log.reqs++; if (r.status() >= 400) log.failed.push(r.url().replace(BASE, '') + ' ' + r.status()); const l = +(r.headers()['content-length'] || 0); log.bytes += l; });
  const t0 = Date.now();
  await page.goto(BASE + path, { waitUntil: 'domcontentloaded', timeout: 180000 }).catch(e => log.errors.push('載入逾時：' + e.message.slice(0, 120)));
  if (path.includes('office3d')) await page.waitForFunction(() => !!window.__office, null, { timeout: 240000 }).catch(() => log.errors.push('3D 場景 240 秒內沒有啟動'));
  log.loadMs = Date.now() - t0;
  await sleep(waitMs);
  return { ctx, page, log };
}

function report(where, log) {
  const ignore = /favicon|AudioContext was not allowed|play\(\) failed|NotAllowedError|GPU stall|WebGL.*performance|GL Driver Message/i;
  const only404 = e => /status of 404/.test(e);   // 瀏覽器的 404 訊息不帶網址，改由下面的資源清單判斷
  log.errors.filter(e => !ignore.test(e) && !only404(e)).forEach(e => add('嚴重', where, '主控台錯誤：' + e));
  // 已知且無害：audio 切歌時中斷前一首的預載（ERR_ABORTED）、夜航頁探測 train.html 是否存在（HEAD 404）
  const known = /favicon|data\.json 404|\.mp3 net::ERR_ABORTED|train\.html 404/;
  [...new Set(log.failed)].filter(e => !known.test(e)).forEach(e => add('中', where, '資源載入失敗：' + e));
  log.warns.filter(w => /失敗|fail|error/i.test(w) && !ignore.test(w)).slice(0, 8).forEach(w => add('輕', where, '警告：' + w));
}

/* 量 FPS：用 rAF 數 N 秒 */
const measureFps = (page, sec) => page.evaluate(s => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < s * 1000) requestAnimationFrame(f); else r(+(n / ((performance.now() - t0) / 1000)).toFixed(1)); }; requestAnimationFrame(f); }), sec);

/* 看得到的按鈕／輸入（乾淨模式下應該是 0） */
const visibleControls = page => page.evaluate(() => [...document.querySelectorAll('button,input,select,a,.fl')].filter(el => {
  const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
  let e = el; while (e) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; e = e.parentElement; }
  return r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
}).map(el => (el.id || el.className || el.tagName) + ':' + (el.textContent || el.value || '').trim().slice(0, 12)));

/* 超出畫面的固定元素 */
const offscreen = page => page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => {
  const cs = getComputedStyle(el); if (cs.position !== 'fixed' || cs.display === 'none' || +cs.opacity < 0.05) return false;
  const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false;
  return r.right > innerWidth + 2 || r.bottom > innerHeight + 2 || r.left < -2;
}).map(el => (el.id || el.className) + ` ${Math.round(el.getBoundingClientRect().right)}×${Math.round(el.getBoundingClientRect().bottom)}`));

/* 小觸控目標（手機） */
const smallTargets = page => page.evaluate(() => [...document.querySelectorAll('button,a,input,.fl,.dept')].filter(el => {
  const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
  if (r.width < 2 || cs.display === 'none' || +cs.opacity < 0.05) return false;
  let e = el.parentElement; while (e) { const c = getComputedStyle(e); if (c.display === 'none' || +c.opacity < 0.05) return false; e = e.parentElement; }
  return Math.min(r.width, r.height) < 40;
}).map(el => (el.id || el.className || el.tagName) + ':' + (el.textContent || '').trim().slice(0, 8) + ` ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`));

for (const v of VIEWS) {
  /* ---------- 開場動畫 ---------- */
  {
    const { ctx, page, log } = await open(v, '/intro.html', QUICK ? 4000 : 9000);
    await shot(page, join(OUT, `intro-${v.id}.jpg`));
    metrics[`intro-${v.id}`] = { loadMs: log.loadMs, mb: +(log.bytes / 1e6).toFixed(2), reqs: log.reqs, fps: await measureFps(page, 3) };
    const ctl = await visibleControls(page); if (ctl.length > 3) add('輕', `開場 ${v.id}`, `開場畫面有 ${ctl.length} 個可見控制：${ctl.slice(0, 6).join('、')}`);
    report(`開場 ${v.id}`, log); await ctx.close();
  }
  /* ---------- 辦公大樓 ---------- */
  {
    const { ctx, page, log } = await open(v, '/office3d.html?still', QUICK ? 8000 : 20000);
    const ok = await page.evaluate(() => !!window.__office).catch(() => false);
    if (!ok) { add('嚴重', `大樓 ${v.id}`, '3D 場景沒有啟動（window.__office 不存在）'); report(`大樓 ${v.id}`, log); await ctx.close(); continue; }
    const info = await page.evaluate(() => { const o = window.__office, r = o.renderer.info; let meshes = 0, inst = 0, lights = 0, mats = new Set(); o.scene.traverse(x => { if (x.isMesh) { meshes++; if (x.isInstancedMesh) inst++; [].concat(x.material).forEach(m => m && mats.add(m.uuid)); } });
      o.scene.traverseVisible(x => { if (x.isLight && !x.isAmbientLight && !x.isHemisphereLight) lights++; });   // 只算這一格真的有在算的光（被光源預算關掉的不算）
      return { calls: r.render.calls, tris: r.render.triangles, geos: r.memory.geometries, texs: r.memory.textures, meshes, inst, lights, mats: mats.size, dpr: o.dpr, gfx: o.GFX && o.GFX.lvl, dolls: o.dolls.length, floors: o.FLOORS.length, heap: performance.memory ? +(performance.memory.usedJSHeapSize / 1e6).toFixed(0) : null }; });
    info.fps = await measureFps(page, QUICK ? 3 : 6);
    metrics[`office-${v.id}`] = { loadMs: log.loadMs, mb: +(log.bytes / 1e6).toFixed(2), reqs: log.reqs, ...info };
    if (info.calls > (v.id === 'phone' ? 400 : 800)) add('中', `大樓 ${v.id}`, `draw calls ${info.calls} 偏高（手機目標 ≤400、電腦 ≤800）`);
    if (v.id === 'phone' && info.tris > 1.5e6) add('中', `大樓 ${v.id}`, `三角形 ${Math.round(info.tris / 1e3)}k 偏高（手機目標 ≤1500k）`);
    if (v.id === 'phone' && log.bytes > 5e6) add('中', `大樓 ${v.id}`, `首載 ${(log.bytes / 1e6).toFixed(1)} MB 超過手機上限 5 MB`);
    if (info.lights > 24) add('輕', `大樓 ${v.id}`, `場景裡有 ${info.lights} 盞即時光源，手機會吃力`);
    await shot(page, join(OUT, `office-${v.id}.jpg`));

    // 乾淨模式：不能有看得到的常駐控制
    const ctl = await visibleControls(page);
    if (ctl.length) add('嚴重', `大樓 ${v.id}`, `乾淨模式下仍看得到 ${ctl.length} 個控制：${ctl.slice(0, 8).join('、')}`);
    const off = await offscreen(page); off.forEach(o => add('中', `大樓 ${v.id}`, '固定元素超出畫面：' + o));

    // 輕點空白 → 控制出現 → 自動收
    const cx = v.viewport.width * 0.5, cy = v.viewport.height * 0.12;
    if (v.hasTouch) await page.touchscreen.tap(cx, cy); else await page.mouse.click(cx, cy);
    await sleep(800);
    const shown = await page.evaluate(() => document.body.classList.contains('ui'));
    if (!shown) add('中', `大樓 ${v.id}`, '輕點空白處沒有叫出控制（body.ui 沒加上）');
    if (v.id === 'phone') { const st = await smallTargets(page); if (st.length) add('輕', `大樓 ${v.id}`, `觸控目標小於 40px：${st.slice(0, 8).join('、')}${st.length > 8 ? ` 等 ${st.length} 個` : ''}`); }
    await shot(page, join(OUT, `office-${v.id}-ui.jpg`));
    await sleep(QUICK ? 6000 : 8000);
    const hid = await page.evaluate(() => !document.body.classList.contains('ui'));
    if (!hid) add('中', `大樓 ${v.id}`, '控制叫出來 8 秒後沒有自動收起');

    // 點樓層、選角色、開沙盤
    const step = async (label, fn) => { const before = log.errors.length; try { await page.evaluate(fn); } catch (e) { add('嚴重', `大樓 ${v.id}`, `${label} 失敗：${e.message.slice(0, 160)}`); } await sleep(1500); if (log.errors.slice(before).some(e => !/status of 404/.test(e))) add('嚴重', `大樓 ${v.id}`, `${label} 時出錯：${log.errors.slice(before).join(' | ').slice(0, 240)}`); };
    const floorIds = await page.evaluate(() => window.__office.FLOORS.map((f, i) => i));
    for (const fi of floorIds) await step(`切到第 ${fi} 層`, `window.__office.setFocus && window.__office.setFocus(${fi})`);
    await step('全棟', () => window.__office.setFocus && window.__office.setFocus(null));
    await step('選第一位角色', () => window.__office.select(window.__office.dolls[0]));
    const cardOk = await page.evaluate(() => { const s = document.getElementById('side'); return s && !s.classList.contains('closed') && document.getElementById('card').textContent.trim().length > 10; });
    if (!cardOk) add('中', `大樓 ${v.id}`, '點角色後沒有打開角色卡片');
    else {
      const off2 = await offscreen(page); off2.forEach(o => add('中', `大樓 ${v.id}`, '角色卡打開後超出畫面：' + o));
      await shot(page, join(OUT, `office-${v.id}-card.jpg`));
    }
    await step('開沙盤', () => window.__office.openSand && window.__office.openSand());

    // 走位模擬：60 秒內每位角色要動到、不能卡在牆裡
    const sim = await page.evaluate(() => { const o = window.__office; const start = o.dolls.map(d => d.body.position.clone()); const t0 = performance.now(); o.sim(60); const ms = performance.now() - t0;
      const moved = o.dolls.filter((d, i) => d.body.position.distanceTo(start[i]) > 0.05).length;
      const stuck = o.dolls.filter(d => window.__navBlocked && d.plan.length && !d.riding && !d.hidden && d.fi != null && window.__navBlocked(d.fi, d.body.position)).map(d => d.role.name);   // 坐在自己座位上不算（座位本來就在桌子格裡），只抓「走路中卻在牆裡」
      const nan = o.dolls.filter(d => !isFinite(d.body.position.x + d.body.position.y + d.body.position.z)).map(d => d.role.name);
      const states = {}; o.dolls.forEach(d => { const k = d.state && (d.state.id || d.state.k) || String(d.state); states[k] = (states[k] || 0) + 1; });
      return { ms: Math.round(ms), moved, total: o.dolls.length, stuck, nan, states }; });
    metrics[`sim-${v.id}`] = sim;
    if (sim.nan.length) add('嚴重', `大樓 ${v.id}`, `角色座標變成 NaN：${sim.nan.join('、')}`);
    if (sim.stuck.length > 2) add('中', `大樓 ${v.id}`, `模擬 60 秒後有 ${sim.stuck.length} 位角色站在牆裡或障礙物上：${sim.stuck.slice(0, 6).join('、')}`);
    const onDuty = sim.total - (sim.states['off-work'] || 0) - (sim.states['go-home'] || 0);   // 半夜大多數人下班了，只看還在上班的人
    if (onDuty > 4 && sim.moved < onDuty * 0.3) add('中', `大樓 ${v.id}`, `模擬 60 秒在班 ${onDuty} 人只有 ${sim.moved} 位有移動，看起來太死`);
    if (sim.ms > 8000) add('輕', `大樓 ${v.id}`, `模擬 60 秒花了 ${sim.ms} ms，AI 計算偏重`);

    report(`大樓 ${v.id}`, log); await ctx.close();   // 先關白天那頁，兩頁同時跑在沒 GPU 的雲端會互相拖到逾時
    // 夜晚
    if (!QUICK) {
      const n = await open(v, '/office3d.html?still&h=21', 15000);
      await shot(n.page, join(OUT, `office-${v.id}-night.jpg`));
      report(`大樓夜晚 ${v.id}`, n.log); await n.ctx.close();
    }
  }
  /* ---------- 夜航旅程 ---------- */
  if (!QUICK) {
    let j = null;
    try {   // 夜航頁在雲端軟體繪圖下可能整頁崩潰；記成問題、不中斷整份驗證
      j = await open(v, '/journey.html', 12000);
      await shot(j.page, join(OUT, `journey-${v.id}.jpg`));
      metrics[`journey-${v.id}`] = { loadMs: j.log.loadMs, mb: +(j.log.bytes / 1e6).toFixed(2), reqs: j.log.reqs, fps: await measureFps(j.page, 3) };
      report(`夜航 ${v.id}`, j.log);
    } catch (e) { add('中', `夜航 ${v.id}`, '頁面在量幀數時關閉：' + String(e.message || e).slice(0, 120) + '（雲端 swiftshader，待真機確認）'); }
    if (j) await j.ctx.close().catch(() => {});
  }
}
await browser.close(); server.close();

const order = { '嚴重': 0, '中': 1, '輕': 2 };
issues.sort((a, b) => order[a.sev] - order[b.sev]);
const dedup = []; const seen = new Set(); for (const i of issues) { const k = i.sev + i.what; if (!seen.has(k)) { seen.add(k); dedup.push(i); } else dedup.find(x => x.sev + x.what === k).where += '、' + i.where; }
const out = { at: new Date().toISOString(), metrics, issues: dedup, count: { 嚴重: dedup.filter(i => i.sev === '嚴重').length, 中: dedup.filter(i => i.sev === '中').length, 輕: dedup.filter(i => i.sev === '輕').length } };
await writeFile(join(OUT, 'report.json'), JSON.stringify(out, null, 2));
if (args.includes('--history')) {   // 每天一筆趨勢：嚴重／中／輕數量與關鍵數字
  const hp = resolve(args[args.indexOf('--history') + 1]); let hist = [];
  try { hist = JSON.parse(await readFile(hp, 'utf8')); } catch { }
  const pick = k => metrics[k] ? { calls: metrics[k].calls, lights: metrics[k].lights, tris: metrics[k].tris, mats: metrics[k].mats, mb: metrics[k].mb } : null;
  hist.push({ at: out.at, out: OUT.replace(process.cwd() + '/', ''), count: out.count, desktop: pick('office-desktop'), phone: pick('office-phone') });
  await mkdir(dirname(hp), { recursive: true }); await writeFile(hp, JSON.stringify(hist, null, 1));
}
const md = [`# 自動驗證報告 ${out.at}`, '', `嚴重 ${out.count.嚴重}・中 ${out.count.中}・輕 ${out.count.輕}`, '', '## 數據（雲端 swiftshader，幀數只當相對比較）', '', '| 項目 | 數值 |', '|---|---|',
  ...Object.entries(metrics).map(([k, v]) => `| ${k} | ${Object.entries(v).map(([a, b]) => `${a}=${typeof b === 'object' ? JSON.stringify(b) : b}`).join('，')} |`), '', '## 問題', '',
  ...(dedup.length ? dedup.map(i => `- **${i.sev}**｜${i.where}｜${i.what}`) : ['- 沒有發現問題'])].join('\n');
await writeFile(join(OUT, 'report.md'), md);
console.log(md);
process.exit(out.count.嚴重 ? 1 : 0);
