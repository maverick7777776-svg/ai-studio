// 餘裕之境開放世界（dashboard/openworld.js）的共用邏輯：瀏覽器用的同一份檔案，用 vm 載入測。
// 對應 PR #114 審閱的必修：120Hz 走路不能變兩倍、小地圖座標不能畫到圖外、測試要進 npm test。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const load = () => {
  const ctx = { window: {} };
  for (const f of ['../dashboard/data/gym-config.js', '../dashboard/yuyu-office/core/world-core.js', '../dashboard/yuyu-office/core/gym-core.js']) {
    vm.runInNewContext(fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8'), ctx);
  }
  return { WC: ctx.window.WORLD_CORE, GC: ctx.window.GYM_CORE, CFG: ctx.window.__GYM_CONFIG__ };
};
const { WC, GC, CFG } = load();
const J = x => JSON.parse(JSON.stringify(x));   // vm 裡的陣列和這裡的不是同一個 realm，比內容
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);

test('走路距離與更新頻率無關：60／120／144Hz 走一秒一樣遠，跑步是兩倍', () => {
  const walk = hz => { let x = 0, z = 0; for (let i = 0; i < hz; i++) { const m = WC.moveDelta({ ix: 0, iz: 1 }, 0, false, 1 / hz); x += m.dx; z += m.dz; } return Math.hypot(x, z); };
  close(walk(60), WC.SPEED.walk, 1e-9); close(walk(120), WC.SPEED.walk, 1e-9); close(walk(144), WC.SPEED.walk, 1e-9);
  const run = WC.moveDelta({ ix: 0, iz: 1 }, 0, true, 0.05); close(Math.hypot(run.dx, run.dz), WC.SPEED.run * 0.05);
  // 斜走不會比直走快
  const diag = WC.moveDelta({ ix: 1, iz: 1 }, 0, false, 0.05); close(Math.hypot(diag.dx, diag.dz), WC.SPEED.walk * 0.05);
  // 搖桿死區、掉幀一格最多 0.1 秒（不會瞬移）
  assert.equal(WC.moveDelta({ ix: 0.05, iz: 0.05 }, 0, false, 1 / 60), null);
  close(Math.hypot(...Object.values(WC.moveDelta({ ix: 0, iz: 1 }, 0, false, 3)).slice(0, 2)), WC.SPEED.walk * WC.DT_MAX);
});

test('移動方向相對鏡頭：鏡頭朝北（yaw=π）按前進就往 -z 走、面向 π', () => {
  const m = WC.moveDelta({ ix: 0, iz: 1 }, Math.PI, false, 1);
  close(m.dx, 0, 1e-9); assert.ok(m.dz < 0); close(Math.abs(WC.wrapAngle(m.heading - Math.PI)), 0, 1e-9);
});

test('平滑（轉身、鏡頭）用指數衰減：不同幀率一秒後結果相同', () => {
  const run = (hz, f) => { let v = 0; for (let i = 0; i < hz; i++) v = f(v, 1 / hz); return v; };
  const d60 = run(60, (v, dt) => WC.damp(v, 10, 6, dt)), d144 = run(144, (v, dt) => WC.damp(v, 10, 6, dt));
  close(d60, d144, 1e-9);
  const a60 = run(60, (v, dt) => WC.dampAngle(v, 3, 14, dt)), a120 = run(120, (v, dt) => WC.dampAngle(v, 3, 14, dt));
  close(a60, a120, 1e-9);
  // 角度走最短路：從 179° 轉到 -179° 只轉 2°
  const a = WC.dampAngle(Math.PI - 0.01, -Math.PI + 0.01, 1000, 1);
  close(Math.abs(WC.wrapAngle(a - (-Math.PI + 0.01))), 0, 1e-6);
});

test('走近說話有遲滯：2 公尺內開始、4 公尺內不換人也不結束、超過才結束', () => {
  const npcs = [{ id: 'a', x: 0, z: 0 }, { id: 'b', x: 5, z: 0 }];
  assert.equal(WC.talkNext(null, { x: 2.5, z: 0 }, npcs), null, '2.5 m 外還不開始');
  assert.equal(WC.talkNext(null, { x: 1.5, z: 0 }, npcs), 'a');
  assert.equal(WC.talkNext('a', { x: 3.5, z: 0 }, npcs), 'a', '退到 3.5 m 還在聊，b 只差 1.5 m 也不會搶走');
  assert.equal(WC.talkNext('a', { x: 4.6, z: 0 }, npcs), 'b', '超過 4 m 結束，換成近的 b');
  assert.equal(WC.talkNext('a', { x: 9, z: 0 }, npcs), null);
  // 走過去停下、面向他才算「去找他」；背對擦身而過不算
  assert.equal(WC.approached({ x: 0, z: -1.5 }, 0, { x: 0, z: 0 }, true, false), true);
  assert.equal(WC.approached({ x: 0, z: -1.5 }, Math.PI, { x: 0, z: 0 }, true, false), false);
  assert.equal(WC.approached({ x: 0, z: -1.5 }, 0, { x: 0, z: 0 }, false, false), false);
});

test('回話照角色自己的思維：忙的時候依自己重視的事請老闆等、有追蹤事項會先問進度', () => {
  const role = { id: 'x', name: '測試員', post: '工程', mind: { asks: '這要怎麼驗收？', priorities: ['品質', '準時'] }, voice: { catchphrase: '交給我。' } };
  const busy = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => WC.composeReply({ role, state: { k: 'focus', n: '專心寫程式' }, period: '上午', seed: i }));
  assert.ok(busy.some(r => !r.accept && r.reason === 'busy' && r.lines[0].text.includes('品質')), '重視品質的人專心時會請老闆等');
  assert.ok(busy.some(r => r.accept), '但不是每次都拒絕（看當下）');
  const talks = [{ kind: 'progress', a: 'boss', b: 'x', topic: '小地圖', lines: [[0, '進度？'], [1, '已經修好，測過了。']] }];
  const f = WC.composeReply({ role, state: { k: 'coffee', n: '泡咖啡' }, period: '下午', talks, seed: 1 });
  assert.equal(f.reason, 'follow'); assert.ok(f.lines[0].text.includes('小地圖')); assert.equal(f.lines[1].text, '已經修好，測過了。');
  const e = WC.composeReply({ role, state: { k: 'coffee', n: '泡咖啡' }, period: '下午', inEvent: true });
  assert.equal(e.accept, false); assert.equal(e.reason, 'event');
  // 同樣輸入、同樣答案（測得穩）；尾句一定來自他自己的資料
  const r1 = WC.composeReply({ role, state: { k: 'coffee', n: '泡咖啡' }, period: '下午', seed: 's' }), r2 = WC.composeReply({ role, state: { k: 'coffee', n: '泡咖啡' }, period: '下午', seed: 's' });
  assert.deepEqual(J(r1), J(r2));
  assert.ok(['這要怎麼驗收？', '交給我。'].includes(r1.lines.at(-1).text));
});

test('小地圖座標：大樓外的點夾在圖邊，不畫到圖外', () => {
  const M = WC.mapTransform({ x0: -17.4, x1: 17.4, z0: -11.4, z1: 11.4 }, 176, 115);
  assert.deepEqual(J(M.to(-17.4, -11.4)), [0, 0]);
  const [u, v] = M.to(0, 0); close(u, 88, 1e-9); close(v, 57.5, 1e-9);
  assert.deepEqual(J(M.to(100, -100)), [176, 0]);
  assert.equal(M.inside(20, 0), false); assert.equal(M.inside(0, 0), true);
});

test('健身帳本：同一天同一項只記一次、高強度照 WHO 1:2 換算、只留 35 天', () => {
  const t = Date.UTC(2026, 11, 13, 2, 0);   // 台灣 12/13 10:00
  let L = { days: {} };
  let r = GC.settle(L, 'treadmill', t, CFG); assert.equal(r.applied, true); L = r.ledger;
  r = GC.settle(L, 'treadmill', t + 3600e3, CFG); assert.equal(r.applied, false, '同一天同一台不重複記');
  r = GC.settle(L, 'airbike', t, CFG); assert.equal(r.s.eq, CFG.session.minutes.aerobic * 2); L = r.ledger;
  r = GC.settle(L, 'squat', t, CFG); L = r.ledger;
  r = GC.settle(L, 'water', t, CFG); assert.equal(r.applied, false, '喝水不是訓練');
  const sum = GC.weekSummary(L, t, CFG);
  assert.equal(sum.aerobic, 30); assert.equal(sum.strengthDays, 1); assert.equal(sum.aerobicOk, false);
  // 台灣日期：UTC 16:30 已經是台灣隔天
  assert.equal(WC.dayKey(Date.UTC(2026, 11, 13, 16, 30)), '2026-12-14');
  for (let i = 1; i <= 40; i++) L = GC.settle(L, 'mat', t + i * 864e5, CFG).ledger;
  assert.ok(Object.keys(L.days).length <= 35);
  assert.throws(() => WC.settleStimulus(L, { cat: 'aerobic' }));
});

test('未定案公式不計算、沒量過的不編數字；教練建議看作息與本週帳本', () => {
  for (const k of Object.keys(CFG.formulas)) assert.equal(WC.formulaStatus(CFG, k).ready, false, `${k} 不可直接當定案`);
  const sum = GC.weekSummary({ days: {} }, Date.now(), CFG);
  const P = GC.bodyPanel(CFG, sum);
  assert.equal(P.bmi, 22.5);
  assert.deepEqual(J(P.rows.find(r => r[0] === '體脂率')), ['體脂率', '未量測']);
  assert.match(GC.coachAdvice(sum, 23.2, CFG), /23:00 要睡了/);
  assert.match(GC.coachAdvice(sum, 6.6, CFG), /06:30/);
  assert.match(GC.coachAdvice(sum, 15, CFG), /肌力 0 天/);
});

test('健身器材種類對得上 7F 健身房與大樓狀態（不會有點了沒反應的器材）', () => {
  const gym = fs.readFileSync(fileURLToPath(new URL('../dashboard/realism/7f-gym.js', import.meta.url)), 'utf8');
  const office = fs.readFileSync(fileURLToPath(new URL('../dashboard/office3d.js', import.meta.url)), 'utf8');
  const spotTypes = new Set([...gym.matchAll(/GYM\.spots\.push\([^;]*?type: '([a-z]+)'/g)].map(m => m[1]).concat([...gym.matchAll(/\{ id: '[^']+', type: '([a-z]+)'/g)].map(m => m[1])));
  spotTypes.delete('desk');
  for (const t of spotTypes) assert.ok(GC.TYPES[t], `7F 器材 ${t} 沒有對應`);
  for (const [k, t] of Object.entries(GC.TYPES)) if (t.state) assert.ok(office.includes(`k: '${t.state}'`), `${k} 的動作 ${t.state} 不存在`);
  assert.ok(office.includes("k: 'ow-free'"));
  const html = fs.readFileSync(fileURLToPath(new URL('../dashboard/office3d.html', import.meta.url)), 'utf8').replace(/(\.js)\?v=[^"]+/g, '$1');
  const order = ['data/gym-config.js', 'yuyu-office/core/world-core.js', 'yuyu-office/core/gym-core.js', 'openworld.js'].map(f => html.indexOf(`src="${f}"`));
  assert.ok(order.every(i => i > 0) && order.every((v, i) => !i || v > order[i - 1]), 'office3d.html 要先載入共用邏輯再載 openworld.js');
});

test('四條健身公式：仍是暫定、不計算；每條都有候選公式與文獻研究書可查', () => {
  const { WC, CFG } = load();
  for (const k of ['proteinCurve', 'lateSleepPenalty', 'deficit800', 'repsInReserve']) {
    const f = CFG.formulas[k];
    assert.equal(f.status, 'provisional', `${k} 定案前不可改成 approved`);
    assert.equal(WC.formulaStatus(CFG, k).ready, false);
    assert.ok(f.candidate && f.candidate.length > 20, `${k} 缺候選公式`);
    assert.ok(fs.existsSync(fileURLToPath(new URL('../' + f.evidence, import.meta.url))), `${k} 的研究書不存在`);
  }
});

test('戶外天氣接到老闆：室內不受影響；小雨撐傘、大雨與強風走慢、颱風最慢且不撐傘', () => {
  const ww = (W, out) => J(WC.weatherWalk(W, out));
  assert.deepEqual(ww({ rain: 1, typhoon: true }, false), { speedMul: 1, umbrella: false, key: 'in', note: '' });
  assert.equal(ww({ rain: 0, wind: 0.1 }, true).speedMul, 1);
  const r = ww({ rain: 0.4, wind: 0.2 }, true); assert.equal(r.umbrella, true); assert.equal(r.speedMul, 0.95);
  assert.equal(ww({ rain: 1, wind: 0.3 }, true).speedMul, 0.85);
  assert.equal(ww({ rain: 0, wind: 0.7 }, true).speedMul, 0.85);
  const t = ww({ rain: 0.9, wind: 0.9, typhoon: true }, true); assert.equal(t.speedMul, 0.6); assert.equal(t.umbrella, false); assert.match(t.note, /回室內/);
  const src = fs.readFileSync(fileURLToPath(new URL('../dashboard/openworld.js', import.meta.url)), 'utf8');
  assert.match(src, /moveBy\(mv\.dx \* wmul \* smul, mv\.dz \* wmul \* smul\)/, '移動要乘天氣係數');
  assert.match(src, /reduceMotion\.matches\) \{ S\.revealed = true/, '揭示鏡頭在減少動態時不做');
});
