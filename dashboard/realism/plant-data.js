/* B2 機房巡檢點與門檻（3D 辦公室和 tools/realism/plant-log.mjs 共用這一份）
 * 依台灣大樓機電值班常見的巡檢表：受電電壓、變壓器溫度、各泵浦壓力、水池水位、發電機油位電瓶、污水坑液位。
 * 數值是模擬機房的合理範圍，不代表真實大樓。 */
(function (G) {
  'use strict';
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  // room：elec 電氣室、pumps 泵浦室、tanks 水池區；x 是機房裡的位置（巡檢路線照 x 走）
  const POINTS = [
    { id: 'hv', room: 'elec', x: 11.5, name: '高壓受電盤 電壓', unit: 'kV', lo: 21.5, hi: 23.5, base: 22.6, swing: 0.25, dp: 2 },
    { id: 'tr', room: 'elec', x: 7.0, name: '1 號變壓器 線圈溫度', unit: '°C', lo: 0, hi: 95, base: 62, swing: 9, dp: 0, warm: 1 },
    { id: 'lv', room: 'elec', x: 2.0, name: '低壓總盤 電壓', unit: 'V', lo: 370, hi: 400, base: 382, swing: 4, dp: 0 },
    { id: 'pf', room: 'elec', x: -3.0, name: '功率因數', unit: '', lo: 0.92, hi: 1.0, base: 0.965, swing: 0.012, dp: 3 },
    { id: 'gen', room: 'elec', x: -9.5, name: '緊急發電機 油位', unit: '%', lo: 80, hi: 100, base: 92, swing: 3, dp: 0 },
    { id: 'bat', room: 'elec', x: -12.5, name: '發電機電瓶', unit: 'V', lo: 24.6, hi: 28.8, base: 27.1, swing: 0.4, dp: 1 },
    { id: 'wp', room: 'pumps', x: 10.0, name: '給水加壓泵 出口壓力', unit: 'kgf/cm²', lo: 3.5, hi: 5.5, base: 4.3, swing: 0.3, dp: 1 },
    { id: 'fp', room: 'pumps', x: 5.0, name: '消防泵 管網壓力', unit: 'kgf/cm²', lo: 7.0, hi: 9.5, base: 8.2, swing: 0.25, dp: 1 },
    { id: 'jp', room: 'pumps', x: 1.0, name: '消防補壓泵 啟動次數（兩小時）', unit: '次', lo: 0, hi: 3, base: 1, swing: 1, dp: 0, int: 1 },
    { id: 'sp', room: 'pumps', x: -0.5, name: '污水坑 液位', unit: '%', lo: 0, hi: 70, base: 35, swing: 15, dp: 0, rain: 1 },
    { id: 'tk', room: 'tanks', x: -6.0, name: '筏基蓄水池 水位', unit: '%', lo: 60, hi: 100, base: 84, swing: 6, dp: 0 },
    { id: 'ft', room: 'tanks', x: -13.0, name: '消防水池 水位', unit: '%', lo: 95, hi: 100, base: 98, swing: 1, dp: 0 },
  ];
  // 每天 08:00 交接班後，08 10 12 14 16 18 20 22 00 02 04 06 各巡一輪
  const ROUNDS = [8, 10, 12, 14, 16, 18, 20, 22, 0, 2, 4, 6];
  // 每天會遇到的狀況（不是每天都有）：讀數偏了就複查、處理
  const EVENTS = [
    { id: 'jp', why: '補壓泵兩小時跳了 5 次', fix: '沿消防管巡一圈，找到 3F 一顆試水閥沒關緊滴水，關緊後補壓泵恢復安靜', val: 5 },
    { id: 'sp', why: '污水坑液位 78%，抽水泵沒自動起動', fix: '手動切到另一台備用泵抽到 30%，浮球開關卡了頭髮和塑膠袋，清掉後自動模式恢復', val: 78 },
    { id: 'tr', why: '變壓器線圈 97°C', fix: '開電氣室第二台排風扇，確認負載沒超過額定，30 分鐘後降回 84°C，記下明天請廠商檢查散熱片', val: 97 },
    { id: 'bat', why: '發電機電瓶只剩 24.3 V', fix: '查充電器保險絲燒斷，換新後回升 26.8 V，排定本週發電機試車時再看一次', val: 24.3 },
  ];
  function dayEvent(key) { const h = hash(key + '機房出包'); if (h > 0.45) return null; const e = EVENTS[Math.floor(hash(key + '哪一個') * EVENTS.length) % EVENTS.length]; return Object.assign({ round: 1 + Math.floor(hash(key + '幾輪') * 6) }, e); }
  function reading(p, key, r, ctx = {}) {
    let v = p.base + (hash(key + p.id + r) - 0.5) * 2 * p.swing;
    if (p.warm) v += Math.sin((ROUNDS[r] - 8) / 24 * Math.PI * 2) * 6 + (ctx.hot ? 6 : 0);   // 下午用電多、天熱，變壓器比較熱
    if (p.rain && ctx.rain) v += 18;
    const ev = ctx.event; if (ev && ev.id === p.id && r === ev.round) v = ev.val;
    v = p.int ? Math.max(0, Math.round(v)) : +v.toFixed(p.dp);
    return { v, ok: v >= p.lo && v <= p.hi };
  }
  const PLANT = { POINTS, ROUNDS, EVENTS, dayEvent, reading, hash };
  if (typeof module !== 'undefined' && module.exports) module.exports = PLANT; else G.PLANT_DATA = PLANT;
})(typeof window !== 'undefined' ? window : globalThis);
