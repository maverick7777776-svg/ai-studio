/* 數據播報牆・核心規則（純函式，瀏覽器與 node 測試共用）
 * 2026-12-14 21:13 老闆交代：學 learn.invest 新貼文的「做法」（原文 Threads 雲端 429 讀不到 → 卡關，只照老闆描述的方法做）：
 *   1. 一張靜態資訊圖當底，游標／播放頭沿時間軸掃過去；
 *   2. 紅、藍兩條線，交叉點是故事重點：游標掃到交叉時亮起來，兩邊數值都顯示；
 *   3. 分析師站在新聞牆前，跟著掃描進度講解。
 * 這裡只管「資料 → 讀數、交叉點、故事節點、講解稿」；畫面在 dashboard/realism/newswall.js。
 * 交叉點與讀數一律從資料算，不寫死任何來源的數字；資料可換成真的（貼 CSV 或上傳檔）。
 * 不抄原貼文的版面、文字、數據與視覺識別。量化只當證據層，不是買賣訊號。
 */
(function (root) {
  'use strict';
  const str = v => String(v == null ? '' : v);
  const SOURCE = { id: 'learn-invest-scan', name: 'learn.invest 新貼文（Threads）的播報做法', url: 'https://www.threads.com/@learn.invest/post/Dg7hJrips03', status: '卡關',
    note: '雲端讀取回 HTTP 429，原文沒讀到；只照老闆描述的三個方法做（靜態圖＋掃描游標、紅藍交叉點、分析師新聞牆講解），版面、文字、數據、配色都是工作室自己設計' };

  // 預設資料：自編練習資料（不是真實數據），畫面上會標「示範資料」。真資料請貼 CSV 或上傳檔。
  const months = (y0, m0, n) => Array.from({ length: n }, (_, i) => { const m = m0 - 1 + i; return `${y0 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, '0')}`; });
  const PRESETS = [
    { id: 'demo', title: '示範：兩條自編練習線', demo: true, unit: '點', source: '自編練習資料，不是真實數據',
      labels: months(2024, 1, 24),
      red: { name: '紅線', values: [20, 22, 23, 25, 28, 31, 35, 38, 37, 34, 30, 27, 26, 28, 31, 36, 41, 45, 48, 52, 55, 57, 60, 63] },
      blue: { name: '藍線', values: [40, 39, 39, 38, 36, 35, 33, 32, 31, 31, 32, 33, 34, 34, 33, 33, 32, 31, 31, 30, 30, 29, 29, 28] } },
    { id: 'demo-flat', title: '示範：一直沒交叉', demo: true, unit: '%', source: '自編練習資料，不是真實數據',
      labels: months(2025, 1, 12),
      red: { name: '紅線', values: [12, 12.5, 13, 13.4, 13.1, 13.8, 14.2, 14.9, 15.3, 15.1, 15.8, 16.4] },
      blue: { name: '藍線', values: [8, 8.2, 8.1, 8.6, 9, 9.3, 9.1, 9.6, 10, 10.4, 10.2, 10.9] } },
  ];

  /* ---------- 資料：CSV 讀寫與檢查 ---------- */
  // 格式：第一列「時間,紅線名稱,藍線名稱」；之後每列「時間,紅值,藍值」。可加「# 標題: …」「# 單位: …」「# 出處: …」。
  function parseCSV(text, { title = '自訂資料' } = {}) {
    const meta = { 標題: title, 單位: '', 出處: '' }, rows = [];
    const tab = /\t/.test(str(text));   // 有 Tab 就用 Tab 分欄（數字裡可以有千分位逗號）
    str(text).replace(/\r/g, '').split('\n').forEach(line => {
      const t = line.trim(); if (!t) return;
      const m = /^#\s*(標題|單位|出處)\s*[:：]\s*(.*)$/.exec(t); if (m) { meta[m[1]] = m[2].trim(); return; }
      if (t.startsWith('#')) return;
      rows.push(t.split(tab ? /\t/ : /,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c => c.trim().replace(/^"|"$/g, '')));
    });
    if (rows.length < 4) return { ok: false, why: '至少要一列表頭＋三列資料' };
    const head = rows[0]; if (head.length < 3) return { ok: false, why: '每列要三欄：時間、紅線、藍線' };
    const num = c => { const v = Number(str(c).replace(/[,\s%]/g, '')); return Number.isFinite(v) ? v : NaN; };
    const labels = [], rv = [], bv = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i]; if (r.length < 3) return { ok: false, why: `第 ${i + 1} 列欄位不夠` };
      const a = num(r[1]), b = num(r[2]); if (!Number.isFinite(a) || !Number.isFinite(b)) return { ok: false, why: `第 ${i + 1} 列有不是數字的值` };
      labels.push(r[0] || String(i)); rv.push(a); bv.push(b);
    }
    if (labels.length > 2000) return { ok: false, why: '最多 2000 列' };
    return { ok: true, series: { id: 'custom', title: meta.標題 || title, demo: false, unit: meta.單位, source: meta.出處 || '使用者提供（未核對）', labels, red: { name: head[1] || '紅線', values: rv }, blue: { name: head[2] || '藍線', values: bv } } };
  }
  function toCSV(s) {
    const out = [`# 標題: ${s.title}`]; if (s.unit) out.push(`# 單位: ${s.unit}`); if (s.source) out.push(`# 出處: ${s.source}`);
    out.push(['時間', s.red.name, s.blue.name].join(','));
    s.labels.forEach((l, i) => out.push([l, s.red.values[i], s.blue.values[i]].join(','))); return out.join('\n');
  }
  function valid(s) { return !!(s && s.labels && s.red && s.blue && s.labels.length >= 3 && s.red.values.length === s.labels.length && s.blue.values.length === s.labels.length); }

  /* ---------- 計算：插值、交叉點、讀數 ---------- */
  const last = s => s.labels.length - 1;
  const clampPos = (s, p) => Math.max(0, Math.min(last(s), +p || 0));
  function valueAt(vals, p) { const i = Math.floor(p), f = p - i; if (i >= vals.length - 1) return vals[vals.length - 1]; return vals[i] + (vals[i + 1] - vals[i]) * f; }
  function labelAt(s, p) { const i = Math.round(clampPos(s, p)); return s.labels[i]; }
  // 交叉：差值（紅－藍）變號的地方，線性內插到精確位置；剛好相等的點只算一次
  function crossings(s) {
    if (!valid(s)) return [];
    const d = s.labels.map((_, i) => s.red.values[i] - s.blue.values[i]), out = [];
    let prevSign = Math.sign(d[0]), prevIdx = 0;
    for (let i = 1; i < d.length; i++) {
      const sg = Math.sign(d[i]); if (sg === 0) continue;   // 先跳過相等點，等下一個非零值決定方向
      if (prevSign !== 0 && sg !== prevSign) {
        const z = d.slice(prevIdx + 1, i).findIndex(v => v === 0);
        const pos = z >= 0 ? prevIdx + 1 + z : prevIdx + d[prevIdx] / (d[prevIdx] - d[i]);
        const v = valueAt(s.red.values, pos);
        out.push({ pos: +pos.toFixed(4), from: prevIdx, to: i, between: `${s.labels[prevIdx]}～${s.labels[i]}`, label: labelAt(s, pos), red: v, blue: valueAt(s.blue.values, pos), dir: sg > 0 ? 'red-up' : 'red-down' });
      }
      prevSign = sg; prevIdx = i;
    }
    return out;
  }
  const HIT = 0.35;   // 游標離交叉點 0.35 個時間格以內算「掃到交叉」
  function readout(s, p) {
    const pos = clampPos(s, p), r = valueAt(s.red.values, pos), b = valueAt(s.blue.values, pos), gap = r - b, X = crossings(s);
    const hit = X.find(c => Math.abs(c.pos - pos) <= HIT) || null, next = X.find(c => c.pos > pos + HIT) || null, passed = X.filter(c => c.pos <= pos + HIT).length;
    return { pos, label: labelAt(s, pos), red: r, blue: b, gap, leader: Math.abs(gap) <= 1e-3 * Math.max(1, Math.abs(r), Math.abs(b)) ? '平手' : gap > 0 ? s.red.name : s.blue.name, crossing: hit, next, passed, total: X.length, progress: last(s) ? pos / last(s) : 1 };
  }
  const fmt = (v, unit = '') => { const a = Math.abs(v), d = a >= 1000 ? 0 : a >= 100 ? 1 : 2; return Number(v).toLocaleString('zh-TW', { maximumFractionDigits: d, minimumFractionDigits: 0 }) + (unit ? ' ' + unit : ''); };

  /* ---------- 故事節點與講解稿（全部從資料算） ---------- */
  function beats(s) {
    if (!valid(s)) return [];
    const X = crossings(s), u = s.unit, R = s.red.name, B = s.blue.name, out = [];
    const lead = (r, b) => (r > b ? `${R}在上面，多 ${fmt(r - b, u)}` : r < b ? `${B}在上面，多 ${fmt(b - r, u)}` : '兩條線一樣高');
    const r0 = s.red.values[0], b0 = s.blue.values[0];
    out.push({ kind: 'open', pos: 0, title: '起點', text: `從 ${s.labels[0]} 開始看：${R} ${fmt(r0, u)}、${B} ${fmt(b0, u)}，${lead(r0, b0)}。${X.length ? `這段一共會交叉 ${X.length} 次，跟著游標看。` : '這段兩條線沒有交叉，重點看差距怎麼變。'}` });
    X.forEach((c, k) => out.push({ kind: 'cross', pos: c.pos, title: `第 ${k + 1} 次交叉`, cross: c,
      text: `停在這裡：${c.between}之間，${R}${c.dir === 'red-up' ? '從下面往上穿過' : '從上面往下跌破'}${B}，交叉時兩邊都約 ${fmt(c.red, u)}。這之後換${c.dir === 'red-up' ? R : B}在上面。` }));
    // 差距最大的一點（不和交叉點重疊）
    let wi = 0; s.labels.forEach((_, i) => { if (Math.abs(s.red.values[i] - s.blue.values[i]) > Math.abs(s.red.values[wi] - s.blue.values[wi])) wi = i; });
    if (!X.some(c => Math.abs(c.pos - wi) < 1) && wi !== 0 && wi !== last(s)) out.push({ kind: 'widest', pos: wi, title: '差距最大', text: `差距最大在 ${s.labels[wi]}：${R} ${fmt(s.red.values[wi], u)}、${B} ${fmt(s.blue.values[wi], u)}，${lead(s.red.values[wi], s.blue.values[wi])}。` });
    const n = last(s), rn = s.red.values[n], bn = s.blue.values[n];
    out.push({ kind: 'close', pos: n, title: '終點', text: `到 ${s.labels[n]}：${R} ${fmt(rn, u)}、${B} ${fmt(bn, u)}，${lead(rn, bn)}。${R}這段${rn >= r0 ? '漲' : '跌'}了 ${fmt(Math.abs(rn - r0), u)}，${B}${bn >= b0 ? '漲' : '跌'}了 ${fmt(Math.abs(bn - b0), u)}。` });
    return out.sort((a, b) => a.pos - b.pos);
  }
  // 依游標位置：目前的故事節點、分析師這一句、新聞牆三塊面板
  function narrate(s, p) {
    const rd = readout(s, p), B = beats(s), u = s.unit;
    const cur = rd.crossing ? B.find(b => b.kind === 'cross' && b.cross.pos === rd.crossing.pos) : B.filter(b => b.pos <= rd.pos + 1e-6).slice(-1)[0] || B[0];
    const atBeat = Math.abs(cur.pos - rd.pos) <= HIT || (cur.kind === 'close' && rd.pos >= last(s) - HIT);
    const live = `現在掃到 ${rd.label}：${s.red.name} ${fmt(rd.red, u)}、${s.blue.name} ${fmt(rd.blue, u)}，${rd.leader === '平手' ? '剛好平手' : `${rd.leader}領先 ${fmt(Math.abs(rd.gap), u)}`}。${rd.next ? `下一個交叉在 ${rd.next.between}。` : rd.total ? '後面沒有交叉了。' : ''}`;
    const line = atBeat ? cur.text : live;
    return { readout: rd, beat: cur, atBeat, highlight: !!rd.crossing, line,
      panels: { headline: rd.crossing ? `交叉！${s.red.name} ${rd.crossing.dir === 'red-up' ? '上穿' : '跌破'} ${s.blue.name}` : atBeat ? cur.title : `掃描中・${rd.label}`,
        readout: [`${s.red.name} ${fmt(rd.red, u)}`, `${s.blue.name} ${fmt(rd.blue, u)}`, `差距 ${fmt(Math.abs(rd.gap), u)}（${rd.leader === '平手' ? '平手' : rd.leader + '領先'}）`],
        caption: line, ticker: B.map(b => ({ title: b.title, pos: b.pos, on: b === cur })) } };
  }
  // 播放：用牆上時間（秒）推進，整段預設 16 秒掃完；到底自動停
  function step(st, s, dtSec) {
    if (!st.playing) return st; const n = last(s), speed = (n / 16) * (st.speed || 1);
    const pos = Math.min(n, st.pos + Math.max(0, dtSec) * speed); return { ...st, pos, playing: pos < n };
  }
  function jump(s, p, dir) { const B = beats(s); if (dir > 0) { const b = B.find(q => q.pos > p + 0.01); return b ? b.pos : last(s); } const L = B.filter(q => q.pos < p - 0.01); return L.length ? L[L.length - 1].pos : 0; }

  /* ---------- 存檔（LIFE_CORE：版本＋校驗碼＋壞檔退備份） ---------- */
  const SAVE_KEY = 'yuyu.newswall.v1';
  function emptyScan() { return { presetId: 'demo', custom: null, pos: 0, speed: 1 }; }
  function cleanScan(b) { const s = b && typeof b === 'object' ? b : {}; return { presetId: PRESETS.some(p => p.id === s.presetId) || s.presetId === 'custom' ? s.presetId : 'demo', custom: valid(s.custom) ? s.custom : null, pos: Math.max(0, +s.pos || 0), speed: [0.5, 1, 2].includes(+s.speed) ? +s.speed : 1 }; }
  function seriesOf(st) { return st.presetId === 'custom' && st.custom ? st.custom : (PRESETS.find(p => p.id === st.presetId) || PRESETS[0]); }
  function pack(LC, st, now) { return JSON.stringify(LC ? LC.makeSave(cleanScan(st), { now }) : { version: 1, data: cleanScan(st) }); }
  function unpack(LC, raw, backups = []) {
    if (!raw) return { ok: false, data: emptyScan() };
    if (LC) { const r = LC.parseSave(raw, backups); return r && r.ok ? { ok: true, data: cleanScan(r.data) } : { ok: false, data: emptyScan() }; }
    try { return { ok: true, data: cleanScan(JSON.parse(raw).data) }; } catch (e) { return { ok: false, data: emptyScan() }; }
  }

  const API = { SOURCE, PRESETS, HIT, SAVE_KEY, parseCSV, toCSV, valid, valueAt, crossings, readout, beats, narrate, step, jump, fmt, emptyScan, seriesOf, pack, unpack };
  if (typeof module === 'object' && module.exports) module.exports = API;
  root.SCAN_CORE = API;
})(typeof window !== 'undefined' ? window : globalThis);
