// 盤中層層篩選（漂價廳）：價位訊號要通過量、量價、內外盤、大單、委買委賣、大盤、法人、時段八道檢查，
// 站穩一段時間才報；碰到又退回的記成假突破／假跌破，不即時報，收盤報告再列。
// Quan 2026-12-02：「盤中監看要看量、加權指數、量化、量價、外資投信自營商等大資金買進賣出，特別注意假訊號，
// 盤中報給我的都要經過金融工作室的層層篩選。」
// 限制（照實寫）：外資、投信、自營商的盤中買賣官方不公布（15:00 後才有）→ 盤中用「大單＋內外盤」推估大資金方向、
// 用「昨天三大法人」當背景，兩者都標明是推估或昨天的。
// 純函式、不連網，方便離線測試（tests/finance.test.mjs）。

// 台股日內累積成交量占全天比例（估計值：開盤半小時與尾盤量大，中段平均）。[開盤後分鐘, 累積比例]
export const VOL_CURVE = [[0, 0], [5, 0.06], [15, 0.13], [30, 0.22], [60, 0.34], [120, 0.52], [180, 0.67], [240, 0.82], [265, 0.9], [270, 1]];
export function volFrac(min) {
  const m = Math.max(1, Math.min(270, min));
  for (let i = 1; i < VOL_CURVE.length; i++) { const [a, fa] = VOL_CURVE[i - 1], [b, fb] = VOL_CURVE[i]; if (m <= b) return fa + (fb - fa) * (m - a) / (b - a); }
  return 1;
}
// 量能步調：目前累積量 ÷（20 日均量 × 這個時間點通常已成交的比例）；1 倍＝和平常同速
export const volPace = (vol, avgVol, min) => vol != null && avgVol ? vol / (avgVol * volFrac(min)) : null;

const sum = s => String(s || '').split('_').map(Number).filter(Number.isFinite).reduce((a, b) => a + b, 0);
const firstNum = s => { const v = Number(String(s || '').split('_')[0]); return Number.isFinite(v) && v > 0 ? v : null; };

// 每檔的資金流追蹤：用相鄰兩次報價的累積量差，依成交價落在前一次的委賣價（外盤）或委買價（內盤）分類
export function newFlow() { return { lastV: null, lastBid: null, lastAsk: null, lastZ: null, win: [], outer: 0, inner: 0, bigBuy: 0, bigSell: 0 }; }
export function updateFlow(F, q, avgVol, intervalSec = 30) {
  const v = Number(q.v), z = Number(q.z) || null, bid = firstNum(q.b), ask = firstNum(q.a);
  if (Number.isFinite(v) && F.lastV != null && v >= F.lastV) {
    const dv = v - F.lastV;
    if (dv > 0) {
      let side = 0; // +1 外盤（主動買）、-1 內盤（主動賣）
      if (z != null && F.lastAsk != null && z >= F.lastAsk) side = 1;
      else if (z != null && F.lastBid != null && z <= F.lastBid) side = -1;
      else if (z != null && F.lastZ != null) side = Math.sign(z - F.lastZ);
      const perSlot = avgVol ? avgVol / (270 * 60 / intervalSec) : null; // 平常每一輪的量
      const big = perSlot ? dv >= Math.max(3 * perSlot, 20) : false;   // 大單：一輪的量超過平常 3 倍（且至少 20 張）
      F.win.push({ dv, side, big }); if (F.win.length > 10) F.win.shift(); // 最近 10 輪（約 5 分鐘）
      if (side > 0) F.outer += dv; else if (side < 0) F.inner += dv;
      if (big && side > 0) F.bigBuy += dv; if (big && side < 0) F.bigSell += dv;
    }
  }
  F.lastV = Number.isFinite(v) ? v : F.lastV; F.lastBid = bid ?? F.lastBid; F.lastAsk = ask ?? F.lastAsk; F.lastZ = z ?? F.lastZ;
  return F;
}
export function flowStats(F) {
  const o = F.win.filter(x => x.side > 0).reduce((a, x) => a + x.dv, 0), i = F.win.filter(x => x.side < 0).reduce((a, x) => a + x.dv, 0);
  const bigNet = F.win.filter(x => x.big).reduce((a, x) => a + x.side * x.dv, 0);
  return { outerShare: o + i ? o / (o + i) : null, dayOuterShare: F.outer + F.inner ? F.outer / (F.outer + F.inner) : null, bigNet, dayBigNet: F.bigBuy - F.bigSell };
}
// 五檔委買量合計 ÷ 委賣量合計
export const bookRatio = q => { const b = sum(q.f), a = sum(q.g); return a ? b / a : null; };

// 八道檢查。dir：+1 往上（突破壓力、碰到停利或成本）、-1 往下（跌破支撐、防守、停損）
// ctx：{ z, level, band, pace, flow:flowStats, book, idxChg, idxMove5, stockChg, instPrev, min }
export function screen(dir, ctx) {
  const ok = [], bad = [], na = [];
  const chk = (cond, good, poor, missing) => cond == null ? na.push(missing) : cond ? ok.push(good) : bad.push(poor);
  const beyond = dir * (ctx.z - ctx.level); const beyondOk = beyond >= Math.max(ctx.z * 0.001, (ctx.band || 0) * 0.15);
  chk(beyondOk ? true : false, `已${dir > 0 ? '站上' : '跌破'} ${(beyond / ctx.z * 100).toFixed(2)}%`, `只是${dir > 0 ? '剛碰到' : '剛擦到'}（超過不到 0.1% 或預警距離的 15%）`, '幅度：缺價格');
  chk(ctx.pace == null ? null : ctx.pace >= 1, `帶量（量能步調 ${ctx.pace?.toFixed(1)} 倍）`, `量縮（量能步調只有 ${ctx.pace?.toFixed(1)} 倍）`, '量能：沒有均量資料');
  const os = ctx.flow?.outerShare;
  chk(os == null ? null : dir > 0 ? os >= 0.55 : os <= 0.45, `近 5 分鐘${dir > 0 ? '外盤' : '內盤'} ${Math.round((dir > 0 ? os : 1 - os) * 100)}%（主動${dir > 0 ? '買' : '賣'}多）`, `近 5 分鐘${dir > 0 ? '外盤只有' : '內盤只有'} ${os == null ? '—' : Math.round((dir > 0 ? os : 1 - os) * 100)}%（量價方向不一致）`, '內外盤：還沒累積到成交');
  const bn = ctx.flow?.bigNet;
  chk(bn == null || bn === 0 ? null : Math.sign(bn) === dir, `大單${dir > 0 ? '買' : '賣'}方淨 ${Math.abs(bn)} 張（推估大資金同向）`, `大單反向淨 ${Math.abs(bn)} 張（推估大資金在${dir > 0 ? '賣' : '買'}）`, '大單：近 5 分鐘沒有');
  chk(ctx.book == null ? null : dir > 0 ? ctx.book >= 1 : ctx.book <= 1, `五檔委買÷委賣 ${ctx.book?.toFixed(2)}（掛單站同一邊）`, `五檔委買÷委賣 ${ctx.book?.toFixed(2)}（掛單站另一邊；掛單可撤，權重低）`, '五檔：沒有資料');
  const rel = ctx.stockChg != null && ctx.idxChg != null ? ctx.stockChg - ctx.idxChg : null;
  chk(ctx.idxMove5 == null && rel == null ? null : (ctx.idxMove5 != null && Math.sign(ctx.idxMove5) === dir) || (rel != null && dir * rel >= 1), `大盤同向或個股相對${dir > 0 ? '強' : '弱'}（相對指數 ${rel == null ? '—' : (rel >= 0 ? '+' : '') + rel.toFixed(2)}%）`, `大盤反向且個股沒有明顯相對${dir > 0 ? '強' : '弱'}（相對指數 ${rel == null ? '—' : (rel >= 0 ? '+' : '') + rel.toFixed(2)}%）`, '大盤：沒有指數報價');
  chk(ctx.instPrev == null || ctx.instPrev === 0 ? null : Math.sign(ctx.instPrev) === dir, `昨天三大法人${ctx.instPrev > 0 ? '買超' : '賣超'} ${Math.abs(ctx.instPrev).toLocaleString()} 張（同向）`, `昨天三大法人${ctx.instPrev > 0 ? '買超' : '賣超'} ${Math.abs(ctx.instPrev ?? 0).toLocaleString()} 張（反向）`, '昨天法人：查不到');
  chk(ctx.min == null ? null : ctx.min >= 10 && ctx.min <= 265, '不在開盤前 10 分鐘或尾盤集合競價', ctx.min < 10 ? '開盤前 10 分鐘（價格最容易來回）' : '尾盤集合競價時段', '時段：未知');
  const total = ok.length + bad.length;
  const isMag = t => /^(已站上|已跌破|只是)/.test(t);
  const others = [...ok.filter(t => !isMag(t)), ...bad.filter(t => !isMag(t))]; // 不含幅度那一道，預警與漲跌幅提醒用
  return { ok, bad, na, others, pass: ok.length, total, confirmed: beyondOk && total >= 4 && ok.length / total >= 0.6, beyondOk,
    // 不算幅度那一道的通過率（預警時還沒碰到，用這個看動能是不是真的）
    momentum: total > 1 ? (ok.length - (beyondOk ? 1 : 0)) / (total - 1) : null };
}
export const screenText = s => `篩選 ${s.pass}/${s.total} 過${s.ok.length ? `：${s.ok.join('、')}` : ''}${s.bad.length ? `｜沒過：${s.bad.join('、')}` : ''}${s.na.length ? `｜沒資料：${s.na.join('、')}` : ''}`;

// 待確認：碰到後至少站穩 confirmTicks 輪且篩選通過才報；退回另一邊＝假訊號；站穩但篩選一直不過，maxTicks 輪後報「條件不足」
export function judgePending(pd, dir, z, s, { confirmTicks = 2, maxTicks = 8 } = {}) {
  const holding = dir * (z - pd.level) >= 0;
  if (!holding) return { verdict: 'fake' };
  pd.held = (pd.held || 0) + 1;
  if (pd.held >= confirmTicks && s.confirmed) return { verdict: 'confirmed' };
  if (pd.held >= maxTicks) return { verdict: 'weak' };
  return { verdict: 'wait' };
}
