"""第二輪：以 P2b（三指標＋等拉回量縮）為核心的融合版本＋參數敏感度＋出場變體＋美股夜盤閘門。"""
import sys, os, json
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bt import load, indicators, simulate, stats

D = sys.argv[1]; EXT = sys.argv[2]
def us(f):
    r = json.load(open(f))['chart']['result'][0]
    s = pd.Series(r['indicators']['quote'][0]['close'], index=pd.to_datetime(np.array(r['timestamp']) - 5*3600, unit='s').normalize()).dropna()
    return s[~s.index.duplicated(keep='last')]
vix = us(os.path.join(EXT, 'yh_ext_^VIX.json')); sox = us(os.path.join(EXT, 'yh_ext_^SOX.json'))
mk = load(os.path.join(D, '^TWII.json'))
mk['ma60'] = mk.c.rolling(60).mean(); mk['ma20'] = mk.c.rolling(20).mean()
def lag_us(s, idx):  # 台股 t 日收盤時，只看得到美股 t-1 日收盤
    return s.reindex(s.index.union(idx - pd.Timedelta(days=1))).ffill().reindex(idx - pd.Timedelta(days=1)).values
idx = mk.index
mk['vix'] = lag_us(vix, idx); mk['vix5'] = lag_us(vix.pct_change(5), idx); mk['sox5'] = lag_us(sox.pct_change(5), idx)
mk['twii5'] = mk.c.pct_change(5)
gate_trend = (mk.c > mk.ma60) & (mk.ma20 >= mk.ma20.shift(5))
gate_calm = (mk.vix < 30) & (mk.vix5 < 0.3) & (mk.sox5 > -0.07) & (mk.twii5 > -0.05)

def p2b(df, klo=40, khi=65, win=2, need_pull=True):
    core = (df.dif > 0) & (df.osc > 0) & df.kup & df.k.between(klo, khi) & ~df.topdiv
    rec = pd.Series(False, index=df.index)
    for w in range(1, win+1): rec |= core.shift(w, fill_value=False)
    pull = (df.c < df.c.shift()) & (df.v < df.v5) if need_pull else True
    return rec & pull & (df.dif > 0)

allt = []
for f in sorted(os.listdir(D)):
    if f.startswith('^'): continue
    df = load(os.path.join(D, f))
    if len(df) < 300: continue
    df = indicators(df)
    gt = gate_trend.reindex(df.index).fillna(False).astype(bool)
    gc = gate_calm.reindex(df.index).fillna(False).astype(bool)
    liq = df.val20 >= 2e8; bias = (df.c / df.ma20 - 1) <= 0.08
    base = p2b(df)
    S = {
      'P2b_原版': (base, {}),
      'F3_P2b+流動+乖離': (base & liq & bias, {}),
      'F4_F3+大盤趨勢閘': (base & liq & bias & gt, {}),
      'F5_F3+夜盤恐慌閘': (base & liq & bias & gc, {}),
      'F6_F3+兩閘': (base & liq & bias & gt & gc, {}),
      'F5x_出場緊(1.5ATR/2.5/10天)': (base & liq & bias & gc, dict(stop_atr=1.5, trail_atr=2.5, maxhold=10)),
      'F5y_出場鬆(2.5ATR/3.5/25天)': (base & liq & bias & gc, dict(stop_atr=2.5, trail_atr=3.5, maxhold=25)),
      '敏感_K30-70': (p2b(df, 30, 70) & liq & bias & gc, {}),
      '敏感_K45-60': (p2b(df, 45, 60) & liq & bias & gc, {}),
      '敏感_等拉回1天': (p2b(df, win=1) & liq & bias & gc, {}),
      '敏感_等拉回3天': (p2b(df, win=3) & liq & bias & gc, {}),
      '對照_不等拉回(隔日進)': (p2b(df, win=1, need_pull=False) & liq & bias & gc, {}),
    }
    for name, (sg, kw) in S.items():
        for t in simulate(df, sg.fillna(False), **kw):
            t['sym'] = f[:-5]; t['strat'] = name; allt.append(t)
T = pd.DataFrame(allt); T = T[T.date >= '2017-06-01']
T.to_csv('trades2.csv', index=False)
rows = [dict(策略=s, **stats(g)) for s, g in T.groupby('strat', sort=False)]
print(pd.DataFrame(rows).to_string(index=False))
print()
for s, g in T.groupby('strat', sort=False):
    a = stats(g[g.date < '2022-01-01']); b = stats(g[g.date >= '2022-01-01'])
    print(f"{s:30s} IS n={a.get('n')} R={a.get('平均R')} PF={a.get('獲利因子')} | OOS n={b.get('n')} R={b.get('平均R')} PF={b.get('獲利因子')}")
T['yr'] = T.date.dt.year
print(T.pivot_table(index='strat', columns='yr', values='R', aggfunc='mean').round(2).to_string())
