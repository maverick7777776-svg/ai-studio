"""第三輪：融合定稿候選，套進短期帳戶現行硬規則做組合模擬（含跳空壓力、跌停鎖死、防火牆）。
python3 -I bt3.py <yh_dir> <ext_dir>
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
import bt2  # noqa: 讀入閘門資料（會順便跑第二輪；輸出導到 /dev/null 由呼叫端處理）
from bt import load, indicators, simulate, stats, FEE, TAX, SLIP

D = sys.argv[1]
gc_all, gt_all = bt2.gate_calm, bt2.gate_trend
closes = {}; allt = []
for f in sorted(os.listdir(D)):
    if f.startswith('^'):
        continue
    df = load(os.path.join(D, f))
    if len(df) < 300:
        continue
    df = indicators(df)
    sym = f[:-5]; closes[sym] = df.c
    gc = gc_all.reindex(df.index).fillna(False).astype(bool)
    gt = gt_all.reindex(df.index).fillna(False).astype(bool)
    bias = (df.c / df.ma20 - 1) <= 0.08
    base = bt2.p2b(df)
    liq10 = df.val20 >= 10e8
    S = {
        'G1_定稿(10億+乖離+恐慌閘,2.5ATR/3.5/25天)': (base & liq10 & bias & gc, dict(stop_atr=2.5, trail_atr=3.5, maxhold=25)),
        'G2_同上但固定停損4%': (base & liq10 & bias & gc, dict(stop_pct=0.04, trail_atr=3.5, maxhold=25)),
        'G3_同上但時間停損10天': (base & liq10 & bias & gc, dict(stop_atr=2.5, trail_atr=3.5, maxhold=10)),
        'G4_原貼文(三指標過濾,2ATR/3/15天)': (base, dict()),
    }
    for name, (sg, kw) in S.items():
        for t in simulate(df, sg.fillna(False), **kw):
            t['sym'] = sym; t['strat'] = name
            t['trend_ok'] = bool(gt.iloc[t['ei'] - 1])
            allt.append(t)
T = pd.DataFrame(allt); T = T[T.date >= '2017-06-01'].reset_index(drop=True)
print('== 第三輪：單筆統計 ==')
rows = []
for s, g in T.groupby('strat', sort=False):
    w = g.R[g.R > 0].mean(); l = -g.R[g.R <= 0].mean()
    rows.append(dict(策略=s, **stats(g), 平均贏R=round(w, 2), 平均輸R=round(l, 2)))
print(pd.DataFrame(rows).to_string(index=False))
for s, g in T.groupby('strat', sort=False):
    R = g.R.values; se = R.std(ddof=1) / np.sqrt(len(R))
    a, b = g[g.date < '2022-01-01'].R, g[g.date >= '2022-01-01'].R
    print(f"{s}: 平均R={R.mean():.3f}±{1.96*se:.3f}(95%) t={R.mean()/se:.2f} | IS {a.mean():.3f}(n={len(a)}) OOS {b.mean():.3f}(n={len(b)})")

# ---------- 組合模擬：短期帳戶 1,000 萬 ----------
def portfolio(g, risk=0.005, cap_open=0.015, maxpos=4, size_on='stop', trend_half=True, label=''):
    eq0 = 10_000_000.0; cash = eq0; pos = []; log = []
    days = sorted(set(np.concatenate([closes[s].index.values for s in g.sym.unique()])))
    days = pd.DatetimeIndex(days); days = days[days >= g.date.min()]
    by_entry = {d: x for d, x in g.sort_values('date').groupby('date')}
    eq_curve = []; realized = 0.0; peak = eq0; paused_until = None; worst_single = 0.0
    for d in days:
        # 出場
        keep = []
        for p in pos:
            if p['exit'] <= d:
                pnl = p['sh'] * (p['exit_px'] * (1 - FEE - TAX - SLIP) - p['entry'] * (1 + FEE))
                cash += p['sh'] * p['exit_px'] * (1 - FEE - TAX - SLIP); realized += pnl
                worst_single = min(worst_single, pnl)
                log.append(dict(sym=p['sym'], pnl=pnl, planned=p['planned']))
            else:
                keep.append(p)
        pos = keep
        mtm = cash + sum(p['sh'] * closes[p['sym']].asof(d) for p in pos)
        peak = max(peak, mtm); dd = mtm / peak - 1
        if dd <= -0.10 and paused_until is None:
            paused_until = d + pd.Timedelta(days=20)  # 回撤 10% 暫停（模擬為 20 天）
        if paused_until is not None and d >= paused_until:
            paused_until = None; peak = mtm
        eq_curve.append((d, mtm))
        if paused_until is not None or d not in by_entry:
            continue
        for _, t in by_entry[d].iterrows():
            if len(pos) >= maxpos:
                break
            open_risk = sum(p['planned'] for p in pos)
            r_amt = mtm * risk * (0.5 if (trend_half and not t.trend_ok) else 1.0)
            if open_risk + r_amt > mtm * cap_open:
                continue
            per = t.entry * (1 + FEE) - t.stop0 * (1 - FEE - TAX - SLIP)
            if size_on == 'stress':  # 壓力退出價＝停損再低 1 ATR（模擬跳空）
                per = per + t.atr
            sh = int(r_amt / per / 1000) * 1000 or int(r_amt / per)  # 整張優先，不足用零股
            sh = min(sh, int(mtm * 0.25 / t.entry), int(t.val20 * 0.005 / t.entry))
            if sh <= 0 or sh * t.entry > cash:
                continue
            cash -= sh * t.entry * (1 + FEE)
            pos.append(dict(sym=t.sym, sh=sh, entry=t.entry, exit=t.exit, exit_px=t.exit_px, planned=sh * per))
    E = pd.Series(dict(eq_curve)); yrs = (E.index[-1] - E.index[0]).days / 365.25
    cagr = (E.iloc[-1] / eq0) ** (1 / yrs) - 1; mdd = (E / E.cummax() - 1).min()
    L = pd.DataFrame(log)
    over = (L.pnl < -1.5 * L.planned).mean() * 100 if len(L) else 0
    yr = E.resample('YE').last().pct_change(); yr.iloc[0] = E.resample('YE').last().iloc[0] / eq0 - 1
    print(f"{label:44s} 年化={cagr*100:5.1f}% 最大回撤={mdd*100:6.1f}% 筆數={len(L)} 單筆最大虧={worst_single/1e4:6.1f}萬"
          f" 超過1.5倍預算={over:4.1f}% 逐年={' '.join(f'{y.year%100}:{v*100:+.0f}' for y, v in yr.items())}")

print('\n== 組合模擬：短期帳戶 1,000 萬（試跑規則：單筆 0.5%、同時 1.5%、最多 4 檔、單檔 ≤25%、≤ 20日均值 0.5%、回撤 10% 暫停）==')
for s, g in T.groupby('strat', sort=False):
    portfolio(g, label=s + '｜停損算股數')
    portfolio(g, size_on='stress', label=s + '｜壓力價算股數')
g1 = T[T.strat.str.startswith('G1')]
portfolio(g1, risk=0.01, cap_open=0.02, label='G1｜硬規則 1%/同時2%')
portfolio(g1, risk=0.01, cap_open=0.04, label='G1｜1%/同時4%（放寬對照）')
portfolio(g1, trend_half=False, label='G1｜不做趨勢減半')
T.to_csv('trades3.csv', index=False)
