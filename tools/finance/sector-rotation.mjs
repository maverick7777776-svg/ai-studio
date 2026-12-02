// 族群輪動檢查（漂價廳）：Quan 12/03「短線買賣前要看標的產業有沒有被資金輪到；沒輪到而是別的族群在輪動，就重新篩選、隨機應變」。
// 做法：每個產業取昨天成交值最大的 10 檔當代表（上市＋上櫃同產業代碼合併），盤中抓這些股票的即時報價，算
//   相對強弱＝族群平均漲跌幅 − 加權指數漲跌幅
//   量比＝今天到目前「族群成交值占全部代表股成交值」÷ 昨天同一占比（>1 表示資金比昨天更集中到這個族群）
// 成立條件：相對大盤 ≥ +0.5% 且量比 ≥ 1.0。
// 限制（照實寫）：「成交值占比 vs 20 日均值」要 20 天逐檔歷史，盤中改用「對昨天」的占比；代表股只取前 10 大，小型股輪動可能看不到。
export const IND_NAME = { '01': '水泥', '02': '食品', '03': '塑膠', '04': '紡織', '05': '電機機械', '06': '電器電纜', '08': '玻璃陶瓷', '09': '造紙', '10': '鋼鐵', '11': '橡膠', '12': '汽車', '14': '建材營造', '15': '航運', '16': '觀光餐旅', '17': '金融保險', '18': '貿易百貨', '20': '其他', '21': '化學', '22': '生技醫療', '23': '油電燃氣', '24': '半導體', '25': '電腦及週邊', '26': '光電', '27': '通信網路', '28': '電子零組件', '29': '電子通路', '30': '資訊服務', '31': '其他電子', '32': '文化創意（遊戲）', '33': '農業科技', '35': '綠能環保', '36': '數位雲端', '37': '運動休閒', '38': '居家生活' };

// profileL/O：證交所 t187ap03_L、櫃買 mopsfin_t187ap03_O；dayL/O：STOCK_DAY_ALL、tpex_mainboard_quotes（昨天）
export function buildSectors({ profileL = [], profileO = [], dayL = [], dayO = [] }, top = 10) {
  const ind = {}, ex = {};
  for (const x of profileL) { ind[String(x['公司代號']).trim()] = String(x['產業別']).trim(); ex[String(x['公司代號']).trim()] = 'tse'; }
  for (const x of profileO) { ind[String(x.SecuritiesCompanyCode).trim()] = String(x.SecuritiesIndustryCode).trim(); ex[String(x.SecuritiesCompanyCode).trim()] = 'otc'; }
  const num = s => { const v = Number(String(s ?? '').replace(/,/g, '')); return Number.isFinite(v) ? v : 0; };
  const rows = [
    ...dayL.map(x => ({ code: String(x.Code).trim(), val: num(x.TradeValue), yHigh: num(x.HighestPrice) })),
    ...dayO.map(x => ({ code: String(x.SecuritiesCompanyCode).trim(), val: num(x.TransactionAmount), yHigh: num(x.High) })),
  ].filter(r => ind[r.code] && /^\d{4}$/.test(r.code) && r.val > 0);
  const S = {};
  for (const r of rows) (S[ind[r.code]] ||= []).push({ ...r, ex: ex[r.code] });
  for (const k of Object.keys(S)) { S[k].sort((a, b) => b.val - a.val); S[k] = S[k].slice(0, top); if (S[k].length < 3) delete S[k]; }
  return { sectors: S, industryOf: ind, exOf: ex };
}

// quotes：{ code: { z, y, v } }（v＝今天累積張數）；idxChg：加權指數今天漲跌幅
export function rankSectors(sectors, quotes, idxChg) {
  let allToday = 0, allY = 0; const out = [];
  for (const [k, list] of Object.entries(sectors)) {
    let n = 0, sum = 0, valT = 0, valY = 0;
    for (const s of list) { const q = quotes[s.code]; if (!q || q.z == null || !q.y) continue; n++; sum += (q.z / q.y - 1) * 100; valT += (q.v || 0) * 1000 * q.z; valY += s.val; }
    if (n < 3) continue;
    out.push({ k, name: IND_NAME[k] || k, n, avg: sum / n, valT, valY }); allToday += valT; allY += valY;
  }
  for (const r of out) { r.rel = idxChg == null ? null : r.avg - idxChg; r.volRatio = allToday && allY && r.valY ? (r.valT / allToday) / (r.valY / allY) : null; r.ok = r.rel != null && r.volRatio != null && r.rel >= 0.5 && r.volRatio >= 1;
    r.weak = r.rel != null && r.rel >= 0.5 && r.volRatio != null && r.volRatio < 1; } // 價漲量縮：只算弱訊號，不算輪動成立
  return out.sort((a, b) => (b.rel ?? -99) - (a.rel ?? -99));
}
// r：盤中排名那筆；mid：sectorStage 結果；ch：sectorChips（昨天）
export const rotationOk = (r, mid) => !!(r?.ok && (mid?.buyable ?? true));
export const sectorLine = (r, mid, ch) => {
  if (!r) return '族群：資料不足，輪動判斷不了';
  const intraday = `今日相對大盤 ${r.rel >= 0 ? '+' : ''}${r.rel.toFixed(2)}%、量比 ${r.volRatio?.toFixed(2) ?? '—'}${r.weak ? '（價漲量縮，弱訊號）' : ''}`;
  const midTxt = mid ? `；5 日相對強弱 ${mid.rs5 == null ? '—' : (mid.rs5 >= 0 ? '+' : '') + mid.rs5.toFixed(1) + '%'}、20 日 ${mid.rs20 == null ? '—' : (mid.rs20 >= 0 ? '+' : '') + mid.rs20.toFixed(1) + '%'}（${mid.stage}）` : '';
  const chTxt = ch && (ch.inst != null || ch.margin != null) ? `；昨天族群法人 ${ch.inst == null ? '—' : (ch.inst >= 0 ? '+' : '') + ch.inst.toLocaleString()} 張、融資 ${ch.margin == null ? '—' : (ch.margin >= 0 ? '+' : '') + ch.margin.toLocaleString()} 張` : '';
  const ok = rotationOk(r, mid);
  return `族群：${r.name}，${intraday}${midTxt}${chTxt} → 輪動${ok ? '成立' : r.ok ? '盤中轉強但中期還沒轉強（觀察，不新買）' : '不成立'}`;
};
export const leaders = (ranked, k = 3) => ranked.filter(r => r.ok).slice(0, k).map(r => `${r.name}（${r.rel >= 0 ? '+' : ''}${r.rel.toFixed(2)}%、量比 ${r.volRatio.toFixed(2)}）`);

// ---------- 中期階段：族群相對加權的 5 日、20 日強弱（Quan 12/03 v6：5 日 RS 上升且高於 20 日＝改善／領先可做，掉下來＝轉弱不新買） ----------
// 上櫃沒有分類指數可抓，所以一律用「代表股等權重」自組族群指數（上市用 STOCK_DAY、上櫃用 tradingStock），對加權指數算相對強弱。
// series：{ code: [{ d, c }] }（各代表股日收盤）；taiex：[{ d, c }]
export function sectorStage(series, taiex) {
  const tx = Object.fromEntries(taiex.map(x => [x.d, x.c]));
  const days = [...new Set(Object.values(series).flat().map(x => x.d))].filter(d => tx[d]).sort();
  const idx = []; let level = 100;
  for (let i = 1; i < days.length; i++) { const rets = Object.values(series).map(s => { const m = Object.fromEntries(s.map(x => [x.d, x.c])); return m[days[i]] && m[days[i - 1]] ? m[days[i]] / m[days[i - 1]] - 1 : null; }).filter(v => v != null);
    if (!rets.length) continue; level *= 1 + rets.reduce((a, b) => a + b, 0) / rets.length; idx.push({ d: days[i], rs: level / tx[days[i]] }); }
  if (idx.length < 21) return { stage: '資料不足', rs5: null, rs20: null };
  const now = idx.at(-1).rs, rs5 = (now / idx.at(-6).rs - 1) * 100, rs20 = (now / idx.at(-21).rs - 1) * 100;
  // 5 日相對強弱「上升且高於 20 日」＝改善／領先；5 日轉負＝轉弱；兩者都負＝落後
  const stage = rs5 > 0 && rs5 > rs20 ? '改善／領先' : rs5 > 0 ? '領先但動能放緩' : rs20 > 0 ? '轉弱' : '落後';
  return { stage, rs5, rs20, buyable: rs5 > 0 && rs5 > rs20 };
}
// 族群籌碼彙總（張）：inst＝{code: 三大法人買賣超}，margin＝{code: 融資增減}
export function sectorChips(list, inst, margin) {
  let i = 0, m = 0, ni = 0, nm = 0; for (const s of list) { if (inst[s.code] != null) { i += inst[s.code]; ni++; } if (margin[s.code] != null) { m += margin[s.code]; nm++; } }
  return { inst: ni ? i : null, margin: nm ? m : null };
}

// 族群裡最強的前 k 檔（短線找標的用）：相對大盤、量比（今天成交值 ÷ 昨天同時段應有的成交值）、離前日高
import { volFrac } from './intraday-filter.mjs';
export function topStocks(list, quotes, idxChg, min, k = 3) {
  return list.map(s => { const q = quotes[s.code]; if (!q || q.z == null || !q.y) return null;
    const chg = (q.z / q.y - 1) * 100; const valT = (q.v || 0) * 1000 * q.z;
    return { code: s.code, name: q.n || s.code, z: q.z, rel: idxChg == null ? chg : chg - idxChg, volRatio: s.val ? valT / (s.val * volFrac(min)) : null, toHigh: s.yHigh ? (q.z / s.yHigh - 1) * 100 : null, yHigh: s.yHigh };
  }).filter(Boolean).sort((a, b) => b.rel - a.rel).slice(0, k);
}
export const topLine = t => `${t.code} ${t.name} ${t.z}（相對大盤 ${t.rel >= 0 ? '+' : ''}${t.rel.toFixed(2)}%、量比 ${t.volRatio?.toFixed(2) ?? '—'}、離前日高 ${t.yHigh ?? '—'} ${t.toHigh == null ? '' : (t.toHigh >= 0 ? '+' : '') + t.toHigh.toFixed(2) + '%'}）`;
