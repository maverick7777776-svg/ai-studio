// 手機效能（2026-12-15 老闆 P0）：手機自動用 lite 輕量檔，操控與手感不動，只減吃效能的部分。
// 實際幀率要真手機量（雲端 swiftshader 是 CPU 模擬 GPU，只能比繪製數與三角形）；這裡鎖住降級規則不被改掉。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const O = src('../dashboard/office3d.js'), OW = src('../dashboard/openworld.js');

// 把 GFX 區塊抽出來，用假的瀏覽器環境跑，看手機／桌機各拿到什麼檔
function gfx({ coarse = false, w = 1280, h = 720, dpr = 1, search = '' } = {}) {
  const i = O.indexOf('const GFX = (() => {'), j = O.indexOf('})();', i) + 5;
  const fn = new Function('matchMedia', 'innerWidth', 'innerHeight', 'devicePixelRatio', 'location', O.slice(i, j) + '\nreturn GFX;');
  return fn(() => ({ matches: coarse }), w, h, dpr, { search });
}

test('mobile-perf: 手機自動 lite、桌機維持 high；?q= 可強制', () => {
  const ph = gfx({ coarse: true, w: 390, h: 844, dpr: 3 }), pc = gfx({ dpr: 2 });
  assert.equal(ph.lite, true); assert.equal(pc.lite, false); assert.equal(pc.lvl, 'high');
  assert.equal(ph.dpr, 1.5, '手機解析度上限 1.5 倍（原本 2）'); assert.equal(ph.shadow, 1024);
  assert.equal(ph.seg, 0.6); assert.equal(ph.fx, 0.5); assert.equal(ph.shadowEvery, 6); assert.equal(ph.dollShadow, false);
  assert.equal(ph.pointCap, 4); assert.equal(ph.outlineDist, 7);
  assert.equal(pc.seg, 1); assert.equal(pc.fx, 1); assert.equal(pc.shadowEvery, 3); assert.equal(pc.dollShadow, true); assert.equal(pc.pointCap, Infinity);
  assert.equal(gfx({ search: '?q=lite' }).lite, true, '桌機可用 ?q=lite 試看手機檔');
  assert.equal(gfx({ coarse: true, w: 390, h: 844, dpr: 3, search: '?q=high' }).lite, false, '手機可用 ?q=high 拿全畫質');
  assert.equal(ph.tex, 1.5, '貼圖倍率不降（字不能糊）');
});

test('mobile-perf: LOD／陰影／粒子／點光／描邊都接到 GFX', () => {
  assert.match(O, /const sph = \(r, ws = 20, hs = 14\) => new T\.SphereGeometry\(r, segN\(ws, 6\), segN\(hs, 4\)\)/);
  assert.match(O, /shadowMap\.type = GFX\.lite \? T\.PCFShadowMap : T\.PCFSoftShadowMap/);
  assert.match(O, /if \(!GFX\.dollShadow\) d\.meshes\.forEach\(m => \(m\.castShadow = false\)\)/, '娃娃不投即時影');
  assert.match(O, /% GFX\.shadowEvery === 0/);
  assert.match(O, /const FALL_N = Math\.round\(420 \* GFX\.fx\)/);
  assert.match(src('../dashboard/weather.js'), /const IN_N = Math\.round\(1800 \* \(\(H\.GFX && H\.GFX\.fx\) \|\| 1\)\)/);
  assert.match(O, /window\.__wxHost = \{ GFX,/);
  assert.match(O, /function lightCap\(fresh\)/); assert.match(O, /k < GFX\.pointCap/);
  assert.match(O, /GFX\.outlineDist/);
  assert.match(src('../dashboard/office3d-facade.js'), /if \(ctx\.lite && det >= 1 && r < 0\.35\) det = 0/, '外觀小團植栽 LOD');
  assert.match(O, /lite: GFX\.lite \}\)/);
  assert.match(src('../dashboard/realism/street-life.js'), /IcosahedronGeometry\(1, lite \? 0 : 1\)/);
});

test('mobile-perf: 只動當層角色——別層的人只記時間不擺姿勢；想法與走路照常算', () => {
  assert.match(O, /if \(focus != null && d\.fi !== focus && !d\.riding && d !== selected\) \{ d\.stateT \+= sdt; return; \} poseDoll\(d, animT, sdt\)/);
  // 想法、走路那一圈不受影響
  assert.match(O, /dolls\.forEach\(d => \{ think\(d, tk\); if \(d\.plan\.length\) stepNav\(d, sdt \/ steps\); \}\)/);
  // stateT 只在擺姿勢用（跳過時照樣累加，回到這層時動作不會錯拍）
  const uses = [...O.matchAll(/stateT/g)].length; assert.ok(uses >= 4);
});

test('mobile-perf: 藏起來的樓層不重算矩陣；地下剖面燈只在看整棟時開', () => {
  assert.match(O, /scene\.updateMatrixWorld = function \(force\)/);
  assert.match(O, /if \(k\.visible \|\| !floorGroups\.includes\(k\)\) k\.updateMatrixWorld\(true\)/);
  assert.match(O, /FACADE\.ugLights\.forEach\(l => \(l\.visible = focus == null\)\)/);
  assert.match(src('../dashboard/office3d-facade.js'), /lightSpots, ugLights,/);
});

test('mobile-perf: 太卡自動再降（只降不升）；?perf=1 才顯示幀率小字', () => {
  assert.match(O, /f < 24 && d <= GFX\.minDpr/);
  assert.match(O, /GFX\.gov === 1\) \{ key\.castShadow = false/);
  assert.match(O, /const PERF = \/\[\?&\]perf=1\/\.test\(location\.search\) \|\| location\.hash === '#perf'/);
  assert.match(O, /if \(PERF\) perfHud\(dt\)/);
});

test('mobile-perf: 操控與手感不動——開放世界移動、鏡頭、觸控搖桿沒有讀畫質檔', () => {
  assert.doesNotMatch(OW, /GFX\.(lite|seg|fx|gov)/, 'openworld.js 不因畫質檔改變操控');
});
