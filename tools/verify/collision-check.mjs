#!/usr/bin/env node
/* 餘裕之境：穿牆／穿模自動驗證
 * 用法：node tools/verify/collision-check.mjs [--minutes 20] [--hours 8,12,15,19,23] [--max 0]
 * 做法：在不同時段（?h=）讓全部角色自己思考、走位；每 0.1 秒（模擬時間）檢查
 *   1. 走動中的角色，腳下的細格（10 cm）不能是實心（桌、櫃、設備、牆、柱的三角形落在 0.3～1.5 m 身高範圍內）
 *   2. 走到定點後站著的角色（非坐自己座位）也不能站在實心裡
 *   3. 同一層兩個角色身體不能疊在一起（距離 < 0.42 m）
 * 有任何違規就 exit 1，並列出位置、房間與角色。
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../dashboard');
const a = process.argv.slice(2), opt = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
const MIN = +opt('--minutes', 20), HOURS = opt('--hours', '8,12,15,19,23').split(',').map(Number), MAX = +opt('--max', 0);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const server = createServer(async (req, res) => { try { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = join(ROOT, p); if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); } const s = await stat(f); res.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream', 'content-length': s.size }); res.end(await readFile(f)); } catch { res.writeHead(404); res.end(); } });
await new Promise(r => server.listen(0, r));
const BASE = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let total = 0; const seen = new Map();
for (const h of HOURS) {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, locale: 'zh-TW', timezoneId: 'Asia/Taipei' }), page = await ctx.newPage();
  page.on('pageerror', e => console.log('頁面例外', String(e.message).slice(0, 200)));
  await page.goto(`${BASE}/office3d.html?h=${h}&still&shot`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.waitForFunction(() => !!window.__office, null, { timeout: 240000 });
  const res = await page.evaluate(async (MIN) => {
    const pairT = {}, pairLogged = {}; let inst = 0; const o = window.__office, S = o.SOLID, out = [], DT = 0.05, N = Math.round(MIN * 60 / DT);
    const solid = (fi, x, z) => { const i = Math.floor((x - o.NAV.X0) / S.C), j = Math.floor((z - o.NAV.Z0) / S.C); return i >= 0 && j >= 0 && i < S.W && j < S.H && o.navSolid[fi][j * S.W + i] === 1; };
    const nearExact = (d, p) => { if (d.plan[0] && d.plan[0].t === 'arrive') return true; if (d.exactSpot && Math.hypot(p.x - d.exactSpot.x, p.z - d.exactSpot.z) < 1.4) return true; const w = d.plan.find(q => q.t === 'walk' && q.exact && q.pts && q.pts.length); if (!w) return false; const e = w.pts[w.pts.length - 1]; return Math.hypot(e.x - p.x, e.z - p.z) < 1.4; };   // 器材站位本來就貼著器材，走近與站定都不算
    const rec = (kind, d, e) => out.push({ kind, id: d.role.id, fi: d.fi, x: +d.body.position.x.toFixed(2), z: +d.body.position.z.toFixed(2), with: e || '', st: (d.state ? d.state.k + '/' + d.state.seat : '') + (d.plan.length ? '/' + d.plan[0].t : '') });
    for (let n = 0; n < N; n++) {
      o.sim(DT);
      const live = o.dolls.filter(d => !d.hidden && !d.riding && d.root.visible && Math.abs(d.body.position.x) < 16.9 && Math.abs(d.body.position.z) < 10.9 && Math.hypot(d.body.position.x - 15.2, d.body.position.z + 2.9) > 2.2);   // 只驗大樓裡面；戶外長椅等由外觀檔管；電梯口進出不算
      for (const d of live) {
        const p = d.body.position, home = d.home.station.position, atSeat = d.home.fi === d.fi && Math.hypot(p.x - home.x, p.z - home.z) < 2.2;   // 進出自己座位的那一小段不算
        if (d.fi !== undefined && o.navSolid[d.fi] && !atSeat && !nearExact(d, p) && solid(d.fi, p.x, p.z)) rec(d.moving ? '走進實心' : '站在實心', d);
      }
      // 角色重疊：同一對人連續疊在一起超過 1 秒才算違規（迎面錯身的瞬間 0.3 秒內不算）；瞬間次數另外統計
      const touch = new Set();
      for (let i = 0; i < live.length; i++) for (let k = i + 1; k < live.length; k++) {
        const A = live[i], B = live[k]; if (A.fi !== B.fi) continue; if (Math.hypot(A.body.position.x - 15.2, A.body.position.z + 2.9) < 4.5) continue; /* 電梯口排隊區 */
        if (Math.hypot(A.body.position.x - B.body.position.x, A.body.position.z - B.body.position.z) < 0.42) { const key = A.role.id + '|' + B.role.id; touch.add(key); pairT[key] = (pairT[key] || 0) + DT; inst++; if (pairT[key] >= 1.0 && !pairLogged[key]) { pairLogged[key] = 1; rec('角色重疊（>1 秒）', A, B.role.id); } }
      }
      for (const k of Object.keys(pairT)) if (!touch.has(k)) { delete pairT[k]; delete pairLogged[k]; }
      if (out.length > 4000) break;
    }
    out.instant = inst; return out;
  }, MIN);
  for (const r of res) { const key = `${r.kind}|${r.id}|${r.with}|${r.fi}|${Math.round(r.x)}|${Math.round(r.z)}`; if (!seen.has(key)) seen.set(key, { ...r, h }); }
  total += res.length; console.log(`時段 ${h}:00 模擬 ${MIN} 分鐘：違規 ${res.length} 次`);
  await ctx.close();
}
const uniq = [...seen.values()];
uniq.slice(0, 60).forEach(r => console.log(` - [${r.h}時] ${r.kind} ${r.id}${r.with ? '×' + r.with : ''} 樓層索引 ${r.fi} (${r.x}, ${r.z}) 狀態 ${r.st}`));
console.log(`合計 ${total} 次、不同地點 ${uniq.length} 處`);
await browser.close(); server.close();
process.exit(total > MAX ? 1 : 0);
