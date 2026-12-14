// 3D 剪輯音效・聲音提示表（cue sheet）產生器——純函式，可 import 也可命令列用
// 用法：node skills/video/3d-edit-sound/cue.mjs 時間軸.json [--fps 30] [--out 提示表.md]
// 時間軸.json：{ fps, cuts:[秒], events:[{ t:秒, what:'腳步'|'電梯到站'|…, n?:次數, surface?:'木地板'… }], music?:{ bpm, start } }
// 做的事：每個畫面事件配一筆音效（數量照事件、對齊到最近的影格）、分類給響度目標、檢查太擠／層級差太大／貼著剪點沒處理。
// 方法學自 Editroom、earshot 公開說明（MIT），只學方法、自己寫；不含任何音檔或對方的參數表。

// 分類響度目標（LUFS）與峰值上限（dBTP）：單發音效最大聲、環境床最小聲、音樂在中間；對白另外以 −14 整體交付
export const TARGETS = {
  單發: { lufs: -18, tp: -1, note: '單一動作（門、按鈕、到站鈴）' },
  連續: { lufs: -20, tp: -1, note: '重複動作（腳步、打字），每一下音色要有差' },
  環境: { lufs: -24, tp: -3, note: '底床（空調、人聲嗡嗡、雨），整段鋪滿、不搶戲' },
  音樂: { lufs: -16, tp: -1, note: '配樂（自己做或授權清楚的）' },
};
export const DELIVERY = { lufs: -14, tp: -1 };   // 和工作室 studio crew loudness 一致
export const LEVEL_SPREAD_DB = 2.5;              // 同一類音效彼此響度差不超過這個
const KIND = [
  [/腳步|打字|敲|翻頁|滴/, '連續'],
  [/空調|人聲|雨|風|街|海|嗡/, '環境'],
  [/音樂|配樂|鼓點/, '音樂'],
];
export const kindOf = what => (KIND.find(([re]) => re.test(String(what))) || [null, '單發'])[1];

// 一個事件要幾下：寫了 n 就照 n；複數詞（「們」「連續」「一串」）至少 3 下；其他 1 下
export function hits(ev) {
  if (Number.isInteger(ev.n) && ev.n > 0) return ev.n;
  return /們|連續|一串|一陣/.test(String(ev.what)) ? 3 : 1;
}
const snap = (t, fps) => Math.round(t * fps) / fps;

export function cueSheet(tl, { fps } = {}) {
  const F = fps || tl.fps || 30, cuts = (tl.cuts || []).slice().sort((a, b) => a - b), cues = [], warn = [];
  let k = 0;
  for (const ev of (tl.events || []).slice().sort((a, b) => a.t - b.t)) {
    const kind = kindOf(ev.what), n = hits(ev), gap = kind === '連續' ? (ev.gap || 0.45) : 0.25;
    for (let i = 0; i < n; i++) {
      const t = snap(ev.t + i * gap, F), id = 'Q' + String(++k).padStart(3, '0');
      // 每一下用不同變體（v1、v2…輪流），避免同一個聲音重複聽起來像機器
      cues.push({ id, t, frame: Math.round(t * F), what: ev.what, surface: ev.surface || '', kind, variant: 'v' + ((i % 4) + 1), target: TARGETS[kind].lufs, tp: TARGETS[kind].tp });
    }
  }
  // 貼著剪點（前後 2 影格內）的音效：要決定是跨剪點延續（J／L 剪）還是在剪點收掉，不能讓聲音被硬切
  for (const c of cues) { const near = cuts.find(x => Math.abs(x - c.t) <= 2 / F); if (near != null) { c.atCut = near; warn.push(`${c.id} ${c.what} 貼著 ${near}s 剪點：決定延續或收尾，尾巴要淡出`); } }
  // 太擠：同一秒內超過 6 個非環境音效，觀眾聽不出重點
  const per = {}; cues.filter(c => c.kind !== '環境').forEach(c => { const s = Math.floor(c.t); per[s] = (per[s] || 0) + 1; });
  Object.entries(per).filter(([, v]) => v > 6).forEach(([s, v]) => warn.push(`${s}s 這一秒有 ${v} 個音效，太擠：留最重要的、其他降或刪`));
  // 跟節拍：有配樂就把單發音效對到最近的拍點（差超過 1 影格才動）
  if (tl.music && tl.music.bpm > 0) {
    const beat = 60 / tl.music.bpm, s0 = tl.music.start || 0;
    cues.filter(c => c.kind === '單發').forEach(c => { const b = s0 + Math.round((c.t - s0) / beat) * beat, bs = snap(b, F); if (Math.abs(bs - c.t) > 1 / F && Math.abs(bs - c.t) < beat / 4) { c.beat = bs; } });
  }
  return { fps: F, cues, warn, targets: TARGETS, delivery: DELIVERY };
}

// 混完量測後檢查：同類響度差、峰值、交付總響度（measured：[{ id, lufs, tp }]、mix：{ lufs, tp }）
export function checkMix(sheet, measured = [], mix = null) {
  const bad = [], by = {};
  for (const m of measured) { const c = sheet.cues.find(x => x.id === m.id); if (!c) continue; (by[c.kind] = by[c.kind] || []).push(m); if (m.tp > c.tp) bad.push(`${m.id} 峰值 ${m.tp} dBTP 超過 ${c.tp}`); }
  for (const [kind, L] of Object.entries(by)) { const v = L.map(x => x.lufs), d = Math.max(...v) - Math.min(...v); if (d > LEVEL_SPREAD_DB) bad.push(`${kind} 類響度差 ${d.toFixed(1)} dB，超過 ${LEVEL_SPREAD_DB}`); }
  if (mix) { if (Math.abs(mix.lufs - DELIVERY.lufs) > 1) bad.push(`整體 ${mix.lufs} LUFS，交付要 ${DELIVERY.lufs}±1`); if (mix.tp > DELIVERY.tp) bad.push(`整體峰值 ${mix.tp} dBTP 超過 ${DELIVERY.tp}`); }
  return { ok: bad.length === 0, bad };
}

export function toMarkdown(sheet) {
  const L = [`# 聲音提示表（${sheet.fps} fps）`, '', '| 編號 | 秒 | 影格 | 畫面事件 | 地面／材質 | 類別 | 變體 | 目標 LUFS | 峰值上限 | 備註 |', '|---|---|---|---|---|---|---|---|---|---|'];
  for (const c of sheet.cues) L.push(`| ${c.id} | ${c.t.toFixed(3)} | ${c.frame} | ${c.what} | ${c.surface} | ${c.kind} | ${c.variant} | ${c.target} | ${c.tp} | ${[c.atCut != null ? '貼剪點' : '', c.beat != null ? `可對拍 ${c.beat.toFixed(3)}s` : ''].filter(Boolean).join('、')} |`);
  L.push('', `交付：整體 ${sheet.delivery.lufs} LUFS、峰值 ${sheet.delivery.tp} dBTP（studio crew loudness 量）`, '', '## 要處理', ...(sheet.warn.length ? sheet.warn.map(w => `- ${w}`) : ['- 無']));
  return L.join('\n') + '\n';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const fs = await import('node:fs'), a = process.argv.slice(2), f = a.find(x => !x.startsWith('--'));
  if (!f) { console.error('用法：node skills/video/3d-edit-sound/cue.mjs 時間軸.json [--fps 30] [--out 提示表.md]'); process.exit(1); }
  const opt = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  const sheet = cueSheet(JSON.parse(fs.readFileSync(f, 'utf8')), { fps: +opt('--fps') || undefined }), md = toMarkdown(sheet);
  if (opt('--out')) { fs.writeFileSync(opt('--out'), md); console.log(`✓ ${opt('--out')}（${sheet.cues.length} 筆、${sheet.warn.length} 項要處理）`); } else process.stdout.write(md);
}
