// 型態與法則理論訊號（漂價廳）：給 stock-scan.mjs 用。
// 輸入日線 rows（{d,o,h,l,c,v}，由舊到新），輸出「已判讀」與「不自動判讀＋原因」兩類。
// 全部只描述圖形與規則狀態，不是買賣建議；型態判讀誤判多，每項都附判斷依據，等回測後再給可信度。

const sma = (a, k, i = a.length - 1) => i + 1 < k ? null : a.slice(i + 1 - k, i + 1).reduce((s, x) => s + x, 0) / k;
const ema = (a, k) => { const m = 2 / (k + 1); let e = a[0]; return a.map(x => (e = x * m + e * (1 - m))); };
const pct = (a, b) => (a / b - 1) * 100;
const f1 = v => v == null ? '—' : Number(v).toFixed(1);
const md = d => d.slice(5).replace('-', '/');

// 轉折點：左右各 k 根都比它低（高點）或高（低點）。最後 k 根還沒確認，不算。
function pivots(R, k = 5) {
  const P = [];
  for (let i = k; i < R.length - k; i++) {
    const w = R.slice(i - k, i + k + 1);
    if (R[i].h === Math.max(...w.map(x => x.h))) P.push({ i, t: 'H', p: R[i].h, d: R[i].d });
    else if (R[i].l === Math.min(...w.map(x => x.l))) P.push({ i, t: 'L', p: R[i].l, d: R[i].d });
  }
  // 連續同類只留最極端的
  const out = [];
  for (const x of P) { const y = out.at(-1); if (y && y.t === x.t) { if ((x.t === 'H' && x.p > y.p) || (x.t === 'L' && x.p < y.p)) out[out.length - 1] = x; } else out.push(x); }
  return out;
}
// 最小平方法斜率（每天變動幾 %）
function slope(pts) { const n = pts.length; if (n < 2) return 0; const mx = pts.reduce((s, p) => s + p.i, 0) / n, my = pts.reduce((s, p) => s + p.p, 0) / n; const b = pts.reduce((s, p) => s + (p.i - mx) * (p.p - my), 0) / (pts.reduce((s, p) => s + (p.i - mx) ** 2, 0) || 1); return b / my * 100; }
function rsi(c, k = 14) { const g = [], l = []; for (let i = 1; i < c.length; i++) { const d = c[i] - c[i - 1]; g.push(Math.max(d, 0)); l.push(Math.max(-d, 0)); } const out = [null]; let ag = null, al = null; for (let i = 0; i < g.length; i++) { if (i < k - 1) { out.push(null); continue; } if (ag == null) { ag = g.slice(0, k).reduce((a, b) => a + b, 0) / k; al = l.slice(0, k).reduce((a, b) => a + b, 0) / k; } else { ag = (ag * (k - 1) + g[i]) / k; al = (al * (k - 1) + l[i]) / k; } out.push(al === 0 ? 100 : 100 - 100 / (1 + ag / al)); } return out; }

export function analyzePatterns(R, atr) {
  const done = [], notAuto = [], c = R.map(x => x.c), v = R.map(x => x.v), N = R.length, i = N - 1, x = R[i];
  if (N < 60) return { done: [{ k: '型態與理論', v: '日線不到 60 天，不判讀' }], notAuto, signals: [] };
  const signals = []; const add = (k, val, sig) => { done.push({ k, v: val }); if (sig) signals.push(sig); };
  const P = pivots(R.slice(-160)).map(p => ({ ...p, i: p.i + Math.max(0, N - 160) }));
  const Hs = P.filter(p => p.t === 'H'), Ls = P.filter(p => p.t === 'L');
  const tol = Math.max(0.03, (atr || 0) / x.c * 1.5); // 兩點「差不多高」的容許度

  // ---- 道氏理論：高點、低點是否一個比一個高 ----
  const h2 = Hs.slice(-2), l2 = Ls.slice(-2);
  if (h2.length === 2 && l2.length === 2) {
    const hh = h2[1].p > h2[0].p, hl = l2[1].p > l2[0].p;
    const trend = hh && hl ? '上升趨勢（高點墊高、低點墊高）' : !hh && !hl ? '下降趨勢（高點降低、低點降低）' : '趨勢不明（高低點方向不一致，盤整或轉折中）';
    add('道氏理論', `${trend}；最近兩個高點 ${md(h2[0].d)} ${h2[0].p} → ${md(h2[1].d)} ${h2[1].p}，低點 ${md(l2[0].d)} ${l2[0].p} → ${md(l2[1].d)} ${l2[1].p}${hh && hl && x.c < l2[1].p ? '；收盤已跌破最近低點，上升結構受損' : ''}${!hh && !hl && x.c > h2[1].p ? '；收盤已站上最近高點，下降結構受損' : ''}`);
  } else add('道氏理論', '轉折點不夠，無法判斷高低點結構');

  // ---- 葛蘭碧八大法則（用 20 日線；原法則用 200 日線，這裡是波段版本） ----
  const m = k => sma(c, 20, k), m0 = m(i), m1 = m(i - 1), m5 = m(i - 5);
  if (m0 && m5) {
    const up = m0 > m5, flat = Math.abs(pct(m0, m5)) < 0.5, above = x.c > m0, crossUp = c[i - 1] <= m1 && x.c > m0, crossDn = c[i - 1] >= m1 && x.c < m0;
    const bias = pct(x.c, m0); const touched = R.slice(-3).some(y => y.l <= m(R.indexOf(y)) * 1.01);
    let g = '';
    if (crossUp && (up || flat)) g = '買進訊號一（均線走平或上揚，股價由下往上突破）';
    else if (crossDn && up) g = '買進訊號二（均線上揚，股價暫時跌破）';
    else if (above && up && touched && x.c > c[i - 1]) g = '買進訊號三（均線上揚，股價回到均線附近沒跌破又彈起）';
    else if (!above && !up && bias < -8) g = '買進訊號四（均線下彎，但股價離均線太遠，負乖離過大）';
    else if (crossDn && (!up || flat)) g = '賣出訊號五（均線走平或下彎，股價由上往下跌破）';
    else if (crossUp && !up) g = '賣出訊號六（均線下彎，股價暫時站上）';
    else if (!above && !up && R.slice(-3).some(y => y.h >= m(R.indexOf(y)) * 0.99) && x.c < c[i - 1]) g = '賣出訊號七（均線下彎，反彈到均線附近又轉弱）';
    else if (above && up && bias > 8) g = '賣出訊號八（均線上揚，但股價離均線太遠，正乖離過大）';
    add('葛蘭碧八大法則（20 日線）', g ? `${g}；20 日線 ${up ? '上揚' : flat ? '走平' : '下彎'}、乖離 ${f1(bias)}%` : `沒有觸發；股價在 20 日線${above ? '之上' : '之下'}、均線${up ? '上揚' : flat ? '走平' : '下彎'}、乖離 ${f1(bias)}%`, g || null);
  }

  // ---- 均線扣抵：20／60 日線明天要扣掉的價格 ----
  const dd = k => c[N - k] != null ? c[N - k] : null;
  add('均線扣抵', `20 日線明天扣 ${dd(20)}、60 日線明天扣 ${dd(60) ?? '—'}；收盤 ${x.c} ${x.c > dd(20) ? '高於' : '低於'} 20 日扣抵值 → 20 日線明天傾向${x.c > dd(20) ? '上彎' : '下彎'}（不變價）。未來 5 天 20 日扣抵區間 ${Math.min(...c.slice(N - 20, N - 15))}–${Math.max(...c.slice(N - 20, N - 15))}`);

  // ---- 量價關係 ----
  const v20 = sma(v, 20, i - 1), up1 = x.c > c[i - 1];
  const vu = x.v > v20 * 1.2, vd = x.v < v20 * 0.8;
  add('量價關係', `${up1 ? '價漲' : x.c < c[i - 1] ? '價跌' : '價平'}${vu ? '量增' : vd ? '量縮' : '量平'}（量是 20 日均量 ${f1(x.v / v20)} 倍）`);
  const bodyBig = Math.abs(x.c - x.o) > (atr || 0) * 1.2;
  if (x.v > v20 * 2 && bodyBig) add('爆量長 K', `${x.c > x.o ? '爆量長紅' : '爆量長黑'}（量 ${f1(x.v / v20)} 倍、實體 ${f1(Math.abs(x.c - x.o))} 元，超過 1.2 倍 ATR）`, x.c > x.o ? '爆量長紅' : '爆量長黑');
  const rng10 = (Math.max(...R.slice(-10).map(y => y.h)) - Math.min(...R.slice(-10).map(y => y.l))) / x.c * 100, v10 = sma(v, 10);
  if (rng10 < 6 && v10 < v20 * 0.8) add('量縮盤整', `近 10 天高低差只有 ${f1(rng10)}%，均量是 20 日的 ${f1(v10 / v20)} 倍`);
  // 量價背離：創 20 日新高但量比前一次高點小
  const hi20 = Math.max(...c.slice(-21, -1));
  if (x.c > hi20) { const prevI = c.slice(-21, -1).indexOf(hi20) + N - 21; add('量價背離', x.v < v[prevI] ? `⚠️ 收盤創 20 日新高，但量（${x.v.toLocaleString()} 張）比前一個高點 ${md(R[prevI].d)} 的量（${v[prevI].toLocaleString()} 張）小` : `收盤創 20 日新高，量也比前高 ${md(R[prevI].d)} 大，量價同步`, x.v < v[prevI] ? '量價背離' : null); }

  // ---- 指標背離（RSI14、MACD 柱） ----
  const r = rsi(c), e12 = ema(c, 12), e26 = ema(c, 26), dif = e12.map((a, k) => a - e26[k]), dea = ema(dif, 9), osc = dif.map((a, k) => a - dea[k]);
  const lastTwo = (arr, t) => arr.filter(p => p.t === t && p.i < N - 1).slice(-2);
  const div = [];
  const [a1, a2] = lastTwo(P, 'H'); if (a1 && a2 && a2.p > a1.p && r[a2.i] < r[a1.i]) div.push(`頂背離：${md(a1.d)}→${md(a2.d)} 價格高點墊高，RSI 由 ${f1(r[a1.i])} 降到 ${f1(r[a2.i])}`);
  const [b1, b2] = lastTwo(P, 'L'); if (b1 && b2 && b2.p < b1.p && r[b2.i] > r[b1.i]) div.push(`底背離：${md(b1.d)}→${md(b2.d)} 價格低點降低，RSI 由 ${f1(r[b1.i])} 升到 ${f1(r[b2.i])}`);
  if (a1 && a2 && a2.p > a1.p && osc[a2.i] < osc[a1.i]) div.push('MACD 柱狀體頂背離');
  if (b1 && b2 && b2.p < b1.p && osc[b2.i] > osc[b1.i]) div.push('MACD 柱狀體底背離');
  add('指標背離', div.length ? div.join('；') : `最近兩個高點與低點沒有 RSI／MACD 背離（RSI14 現在 ${f1(r[i])}）`, div.length ? div[0].slice(0, 3) : null);

  // ---- 型態：W 底、M 頭、頭肩、三角、楔形、箱型、旗形 ----
  const shapes = [];
  const near = (a, b) => Math.abs(a - b) / ((a + b) / 2) <= tol;
  // W 底：低-高-低，兩低差不多，中間高點是頸線
  for (let k = P.length - 3; k >= Math.max(0, P.length - 6); k--) { const [p1, p2, p3] = P.slice(k, k + 3);
    if (p1?.t === 'L' && p2?.t === 'H' && p3?.t === 'L' && near(p1.p, p3.p) && p3.i - p1.i >= 10 && pct(p2.p, Math.max(p1.p, p3.p)) > 5) { const st = x.c > p2.p ? '已突破頸線' : '還沒突破頸線'; shapes.push(`W 底（雙重底）：${md(p1.d)} ${p1.p}、${md(p3.d)} ${p3.p}，頸線 ${p2.p}，${st}${x.c > p2.p ? `；型態滿足量幅約 ${f1(p2.p - Math.min(p1.p, p3.p))} 元（只是傳統量幅算法，不是目標價）` : ''}`); break; }
    if (p1?.t === 'H' && p2?.t === 'L' && p3?.t === 'H' && near(p1.p, p3.p) && p3.i - p1.i >= 10 && pct(Math.min(p1.p, p3.p), p2.p) > 5) { shapes.push(`M 頭（雙重頂）：${md(p1.d)} ${p1.p}、${md(p3.d)} ${p3.p}，頸線 ${p2.p}，${x.c < p2.p ? '已跌破頸線' : '還沒跌破頸線'}`); break; } }
  // 頭肩：5 個轉折 H L H L H（頭肩頂）或 L H L H L（頭肩底）
  for (let k = P.length - 5; k >= Math.max(0, P.length - 7); k--) { const s = P.slice(k, k + 5); if (s.length < 5) continue;
    const [ls, n1, hd, n2, rs] = s;
    if (ls.t === 'H' && hd.p > ls.p && hd.p > rs.p && near(ls.p, rs.p)) { const neck = (n1.p + n2.p) / 2; shapes.push(`頭肩頂：左肩 ${md(ls.d)} ${ls.p}、頭 ${md(hd.d)} ${hd.p}、右肩 ${md(rs.d)} ${rs.p}，頸線約 ${f1(neck)}，${x.c < neck ? '已跌破頸線' : '還沒跌破'}`); break; }
    if (ls.t === 'L' && hd.p < ls.p && hd.p < rs.p && near(ls.p, rs.p)) { const neck = (n1.p + n2.p) / 2; shapes.push(`頭肩底：左肩 ${md(ls.d)} ${ls.p}、頭 ${md(hd.d)} ${hd.p}、右肩 ${md(rs.d)} ${rs.p}，頸線約 ${f1(neck)}，${x.c > neck ? '已突破頸線' : '還沒突破'}`); break; } }
  // 三角、楔形：最近 3 個高點與 3 個低點的斜率
  const H3 = Hs.slice(-3), L3 = Ls.slice(-3);
  if (H3.length >= 3 && L3.length >= 3 && Math.min(H3[0].i, L3[0].i) > N - 120) {
    const sh = slope(H3), sl = slope(L3), flatT = 0.03;
    let t = '';
    if (sh < -flatT && sl > flatT) t = '對稱三角收斂（高點降低、低點墊高）';
    else if (Math.abs(sh) <= flatT && sl > flatT) t = '上升三角（高點持平、低點墊高）';
    else if (sh < -flatT && Math.abs(sl) <= flatT) t = '下降三角（高點降低、低點持平）';
    else if (sh > 0 && sl > 0 && sl > sh * 1.3) t = '上升楔形（兩條線都往上但越收越窄，傳統上偏轉弱型態）';
    else if (sh < 0 && sl < 0 && sh < sl * 1.3) t = '下降楔形（兩條線都往下但越收越窄，傳統上偏轉強型態）';
    else if (sh > flatT && sl > flatT) t = '上升通道（高低點平行墊高）';
    else if (sh < -flatT && sl < -flatT) t = '下降通道（高低點平行降低）';
    if (t) shapes.push(`${t}：高點斜率 ${f1(sh * 20)}%／月、低點斜率 ${f1(sl * 20)}%／月（最近 3 個轉折）`);
  }
  // 箱型：近 40 天高低差小且多次碰到上下緣
  const w40 = R.slice(-40), top = Math.max(...w40.map(y => y.h)), bot = Math.min(...w40.map(y => y.l)), width = pct(top, bot);
  if (width < 15) { const tt = w40.filter(y => y.h >= top * 0.98).length, bb = w40.filter(y => y.l <= bot * 1.02).length; if (tt >= 2 && bb >= 2) shapes.push(`箱型整理：近 40 天 ${bot}–${top}（寬 ${f1(width)}%），碰上緣 ${tt} 次、下緣 ${bb} 次；收盤在箱內 ${f1((x.c - bot) / (top - bot) * 100)}% 位置`); }
  // 旗形：先急漲（10 天 >15%）後小幅逆向整理
  const pole = pct(c[N - 11], c[N - 21] || c[0]), flag = pct(x.c, c[N - 11]);
  if (pole > 15 && flag < 0 && flag > -pole / 2) shapes.push(`旗形（多方）：前 10 天漲 ${f1(pole)}%，之後 10 天小回 ${f1(flag)}%`);
  if (pole < -15 && flag > 0 && flag < -pole / 2) shapes.push(`旗形（空方）：前 10 天跌 ${f1(-pole)}%，之後 10 天小彈 ${f1(flag)}%`);
  // 圓弧：60 天收盤擬合二次曲線，開口向上且最低點在中段
  { const w = c.slice(-60), n = w.length; const X = w.map((_, k) => k / n); const sx = p => X.reduce((s, t) => s + t ** p, 0), sxy = p => X.reduce((s, t, k) => s + t ** p * w[k], 0);
    const A = [[sx(4), sx(3), sx(2)], [sx(3), sx(2), sx(1)], [sx(2), sx(1), n]], B = [sxy(2), sxy(1), sxy(0)];
    const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D = det(A); if (D) { const col = (j) => A.map((row, k) => row.map((val, q) => q === j ? B[k] : val)); const a = det(col(0)) / D, b = det(col(1)) / D; const vx = -b / (2 * a);
      const fit = w.map((_, k) => a * X[k] ** 2 + b * X[k] + det(col(2)) / D), ss = w.reduce((s, y, k) => s + (y - fit[k]) ** 2, 0), my = w.reduce((s, y) => s + y, 0) / n, st = w.reduce((s, y) => s + (y - my) ** 2, 0), r2 = 1 - ss / st;
      if (r2 > 0.7 && vx > 0.3 && vx < 0.7) shapes.push(`${a > 0 ? '圓弧底' : '圓弧頂'}：近 60 天收盤貼近一條${a > 0 ? '向上彎' : '向下彎'}的弧線（擬合度 ${f1(r2 * 100)}%）`); } }
  add('型態', shapes.length ? shapes.join('；') : '近 160 天沒有符合規則的 W 底、M 頭、頭肩、三角、楔形、通道、箱型、旗形、圓弧', shapes[0]?.split('：')[0]);

  // ---- 缺口理論：近 60 天沒回補的缺口，並分類 ----
  const gaps = [];
  for (let k = Math.max(1, N - 60); k < N; k++) { const p = R[k - 1], y = R[k];
    const upG = y.l > p.h, dnG = y.h < p.l; if (!upG && !dnG) continue;
    const later = R.slice(k + 1); const filled = upG ? later.some(z => z.l <= p.h) : later.some(z => z.h >= p.l); if (filled) continue;
    const prior = pct(p.c, R[Math.max(0, k - 20)].c), vol = y.v / (sma(v, 20, k - 1) || 1);
    const kind = Math.abs(prior) < 5 && vol > 1.5 ? '突破缺口（盤整後帶量跳出）' : Math.abs(prior) >= 15 ? '可能是竭盡缺口（已大幅走了一段才跳空）' : '逃逸／中繼缺口（趨勢途中）';
    gaps.push(`${md(y.d)} ${upG ? '向上' : '向下'}跳空 ${upG ? p.h + '–' + y.l : y.h + '–' + p.l}，${kind}`); }
  add('缺口理論', gaps.length ? gaps.slice(-4).join('；') : '近 60 天沒有未回補的缺口');

  // ---- 費波納契回撤（一年高低點） ----
  const yr = R.slice(-240), H = Math.max(...yr.map(y => y.h)), Lo = Math.min(...yr.map(y => y.l)), hiI = yr.findIndex(y => y.h === H), loI = yr.findIndex(y => y.l === Lo);
  const fromLow = loI < hiI; const lv = [0.236, 0.382, 0.5, 0.618, 0.786].map(f => ({ f, p: Math.round((fromLow ? H - (H - Lo) * f : Lo + (H - Lo) * f) * 100) / 100 }));
  add('費波納契', `${fromLow ? '一年內先低後高（回檔看）' : '一年內先高後低（反彈看）'}：低 ${Lo}（${md(yr[loI].d)}）、高 ${H}（${md(yr[hiI].d)}）；0.382＝${lv[1].p}、0.5＝${lv[2].p}、0.618＝${lv[3].p}；收盤 ${x.c} 在 ${f1(fromLow ? (H - x.c) / (H - Lo) * 100 : (x.c - Lo) / (H - Lo) * 100)}% ${fromLow ? '回撤' : '反彈'}位置`);

  // ---- Elder 多空力道、海龜突破 ----
  const e13 = ema(c, 13);
  add('多空力道（Elder）', `多方力道 ${f1(x.h - e13[i])}、空方力道 ${f1(x.l - e13[i])}；13 日 EMA ${e13[i] > e13[i - 1] ? '上升' : '下降'}`);
  const hi20h = Math.max(...R.slice(-21, -1).map(y => y.h)), lo20l = Math.min(...R.slice(-21, -1).map(y => y.l)), hi55 = Math.max(...R.slice(-56, -1).map(y => y.h)), lo55 = Math.min(...R.slice(-56, -1).map(y => y.l));
  const turtle = x.c > hi55 ? '突破 55 日高點（海龜系統二）' : x.c > hi20h ? '突破 20 日高點（海龜系統一）' : x.c < lo55 ? '跌破 55 日低點' : x.c < lo20l ? '跌破 20 日低點' : '在 20 日高低區間內';
  add('唐奇安／海龜突破', `${turtle}；20 日區間 ${lo20l}–${hi20h}、55 日區間 ${lo55}–${hi55}`, /突破|跌破/.test(turtle) ? turtle : null);

  // ---- 酒田五法（對應已判讀的 K 線組合） ----
  const last3 = R.slice(-3), red3 = last3.every((y, k) => y.c > y.o && (!k || y.c > last3[k - 1].c)), black3 = last3.every((y, k) => y.c < y.o && (!k || y.c < last3[k - 1].c));
  add('酒田戰法', red3 ? '三白兵（連三根紅 K、收盤一根比一根高）' : black3 ? '三烏鴉（連三根黑 K、收盤一根比一根低）' : '三山三川由「型態」判讀（頭肩、W/M）；三兵、三空、三法今天沒有成立', red3 ? '三白兵' : black3 ? '三烏鴉' : null);

  // ---- 不自動判讀的理論（寫清楚為什麼） ----
  notAuto.push(
    { k: '艾略特波浪理論', why: '數浪高度主觀，同一張圖不同人數法不同；規則化會給出假精確。改由投研會議人工標註，並寫出另一種數法。' },
    { k: '江恩角度線／時間循環', why: '起點選擇決定結果，沒有公認客觀規則；回測前不列。' },
    { k: '一目均衡表', why: '可以算（轉換線、基準線、雲帶），還沒接；台股日線上用的人多，列入下一批。' },
    { k: '四季循環／季節性', why: '要 10 年以上日線做月份統計，目前只抓 13 個月。' },
    { k: '三重頂／三重底、島狀反轉、碟形', why: '規則可寫但樣本少、誤判多，等型態回測做完再加。' },
    { k: '市場寬度理論（騰落、寬度背離）', why: '屬大盤層，操盤室有漲跌家數，騰落線累加還沒做。' },
  );
  return { done, notAuto, signals };
}
