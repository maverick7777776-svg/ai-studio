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
    ...dayL.map(x => ({ code: String(x.Code).trim(), val: num(x.TradeValue) })),
    ...dayO.map(x => ({ code: String(x.SecuritiesCompanyCode).trim(), val: num(x.TransactionAmount) })),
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
  for (const r of out) { r.rel = idxChg == null ? null : r.avg - idxChg; r.volRatio = allToday && allY && r.valY ? (r.valT / allToday) / (r.valY / allY) : null; r.ok = r.rel != null && r.volRatio != null && r.rel >= 0.5 && r.volRatio >= 1; }
  return out.sort((a, b) => (b.rel ?? -99) - (a.rel ?? -99));
}
export const sectorLine = r => r ? `族群：${r.name}，今日相對大盤 ${r.rel >= 0 ? '+' : ''}${r.rel.toFixed(2)}%、量比 ${r.volRatio?.toFixed(2) ?? '—'}（成交值占比對昨天），輪動${r.ok ? '成立' : '不成立'}` : '族群：資料不足，輪動判斷不了';
export const leaders = (ranked, k = 3) => ranked.filter(r => r.ok).slice(0, k).map(r => `${r.name}（${r.rel >= 0 ? '+' : ''}${r.rel.toFixed(2)}%、量比 ${r.volRatio.toFixed(2)}）`);
