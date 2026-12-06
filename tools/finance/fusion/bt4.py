import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
import bt2
from bt import load, indicators, simulate, stats
D = sys.argv[1]; allt = []
for f in sorted(os.listdir(D)):
    if f.startswith('^'): continue
    df = load(os.path.join(D, f))
    if len(df) < 300: continue
    df = indicators(df)
    gc = bt2.gate_calm.reindex(df.index).fillna(False).astype(bool)
    bias = (df.c / df.ma20 - 1) <= 0.08; base = bt2.p2b(df)
    # 流動性改用「全市場相對」：個股 20 日均值 ≥ 2 億（避免 10 億門檻只選到近年）
    S = {'H1_P2b+2億+乖離+恐慌閘,鬆出場': (base & (df.val20 >= 2e8) & bias & gc, dict(stop_atr=2.5, trail_atr=3.5, maxhold=25)),
         'H2_H1+10天沒發動才出': (base & (df.val20 >= 2e8) & bias & gc, dict(stop_atr=2.5, trail_atr=3.5, maxhold=25, idle=10)),
         'H3_H1+5億': (base & (df.val20 >= 5e8) & bias & gc, dict(stop_atr=2.5, trail_atr=3.5, maxhold=25)),
         'H4_H1但時間停損10天硬出': (base & (df.val20 >= 2e8) & bias & gc, dict(stop_atr=2.5, trail_atr=3.5, maxhold=10))}
    for name, (sg, kw) in S.items():
        for t in simulate(df, sg.fillna(False), **kw):
            t['sym'] = f[:-5]; t['strat'] = name; allt.append(t)
T = pd.DataFrame(allt); T = T[T.date >= '2017-06-01']
for s, g in T.groupby('strat', sort=False):
    R = g.R.values; se = R.std(ddof=1) / np.sqrt(len(R)); a, b = g[g.date < '2022-01-01'].R, g[g.date >= '2022-01-01'].R
    st = stats(g)
    print(f"{s}: n={len(R)} 勝率={st['勝率']} 平均R={R.mean():.3f}±{1.96*se:.3f} PF={st['獲利因子']} 最差R={st['最差R']} | IS {a.mean():.3f}(n={len(a)}) OOS {b.mean():.3f}(n={len(b)})")
g = T[T.strat.str.startswith('H1')].copy(); g['yr'] = g.date.dt.year
print(g.groupby('yr').R.agg(['count', 'mean']).round(2).T.to_string())
