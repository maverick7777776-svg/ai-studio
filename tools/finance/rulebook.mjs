// 法則、理論、訊號總庫（漂價廳）：給 stock-scan.mjs 用，補 patterns.mjs 以外的所有規則。
// Quan 2026-12-02：「所有法則、理論、信號」「我說的是全部、所有」。
// 每一項都回傳 { fam, k, v, sig? }：fam＝家族、k＝名稱、v＝今天的狀態描述、sig＝今天成立的訊號名稱（沒有就不放）。
// 只描述規則狀態，不是買賣建議；倉位公式只做試算示範。

const sma = (a, k, i = a.length - 1) => i + 1 < k ? null : a.slice(i + 1 - k, i + 1).reduce((s, x) => s + x, 0) / k;
const smaArr = (a, k) => a.map((_, i) => sma(a, k, i));
const ema = (a, k) => { const m = 2 / (k + 1); let e = a[0]; return a.map(x => (e = x * m + e * (1 - m))); };
const std = (a, k, i = a.length - 1) => { const m = sma(a, k, i); if (m == null) return null; return Math.sqrt(a.slice(i + 1 - k, i + 1).reduce((s, x) => s + (x - m) ** 2, 0) / k); };
const hh = (R, k, end = R.length) => Math.max(...R.slice(Math.max(0, end - k), end).map(x => x.h));
const ll = (R, k, end = R.length) => Math.min(...R.slice(Math.max(0, end - k), end).map(x => x.l));
const pct = (a, b) => (a / b - 1) * 100;
const f1 = v => v == null || !Number.isFinite(v) ? '—' : Number(v).toFixed(1);
const f2 = v => v == null || !Number.isFinite(v) ? '—' : Number(v).toFixed(2);
const md = d => d.slice(5).replace('-', '/');
const rank = (arr, v) => { const a = arr.filter(x => x != null && Number.isFinite(x)); return a.length ? a.filter(x => x <= v).length / a.length * 100 : null; };

export function analyzeRules(R, ctx = {}) {
  const out = []; const N = R.length, i = N - 1, x = R[i];
  const add = (fam, k, v, sig) => out.push({ fam, k, v, ...(sig ? { sig } : {}) });
  if (N < 60) { add('全部', '資料', '日線不到 60 天，大部分規則不判讀'); return out; }
  const c = R.map(y => y.c), v = R.map(y => y.v), h = R.map(y => y.h), l = R.map(y => y.l);
  const M = k => sma(c, k), Mp = (k, back) => sma(c, k, i - back);
  const atr14 = ctx.atr || null;

  // ===== 一、看盤 App 的選股條件（逐條對照） =====
  const m5 = M(5), m10 = M(10), m20 = M(20), m60 = M(60);
  const shortUp = [0, 1, 2].some(b => c[i - b - 1] <= Mp(5, b + 1) && c[i - b] > Mp(5, b) && c[i - b] > Mp(10, b));
  add('App 選股條件', '短期走勢翻強（3 天內）', shortUp ? '成立：3 天內收盤由下往上站上 5 日線且在 10 日線之上' : '沒有成立', shortUp ? '短期走勢翻強' : null);
  const v20 = sma(v, 20, i - 1); const vr = v20 ? x.v / v20 : null;
  add('App 選股條件', '買氣突然放大（2 倍）', vr ? `今天量是前 20 日均量 ${f2(vr)} 倍${vr >= 2 ? '，成立' : '，沒有成立'}` : '查不到', vr >= 2 ? '買氣放大 2 倍' : null);
  const hi52Close = k => Math.max(...c.slice(Math.max(0, k - 239), k + 1));
  const newHi3 = [0, 1, 2].some(b => c[i - b] >= hi52Close(i - b) && i - b >= 239);
  add('App 選股條件', '股價創近一年新高（3 天內，收盤）', N < 240 ? `只有 ${N} 天資料，用全部資料判斷：${[0, 1, 2].some(b => c[i - b] >= Math.max(...c.slice(0, i - b + 1))) ? '成立' : '沒有'}` : newHi3 ? '成立' : '沒有成立', newHi3 ? '一年新高' : null);
  const hi120 = hh(R, 120, N - 1); const near = pct(hi120, x.c);
  add('App 選股條件', '接近 120 日前高（3% 內）', `離 120 日最高 ${hi120} 還有 ${f1(near)}%${near <= 3 && near >= 0 ? '，成立' : x.c > hi120 ? '，已超過前高' : '，沒有成立'}`, near <= 3 && near >= 0 ? '接近前高' : null);
  add('App 選股條件', '站上 10 日線', x.c > m10 ? `成立（收盤 ${x.c}、10 日線 ${f2(m10)}）` : `沒有（收盤 ${x.c}、10 日線 ${f2(m10)}）`);
  add('App 選股條件', '止跌回升 K 線訊號（3 天內）', ctx.candles?.length ? ctx.candles.join('、') : '近 3 天沒有錘子、吞噬、晨星等止跌型 K 線');

  // ===== 二、均線家族 =====
  const spread = (ks) => { const ms = ks.map(M); if (ms.some(m => m == null)) return null; return (Math.max(...ms) - Math.min(...ms)) / x.c * 100; };
  const sp = spread([5, 10, 20, 60]);
  add('均線法則', '均線糾結（5／10／20／60）', sp == null ? '資料不足' : `四條均線最大差距 ${f1(sp)}%${sp < 3 ? '，糾結中（方向未定，等突破或跌破）' : '，已發散'}`, sp != null && sp < 3 ? '均線糾結' : null);
  const e8 = ema(c, 8), e21 = ema(c, 21), e55 = ema(c, 55);
  add('均線法則', '費氏均線 8／21／55（蕭明道等人常用）', `${e8[i] > e21[i] && e21[i] > e55[i] ? '多頭排列' : e8[i] < e21[i] && e21[i] < e55[i] ? '空頭排列' : '糾結'}；8 日 ${f2(e8[i])}、21 日 ${f2(e21[i])}、55 日 ${f2(e55[i])}`);
  const crosses = [];
  for (const [a, b] of [[5, 20], [10, 60], [20, 60], [60, 120], [60, 240]]) { if (M(b) == null || Mp(b, 1) == null) continue;
    if (Mp(a, 1) <= Mp(b, 1) && M(a) > M(b)) crosses.push(`${a} 日線上穿 ${b} 日線（黃金交叉）`); if (Mp(a, 1) >= Mp(b, 1) && M(a) < M(b)) crosses.push(`${a} 日線下穿 ${b} 日線（死亡交叉）`); }
  add('均線法則', '均線交叉（5/20、10/60、20/60、60/120、60/240）', crosses.length ? crosses.join('；') : '今天沒有交叉', crosses[0]);
  const yearBias = c.map((y, k) => { const m = sma(c, 24, k); return m ? pct(y, m) : null; }).slice(-240); const b24 = yearBias.at(-1);
  add('均線法則', '乖離率極端（和自己一年比）', `24 日乖離 ${f1(b24)}%，在自己一年乖離的第 ${f1(rank(yearBias, b24))} 百分位${rank(yearBias, b24) >= 95 ? '（正乖離偏大）' : rank(yearBias, b24) <= 5 ? '（負乖離偏大）' : ''}；用自己的分布比固定 ±10% 更適合不同波動的股票`);
  const m150 = M(150), m200 = M(200), m200p = Mp(200, 20), m50 = M(50);

  // ===== 三、趨勢階段理論 =====
  if (m150 && Mp(150, 20)) {
    const s = pct(m150, Mp(150, 20)); const above = x.c > m150;
    const stage = s > 1 && above ? '第 2 階段（上升）：30 週線上揚、股價在上方' : s < -1 && !above ? '第 4 階段（下跌）：30 週線下彎、股價在下方' : Math.abs(s) <= 1 && pct(x.c, ll(R, 120)) > 30 ? '第 3 階段（做頭）：漲一段後 30 週線走平' : Math.abs(s) <= 1 ? '第 1 階段（打底）：30 週線走平、股價繞著它' : above ? '過渡（股價在 30 週線上，但線仍下彎）' : '過渡（股價跌破 30 週線，但線仍上揚）';
    add('趨勢理論', 'Weinstein 四階段（30 週＝150 日線）', `${stage}；150 日線 20 天變化 ${f1(s)}%`, /第 2 階段|第 4 階段/.test(stage) ? stage.slice(0, 6) : null);
  } else add('趨勢理論', 'Weinstein 四階段', '日線不到 170 天，算不出 150 日線斜率');
  if (m200 && m200p && m50 && m150) {
    const lo52 = ll(R, 240), hi52 = hh(R, 240);
    const rs = ctx.rs;
    const conds = [[x.c > m150 && x.c > m200, '股價在 150 與 200 日線上'], [m150 > m200, '150 日線在 200 日線上'], [m200 > m200p, '200 日線至少一個月上揚'], [m50 > m150 && m50 > m200, '50 日線在 150、200 日線上'], [x.c > m50, '股價在 50 日線上'], [x.c >= lo52 * 1.3, '比 52 週低點高 30% 以上'], [x.c >= hi52 * 0.75, '在 52 週高點 25% 以內'], [rs == null ? null : rs >= 70, rs == null ? '相對強度 ≥70（大盤資料沒抓到）' : `相對強度 ${f1(rs)}（≥70）`]];
    const ok = conds.filter(z => z[0] === true).length, known = conds.filter(z => z[0] != null).length;
    add('趨勢理論', 'Minervini 趨勢模板（8 條）', `符合 ${ok}/${known}：${conds.map(z => `${z[0] == null ? '？' : z[0] ? '✓' : '✗'}${z[1]}`).join('、')}`, ok === known ? '趨勢模板全符合' : null);
  } else add('趨勢理論', 'Minervini 趨勢模板', `日線 ${N} 天，200 日線要再加 20 天才能判斷斜率`);
  // Wyckoff：區間內的彈簧（假跌破）與上衝（假突破）
  { const box = R.slice(-41, -1), top = Math.max(...box.map(y => y.h)), bot = Math.min(...box.map(y => y.l)), w = pct(top, bot);
    const last5 = R.slice(-5); const spring = w < 20 && last5.some(y => y.l < bot && y.c > bot); const up = w < 20 && last5.some(y => y.h > top && y.c < top);
    add('趨勢理論', 'Wyckoff 威科夫（區間測試）', w >= 20 ? `近 40 天高低差 ${f1(w)}%，不是交易區間` : `近 40 天區間 ${bot}–${top}（寬 ${f1(w)}%）；${spring ? '近 5 天出現「彈簧」：盤中跌破區間低點但收回區間內（吸籌測試）' : up ? '近 5 天出現「上衝」：盤中突破區間高點但收回區間內（派發測試）' : '近 5 天沒有彈簧或上衝'}；吸籌／派發的階段判斷要配合量，屬人工判讀`, spring ? 'Wyckoff 彈簧' : up ? 'Wyckoff 上衝' : null); }

  // ===== 四、突破系統 =====
  { // 達瓦斯箱：高點連 3 天沒被超過成箱頂，之後低點連 3 天沒破成箱底
    let top = null, bot = null, ti = -1;
    for (let k = N - 60; k < N - 3; k++) { if (h[k] >= hh(R, 20, k + 1) && h[k + 1] < h[k] && h[k + 2] < h[k] && h[k + 3] < h[k]) { top = h[k]; ti = k; } }
    if (top) { const after = R.slice(ti + 1); const lowI = after.reduce((m, y, k) => y.l < after[m].l ? k : m, 0); bot = after[lowI].l; }
    add('突破系統', 'Darvas 達瓦斯箱', top ? `最近的箱子 ${bot}–${top}（箱頂在 ${md(R[ti].d)}）；收盤 ${x.c > top ? '已突破箱頂' : x.c < bot ? '已跌破箱底' : '在箱內'}` : '近 60 天沒有形成箱子', top && x.c > top ? '達瓦斯突破' : top && x.c < bot ? '達瓦斯跌破' : null); }
  { const base = R.slice(-21, -1), bt = Math.max(...base.map(y => y.h)), bb = Math.min(...base.map(y => y.l)), w = pct(bt, bb), vv = sma(v, 50, i - 1);
    const piv = w < 12 && x.c > bt && vv && x.v > vv * 1.4;
    add('突破系統', 'Livermore 李佛摩關鍵點', `前 20 天整理區 ${bb}–${bt}（寬 ${f1(w)}%）；${piv ? '今天帶量（50 日均量 1.4 倍以上）收在整理區上方，關鍵點突破成立' : w >= 12 ? '整理區太寬，不算關鍵點整理' : '今天沒有帶量突破'}`, piv ? '李佛摩關鍵點' : null); }
  { // 杯柄：左杯緣 → 回檔 12–35% → 回到左緣 5% 內 → 柄（5–20 天、回檔 < 12%）
    let txt = '近 150 天沒有符合規則的杯柄', sg = null;
    const W = R.slice(-150); if (W.length >= 60) { const L = W.slice(0, -25); const li = L.reduce((m, y, k) => y.h > L[m].h ? k : m, 0); const lip = L[li].h; const cupLow = Math.min(...W.slice(li).map(y => y.l)); const depth = pct(lip, cupLow) ; const ri = W.findIndex((y, k) => k > li + 20 && y.h >= lip * 0.95);
      if (depth >= 12 / 0.88 - 100 + 0 && pct(lip, cupLow) >= 13.6 && pct(lip, cupLow) <= 54 && ri > 0) { const handle = W.slice(ri); const hl = Math.min(...handle.map(y => y.l)), hdepth = pct(Math.max(...handle.map(y => y.h)), hl);
        if (handle.length >= 5 && handle.length <= 25 && hdepth < 13.6) { txt = `左杯緣 ${md(W[li].d)} ${lip}、杯底 ${cupLow}（深 ${f1((1 - cupLow / lip) * 100)}%）、${md(W[ri].d)} 回到杯緣附近，柄 ${handle.length} 天回檔 ${f1((1 - hl / Math.max(...handle.map(y => y.h))) * 100)}%；${x.c > lip ? '已突破杯緣' : '還沒突破杯緣'}`; sg = x.c > lip ? '杯柄突破' : null; }
        else txt = `有杯形（左緣 ${lip}、杯底 ${cupLow}），但柄不符合（${handle.length} 天、回檔 ${f1((1 - hl / Math.max(...handle.map(y => y.h))) * 100)}%）`; } }
    add('突破系統', "O'Neil 杯柄型態", txt, sg); }
  { // VCP：最近幾次回檔幅度一次比一次小、量一次比一次少
    const sw = []; let pk = null; for (let k = N - 120; k < N; k++) { if (k < 5 || k > N - 3) continue; const isH = h[k] === Math.max(...h.slice(k - 5, k + 3)); const isL = l[k] === Math.min(...l.slice(k - 5, k + 3)); if (isH) pk = { k, p: h[k] }; else if (isL && pk) { sw.push({ d: pct(pk.p, l[k]) / (pk.p / l[k]) , depth: (1 - l[k] / pk.p) * 100, vol: sma(v, k - pk.k + 1, k) }); pk = null; } }
    const s3 = sw.slice(-3); const vcp = s3.length === 3 && s3[0].depth > s3[1].depth && s3[1].depth > s3[2].depth && s3[2].depth < 10 && s3[2].vol < s3[0].vol;
    add('突破系統', 'Minervini VCP 波動收縮', s3.length ? `最近回檔幅度：${s3.map(z => f1(z.depth) + '%').join(' → ')}${vcp ? '，一次比一次小且量縮，VCP 成立' : '，沒有逐次收縮'}` : '轉折不夠', vcp ? 'VCP' : null); }
  { const rng = R.slice(-7).map(y => y.h - y.l); const nr7 = rng.at(-1) === Math.min(...rng); const inside = x.h <= R[i - 1].h && x.l >= R[i - 1].l;
    add('突破系統', 'NR7／內包線（波動壓縮）', `${nr7 ? '今天是 7 天內振幅最小的一天（NR7）' : '不是 NR7'}；${inside ? '今天是內包線（高低都在昨天範圍內）' : '不是內包線'}；壓縮後常出現較大波動，方向不定`, nr7 && inside ? 'NR7＋內包' : nr7 ? 'NR7' : inside ? '內包線' : null); }
  { const cs = [['C 當季 EPS 成長', ctx.epsYoY == null ? null : ctx.epsYoY >= 25, ctx.epsYoY == null ? '要去年同季 EPS，OpenAPI 只有本期' : `年增 ${f1(ctx.epsYoY)}%`], ['A 年度盈餘成長', null, '要 3 年年報，還沒接'], ['N 新高／新產品', x.c >= hh(R, 240) * 0.95, `離一年高點 ${f1(pct(hh(R, 240), x.c))}%`], ['S 股本小、供給少', ctx.capital == null ? null : ctx.capital < 5e9, ctx.capital == null ? '查不到股本' : `實收資本額 ${f1(ctx.capital / 1e8)} 億`], ['L 領導股（相對強度）', ctx.rs == null ? null : ctx.rs >= 80, ctx.rs == null ? '大盤資料沒抓到' : `相對強度 ${f1(ctx.rs)}`], ['I 法人認養', ctx.instNet == null ? null : ctx.instNet > 0, ctx.instNet == null ? '查不到' : `近 10 日法人合計 ${ctx.instNet.toLocaleString()} 張`], ['M 大盤方向', ctx.mktUp == null ? null : ctx.mktUp, ctx.mktUp == null ? '查不到' : ctx.mktUp ? '加權指數在 60 日線上' : '加權指數在 60 日線下']];
    add('突破系統', "O'Neil CANSLIM（7 項）", cs.map(z => `${z[1] == null ? '？' : z[1] ? '✓' : '✗'}${z[0]}（${z[2]}）`).join('；')); }

  // ===== 五、更多指標 =====
  { const mid = M(20), sd = std(c, 20), up = mid + 2 * sd, dn = mid - 2 * sd, pb = (x.c - dn) / (up - dn) * 100, bw = 4 * sd / mid * 100;
    const bws = c.map((_, k) => { const m = sma(c, 20, k), s = std(c, 20, k); return m ? 4 * s / m * 100 : null; }).slice(-120);
    const ema20 = ema(c, 20)[i], tr = R.map((y, k) => k ? Math.max(y.h - y.l, Math.abs(y.h - R[k - 1].c), Math.abs(y.l - R[k - 1].c)) : y.h - y.l), a20 = sma(tr, 20);
    const kU = ema20 + 1.5 * a20, kD = ema20 - 1.5 * a20, squeeze = up < kU && dn > kD;
    add('指標', '布林通道（20, 2）', `上軌 ${f2(up)}、中軌 ${f2(mid)}、下軌 ${f2(dn)}；%B ${f1(pb)}（>100 在上軌外、<0 在下軌外）；帶寬 ${f1(bw)}%，在近 120 天第 ${f1(rank(bws, bw))} 百分位${rank(bws, bw) <= 10 ? '（帶寬極窄，布林收口）' : ''}`, rank(bws, bw) <= 10 ? '布林收口' : pb > 100 ? '突破布林上軌' : pb < 0 ? '跌破布林下軌' : null);
    add('指標', 'Keltner 通道／TTM Squeeze', `Keltner（20 EMA ± 1.5 ATR）${f2(kD)}–${f2(kU)}；${squeeze ? '布林通道整個縮進 Keltner 裡面：擠壓中' : '沒有擠壓'}`, squeeze ? 'TTM 擠壓' : null); }
  { const e12 = ema(c, 12), e26 = ema(c, 26), dif = e12.map((a, k) => a - e26[k]), dea = ema(dif, 9), osc = dif[i] - dea[i], oscP = dif[i - 1] - dea[i - 1];
    add('指標', 'MACD（12, 26, 9）', `DIF ${f2(dif[i])}、MACD ${f2(dea[i])}、柱 ${f2(osc)}；${oscP <= 0 && osc > 0 ? '今天柱狀體翻正（黃金交叉）' : oscP >= 0 && osc < 0 ? '今天柱狀體翻負（死亡交叉）' : osc > 0 ? (osc > oscP ? '紅柱放大' : '紅柱縮小') : (osc < oscP ? '綠柱放大' : '綠柱縮小')}；DIF ${dif[i] > 0 ? '在零軸上' : '在零軸下'}`, oscP <= 0 && osc > 0 ? 'MACD 黃金交叉' : oscP >= 0 && osc < 0 ? 'MACD 死亡交叉' : null); }
  { // RSI 6/12
    const rsi = k => { let g = 0, s = 0; for (let j = i - k + 1; j <= i; j++) { const d = c[j] - c[j - 1]; if (d > 0) g += d; else s -= d; } return s === 0 ? 100 : 100 - 100 / (1 + g / s); };
    add('指標', 'RSI 6／12（台股常用）', `RSI6 ${f1(rsi(6))}、RSI12 ${f1(rsi(12))}${rsi(6) > 80 ? '（短線過熱區）' : rsi(6) < 20 ? '（短線超賣區）' : ''}`); }
  { // 一目均衡表
    const mid = (k, end) => (hh(R, k, end) + ll(R, k, end)) / 2; const tk = mid(9, N), kj = mid(26, N), tkP = mid(9, N - 1), kjP = mid(26, N - 1);
    const sa = (mid(9, N - 26) + mid(26, N - 26)) / 2, sb = mid(52, N - 26), cloudTop = Math.max(sa, sb), cloudBot = Math.min(sa, sb);
    const pos = x.c > cloudTop ? '在雲上' : x.c < cloudBot ? '在雲下' : '在雲裡'; const tkx = tkP <= kjP && tk > kj ? '轉換線上穿基準線' : tkP >= kjP && tk < kj ? '轉換線下穿基準線' : tk > kj ? '轉換線在基準線上' : '轉換線在基準線下';
    const chikou = x.c > c[i - 26] ? '遲行線在 26 天前價格之上' : '遲行線在 26 天前價格之下';
    const three = x.c > cloudTop && tk > kj && x.c > c[i - 26], threeD = x.c < cloudBot && tk < kj && x.c < c[i - 26];
    add('指標', '一目均衡表', `轉換線 ${f2(tk)}、基準線 ${f2(kj)}、雲 ${f2(cloudBot)}–${f2(cloudTop)}；股價${pos}、${tkx}、${chikou}${three ? '；三役好轉' : threeD ? '；三役逆轉' : ''}`, three ? '一目三役好轉' : threeD ? '一目三役逆轉' : /上穿|下穿/.test(tkx) ? tkx : null); }
  { // 寶塔線（三線翻轉）
    const bricks = []; let dir = 0; for (const p of c.slice(-120)) { if (!bricks.length) { bricks.push({ hi: p, lo: p, up: true }); continue; } const last = bricks.at(-1); const look = bricks.slice(-3); const hi3 = Math.max(...look.map(b => b.hi)), lo3 = Math.min(...look.map(b => b.lo));
      if (last.up ? p > last.hi : p < last.lo) bricks.push({ hi: last.up ? p : last.lo, lo: last.up ? last.hi : p, up: last.up }); else if (last.up ? p < lo3 : p > hi3) { bricks.push({ hi: last.up ? last.lo : p, lo: last.up ? p : last.hi, up: !last.up }); dir++; } }
    const lb = bricks.at(-1), streak = (() => { let s = 0; for (let k = bricks.length - 1; k >= 0 && bricks[k].up === lb.up; k--) s++; return s; })();
    add('指標', '寶塔線（三線翻轉）', `目前${lb.up ? '紅' : '黑'}塔，連 ${streak} 根${streak === 1 ? '（剛翻轉）' : ''}`, streak === 1 ? (lb.up ? '寶塔翻紅' : '寶塔翻黑') : null); }
  { const ar = R.slice(-25); const hiI = 24 - ar.map(y => y.h).lastIndexOf(Math.max(...ar.map(y => y.h))), loI = 24 - ar.map(y => y.l).lastIndexOf(Math.min(...ar.map(y => y.l)));
    const au = (25 - hiI) / 25 * 100, ad = (25 - loI) / 25 * 100; add('指標', 'Aroon（25）', `Aroon 上 ${f1(au)}、下 ${f1(ad)}${au > 70 && ad < 30 ? '（新高頻繁，偏強）' : ad > 70 && au < 30 ? '（新低頻繁，偏弱）' : ''}`); }
  { // 量能類
    const mfv = R.map(y => y.h === y.l ? 0 : ((y.c - y.l) - (y.h - y.c)) / (y.h - y.l) * y.v); const cmf = mfv.slice(-20).reduce((a, b) => a + b, 0) / v.slice(-20).reduce((a, b) => a + b, 0);
    let obv = 0; const ob = c.map((p, k) => (obv += k ? (p > c[k - 1] ? v[k] : p < c[k - 1] ? -v[k] : 0) : 0)); const obvUp = ob[i] > ob[i - 20], pUp = x.c > c[i - 20];
    const tp = R.map(y => (y.h + y.l + y.c) / 3); let pos = 0, neg = 0; for (let k = i - 13; k <= i; k++) { const f = tp[k] * v[k]; if (tp[k] > tp[k - 1]) pos += f; else if (tp[k] < tp[k - 1]) neg += f; } const mfi = neg === 0 ? 100 : 100 - 100 / (1 + pos / neg);
    let vu = 0, vd = 0, vs = 0; for (let k = i - 25; k <= i; k++) { if (c[k] > c[k - 1]) vu += v[k]; else if (c[k] < c[k - 1]) vd += v[k]; else vs += v[k]; } const VR = (vu + vs / 2) / ((vd + vs / 2) || 1) * 100;
    add('量能指標', 'OBV 能量潮', `20 天 OBV ${obvUp ? '上升' : '下降'}、股價 ${pUp ? '上升' : '下降'}${obvUp !== pUp ? '：量價背離' : '：量價同向'}`, obvUp !== pUp ? 'OBV 背離' : null);
    add('量能指標', 'CMF 蔡金資金流（20）', `${f2(cmf)}${cmf > 0.1 ? '（收盤多在當天高檔，資金流入）' : cmf < -0.1 ? '（收盤多在當天低檔，資金流出）' : ''}`);
    add('量能指標', 'MFI 資金流量（14）', `${f1(mfi)}${mfi > 80 ? '（過熱）' : mfi < 20 ? '（超賣）' : ''}`);
    add('量能指標', 'VR 容量比率（26）', `${f1(VR)}%${VR > 350 ? '（量能過熱區）' : VR < 70 ? '（量能低迷區）' : ''}`);
    let AR1 = 0, AR2 = 0, BR1 = 0, BR2 = 0, CR1 = 0, CR2 = 0; for (let k = i - 25; k <= i; k++) { const y = R[k], p = R[k - 1]; AR1 += y.h - y.o; AR2 += y.o - y.l; BR1 += Math.max(0, y.h - p.c); BR2 += Math.max(0, p.c - y.l); const pm = (p.h + p.l + p.c) / 3; CR1 += Math.max(0, y.h - pm); CR2 += Math.max(0, pm - y.l); }
    add('量能指標', 'AR 人氣、BR 意願、CR 能量（26）', `AR ${f1(AR1 / AR2 * 100)}、BR ${f1(BR1 / BR2 * 100)}、CR ${f1(CR1 / CR2 * 100)}（100 附近為均衡）`);
    // 凹洞量後第二次量能突破 5 日均量
    const vm5 = smaArr(v, 5); const crossesV = []; for (let k = i - 19; k <= i; k++) if (v[k - 1] <= vm5[k - 1] && v[k] > vm5[k]) crossesV.push(k); const dent = Math.min(...v.slice(-20)) < (sma(v, 60) || 1) * 0.5;
    add('量價法則', '凹洞量＋第二次量能突破均量', `近 20 天${dent ? '有凹洞量（量低於 60 日均量一半）' : '沒有凹洞量'}；量突破 5 日均量 ${crossesV.length} 次${dent && crossesV.length >= 2 && crossesV.at(-1) === i ? '，今天是凹洞量後的再次放量' : ''}`, dent && crossesV.length >= 2 && crossesV.at(-1) === i ? '凹洞量後再放量' : null); }
  { const t1 = ema(ema(ema(c, 12), 12), 12); const trix = (t1[i] / t1[i - 1] - 1) * 100, trixP = (t1[i - 1] / t1[i - 2] - 1) * 100;
    add('指標', 'TRIX（12）', `${f2(trix)}${trixP <= 0 && trix > 0 ? '，今天翻正' : trixP >= 0 && trix < 0 ? '，今天翻負' : ''}`);
    const bp = (k) => { let s = 0, t = 0; for (let j = i - k + 1; j <= i; j++) { const lo = Math.min(l[j], c[j - 1]), hi = Math.max(h[j], c[j - 1]); s += c[j] - lo; t += hi - lo; } return s / t; };
    const uo = 100 * (4 * bp(7) + 2 * bp(14) + bp(28)) / 7; add('指標', '終極震盪指標 UO（7/14/28）', `${f1(uo)}${uo > 70 ? '（偏熱）' : uo < 30 ? '（偏冷）' : ''}`);
    const dma = M(10) - M(50); add('指標', 'DMA 平行線差（10, 50）', `${f2(dma)}（${dma > 0 ? '短均在長均上' : '短均在長均下'}）`);
    const rsiArr = (() => { const o = []; for (let k = 15; k < N; k++) { let g = 0, s = 0; for (let j = k - 13; j <= k; j++) { const d = c[j] - c[j - 1]; if (d > 0) g += d; else s -= d; } o.push(s === 0 ? 100 : 100 - 100 / (1 + g / s)); } return o; })();
    const w14 = rsiArr.slice(-14), sr = (rsiArr.at(-1) - Math.min(...w14)) / ((Math.max(...w14) - Math.min(...w14)) || 1) * 100; add('指標', 'Stochastic RSI（14）', `${f1(sr)}${sr > 80 ? '（高檔）' : sr < 20 ? '（低檔）' : ''}`);
    const e13 = ema(c, 13), bull = x.h - e13[i], bear = x.l - e13[i], bearP = R[i - 1].l - e13[i - 1];
    add('指標', '多空角力（Elder Bull/Bear Power）', `多方 ${f2(bull)}、空方 ${f2(bear)}${bear < 0 && bear > bearP ? '；空方轉弱（仍為負但比昨天小）' : ''}`, bear < 0 && bear > bearP && e13[i] > e13[i - 1] ? 'Elder 空方轉弱' : null); }

  // ===== 六、更多 K 線組合 =====
  { const K = []; const body = y => Math.abs(y.c - y.o), rg = y => (y.h - y.l) || 1e-9, up20 = pct(x.c, c[i - 10]) > 5, dn20 = pct(x.c, c[i - 10]) < -5;
    const [a, b, z] = R.slice(-3);
    const lowSh = y => Math.min(y.o, y.c) - y.l, upSh = y => y.h - Math.max(y.o, y.c);
    if (up20 && lowSh(z) >= 2 * body(z) && upSh(z) <= body(z)) K.push('吊人線（漲一段後出現長下影）');
    if (b.c > b.o && z.o > b.h && z.c < (b.o + b.c) / 2 && z.c > b.o) K.push('烏雲罩頂');
    if (b.c < b.o && z.o < b.l && z.c > (b.o + b.c) / 2 && z.c < b.o) K.push('貫穿線（曙光初現）');
    if (body(b) / rg(b) > 0.6 && z.h < Math.max(b.o, b.c) && z.l > Math.min(b.o, b.c)) K.push(body(z) / rg(z) < 0.1 ? '十字孕線' : (b.c > b.o ? '空頭母子（孕線）' : '多頭母子（孕線）'));
    if (body(z) > (atr14 || rg(z)) * 1.5) K.push(z.c > z.o ? '長紅 K' : '長黑 K');
    if (z.l > b.h) K.push('向上跳空'); if (z.h < b.l) K.push('向下跳空');
    if (Math.abs(z.h - b.h) / z.h < 0.002 && up20) K.push('平頭頂（兩天高點一樣）'); if (Math.abs(z.l - b.l) / z.l < 0.002 && dn20) K.push('平頭底（兩天低點一樣）');
    const isl = (() => { for (let k = i - 10; k < i - 1; k++) { if (k < 1) continue; const gU = R[k].l > R[k - 1].h, gD = R[k].h < R[k - 1].l; if (!gU && !gD) continue; for (let j = k + 1; j <= i; j++) { if (gU && R[j].h < R[j - 1].l && R.slice(k, j).every(y => y.l > R[k - 1].h)) return `島狀反轉（頂）：${md(R[k].d)} 跳空上漲、${md(R[j].d)} 跳空下跌`; if (gD && R[j].l > R[j - 1].h && R.slice(k, j).every(y => y.h < R[k - 1].l)) return `島狀反轉（底）：${md(R[k].d)} 跳空下跌、${md(R[j].d)} 跳空上漲`; } } return null; })(); if (isl) K.push(isl);
    add('K 線組合', '吊人、烏雲罩頂、貫穿、母子、十字孕、長紅黑、跳空、平頭、島狀反轉', K.length ? K.join('、') : '近 3 天沒有出現', K.find(k => /島狀|烏雲|貫穿|吊人/.test(k))?.split('：')[0]); }
  { // 三重頂底、V 形
    const lows = [], highs = []; for (let k = N - 150; k < N - 3; k++) { if (k < 5) continue; if (l[k] === Math.min(...l.slice(k - 5, k + 4))) lows.push({ k, p: l[k] }); if (h[k] === Math.max(...h.slice(k - 5, k + 4))) highs.push({ k, p: h[k] }); }
    const tri = (arr) => { const s = arr.slice(-3); if (s.length < 3) return false; const mx = Math.max(...s.map(z => z.p)), mn = Math.min(...s.map(z => z.p)); return (mx - mn) / mn < 0.04 && s[2].k - s[0].k >= 20; };
    const v10 = pct(c[i - 10], Math.min(...c.slice(-10))), vUp = pct(x.c, Math.min(...c.slice(-10)));
    const txt = [tri(lows) ? `三重底：${lows.slice(-3).map(z => `${md(R[z.k].d)} ${z.p}`).join('、')}` : null, tri(highs) ? `三重頂：${highs.slice(-3).map(z => `${md(R[z.k].d)} ${z.p}`).join('、')}` : null, v10 > 10 && vUp > 10 ? `V 形反轉：10 天內先跌 ${f1(v10)}% 再彈 ${f1(vUp)}%` : null].filter(Boolean);
    add('型態', '三重頂底、V 形反轉', txt.length ? txt.join('；') : '近 150 天沒有', txt[0]?.split('：')[0]); }

  // ===== 七、相對強度與大盤連動 =====
  if (ctx.rs != null) add('相對強度', '相對大盤強度（RS）', `近 6 個月股價漲跌 ${f1(ctx.ret6)}%、加權指數 ${f1(ctx.mkt6)}%；RS 分數 ${f1(ctx.rs)}（50＝和大盤一樣）${ctx.beta != null ? `；Beta ${f2(ctx.beta)}（大盤動 1%，這檔平均動 ${f2(ctx.beta)}%）` : ''}`);
  else add('相對強度', '相對大盤強度、Beta', '加權指數歷史沒抓到 → 查不到');
  if (ctx.contra != null) add('籌碼法則', '法人逆勢買超', ctx.contra.length ? `近 10 天大盤跌超過 0.5% 的日子裡，法人仍買超：${ctx.contra.join('、')}` : '近 10 天大盤明顯下跌的日子，法人沒有逆勢買超', ctx.contra.length ? '法人逆勢買超' : null);

  // ===== 八、波動、風險與資金管理公式 =====
  { const ret = c.slice(-21).map((p, k, a) => k ? Math.log(p / a[k - 1]) : null).filter(z => z != null); const sd = Math.sqrt(ret.reduce((s, r) => s + r * r, 0) / ret.length - (ret.reduce((s, r) => s + r, 0) / ret.length) ** 2); const hv = sd * Math.sqrt(250) * 100;
    let peak = c[Math.max(0, N - 240)], mdd = 0; for (const p of c.slice(-240)) { peak = Math.max(peak, p); mdd = Math.min(mdd, p / peak - 1); }
    add('風險公式', '歷史波動率（20 日，年化）', `${f1(hv)}%`);
    add('風險公式', '一年內最大回檔', `${f1(mdd * 100)}%（從高點最深跌幅）`);
    if (atr14) { const unit = Math.floor(1e6 * 0.01 / atr14); add('風險公式', '海龜 N 值倉位公式（試算示範）', `N＝ATR(20) 約 ${f2(atr14)} 元；以 100 萬資金、每單位承擔 1% 風險示範，1 單位約 ${unit.toLocaleString()} 股（${f1(unit / 1000)} 張）；海龜停損放 2N＝${f2(2 * atr14)} 元。只是公式示範，不是倉位建議`); }
    add('風險公式', '凱利公式', '需要這檔訊號的歷史勝率與賺賠比；關卡回測做完後才能代入 → 查不到'); }

  // ===== 九、時間與季節 =====
  { const d = new Date(x.d + 'T00:00:00Z'); const y = d.getUTCFullYear(), mo = d.getUTCMonth();
    const thirdWed = (yy, mm) => { const f = new Date(Date.UTC(yy, mm, 1)); const off = (3 - f.getUTCDay() + 7) % 7; return new Date(Date.UTC(yy, mm, 1 + off + 14)); };
    let sett = thirdWed(y, mo); if (sett < d) sett = thirdWed(mo === 11 ? y + 1 : y, (mo + 1) % 12); const dSett = Math.round((sett - d) / 864e5);
    const qEnd = new Date(Date.UTC(y, Math.floor(mo / 3) * 3 + 3, 0)); const dQ = Math.round((qEnd - d) / 864e5);
    add('時間與季節', '台指期月結算日', `下次 ${sett.toISOString().slice(0, 10)}（每月第三個週三），還有 ${dSett} 天；結算前後大型權值股常有拉扯`);
    add('時間與季節', '季底作帳', `本季最後一天 ${qEnd.toISOString().slice(0, 10)}，還有 ${dQ} 天；投信、自營常在季底前調整持股${dQ <= 20 ? '（已進入作帳窗口）' : ''}`);
    const seas = { 0: '元月效應：1 月小型股歷史上常相對強', 4: '5 月：「Sell in May」說法；Q1 財報 5/15 前公布', 5: '6–8 月：除權息旺季，填息與否影響股價', 6: '6–8 月：除權息旺季', 7: '8 月：Q2 財報 8/14 前公布', 8: '9 月：台股歷史上平均偏弱的月份之一', 10: '11 月：Q3 財報 11/14 前公布', 11: '12 月：年底作帳、聖誕行情說法；隔年元月效應' };
    add('時間與季節', '季節性', `${seas[mo] || '本月沒有常見的季節性說法'}；這檔自己的歷年同月統計需要 10 年資料，目前只有 13 個月 → 查不到`); }
  return out;
}

// 只列名、不自動判讀的理論（寫清楚原因）
export const NOT_AUTO = [
  ['艾略特波浪理論', '數浪高度主觀，同一張圖不同人數法不同；規則化會給出假精確。由投研會議人工標註，並寫出另一種數法'],
  ['江恩角度線、江恩時間循環、江恩四方形', '起點與比例尺選擇決定結果，沒有公認客觀規則'],
  ['費波納契時間窗', '和江恩一樣，起點主觀'],
  ['市場輪廓（Market Profile）、TPO', '要盤中逐筆或 30 分鐘資料，證交所免費資料只有日線'],
  ['當日均價線 VWAP、開盤區間突破', '要盤中資料'],
  ['訂單流、委買委賣力道、內外盤比', '要逐筆成交與五檔，免費資料沒有'],
  ['券商分點：主力買超、單一分點集中、隔日沖分點', '證交所分點查詢有驗證碼，不能自動抓'],
  ['八大官股銀行買賣超', '沒有官方逐日公開資料，多為媒體整理'],
  ['主動式 ETF 持股變化、ETF 經理人同步加碼', '要逐家投信網站抓每日持股，還沒接'],
  ['季節性（個股歷年同月統計）、股價五線譜', '要 5–10 年日線，目前只抓 13 個月'],
  ['本益比位階、河流圖', '要每天存本益比歷史，從今天開始存'],
  ['四季循環、康波、朱格拉等景氣長循環', '屬總經敘事，不能逐日判讀個股'],
  ['亞當理論、相反理論', '是心法而非可計算規則；相反理論以 PCR、融資餘額、散戶比代替'],
];
