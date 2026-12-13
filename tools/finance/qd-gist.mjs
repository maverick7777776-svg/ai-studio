// 量序輸出 → 一句話重點（大樓裡角色講話、看板用）。只取公開欄位；risk 不帶價位。
// gist(cmd, text) → 字串（最多約 60 字）；解析失敗就回空字串，由呼叫端退回摘要。
const J = (t) => { try { return JSON.parse(t); } catch { return null; } };
const md = (s) => (s ? `${s.slice(5, 7)}/${s.slice(8, 10)}` : '?');
const lots = (n) => `${n >= 0 ? '+' : ''}${Math.round(n / 1000).toLocaleString('en-US')} 張`;

export function gist(cmd, text) {
  const t = String(text || '');
  try {
    if (cmd === 'version') {
      const sha = /本機：(\w{7})/.exec(t)?.[1];
      const behind = /原本落後 (\d+) 個提交/.exec(t)?.[1];
      return sha ? `量序 ${sha}，${behind ? `原本落後 ${behind} 個提交，已更新` : '已是最新'}` : '';
    }
    if (cmd === 'pack') {
      const j = J(t); if (!j) return '';
      const k = j['最新日K'] || {}; const rev = (j['月營收'] || [])[0]; const val = (j['估值'] || [])[0];
      const inst = (j['三大法人近5日'] || [])[0]; const fx = inst?.rows?.find((r) => r.name === '外資');
      return [`資料到 ${md(j['資料到'])} 收 ${k.close ?? '?'}`,
        rev ? `${rev.date.replace('-', '/')} 營收年增 ${rev.yoy >= 0 ? '+' : ''}${rev.yoy.toFixed(1)}%` : '',
        val ? `本益比 ${val.pe}` : '', fx ? `外資 ${lots(fx.net)}` : ''].filter(Boolean).join('，');
    }
    if (cmd === 'vp') {
      const j = J(t); if (!j) return '';
      if (!j.ready) return `量價口訣不判定（${j.reason || '資料不足'}）`;
      const hits = (j.hits || []).map((h) => `${h.label || h.id}${h.verdict ? `（${h.verdict}）` : ''}`);
      return `${md(j.date)} 量比 ${j.volumeRatio}、位階 ${j.position}；${hits.length ? hits.join('、') : j.verdict || '沒有符合的口訣'}`;
    }
    if (cmd === 'structure') {
      const j = J(t); if (!j) return '';
      const hits = (j['命中'] || []).slice(-3).map((h) => `${md(h.date)} ${h.label}${h.state === 'confirmed' ? '（已確認）' : ''}`);
      return hits.length ? `結構：${hits.join('、')}` : `結構掃描沒有命中${j['原因'] ? `（${j['原因']}）` : ''}`;
    }
    if (cmd === 'patterns') {
      const j = J(t); if (!j) return '';
      const p = (j['最近型態'] || []).slice(-2).map((h) => `${md(h.date)} ${h.label}`);
      return p.length ? `最近型態：${p.join('、')}` : '近期沒有型態命中';
    }
    if (cmd === 'levels') {
      const close = /收盤 ([\d.]+)（(\d{4}-\d{2}-\d{2})）/.exec(t);
      const row = (name) => new RegExp(`\\| ${name} \\| ([^|]+) \\|`).exec(t)?.[1]?.trim();
      const p1 = row('第一壓力'), stop = row('最後防守（停損）');
      return close ? `收 ${close[1]}（${md(close[2])}）${p1 ? `，第一壓力 ${p1}` : ''}${stop ? `，最後防守 ${stop}` : ''}` : '';
    }
    if (cmd === 'rules') {
      const n = (t.match(/【\d+\.\d+｜/g) || []).length;
      const first = /【(\d+\.\d+)｜([^｜]+)｜/.exec(t);
      return n ? `讀了 ${n} 條規則${first ? `（從 ${first[1]} ${first[2]} 起）` : ''}` : '';
    }
    if (cmd === 'risk') {
      const st = /"status":\s*"([^"]+)"/.exec(t)?.[1]; const r = /"r":\s*([\d.]+|null)/.exec(t)?.[1];
      return st ? `風險試算：${st}${r && r !== 'null' ? `，R ${r}` : ''}` : '';
    }
    if (cmd === 'fund') {
      const n = /一般產業（不含金融保險）(\d+) 家/.exec(t)?.[1];
      return n === undefined ? '財務體質篩跑完' : n === '0' ? '財務體質篩：抓不到全市場財報，0 家，待核' : `財務體質篩：${n} 家進池`;
    }
    if (cmd === 'verify') {
      const ok = (t.match(/：通過/g) || []).length, bad = (t.match(/：失敗/g) || []).length;
      return ok + bad ? `量序自我檢查 ${ok} 項通過${bad ? `、${bad} 項失敗` : ''}` : '';
    }
    if (cmd === 'scan') {
      const n = (t.match(/待核|查不到/g) || []).length;
      return `16 層全面量化跑完${n ? `，${n} 處待核` : ''}`;
    }
  } catch { /* 回空字串 */ }
  return '';
}
