"""產生「短期帳戶現行進場規則」的歷史單筆 R 序列，給 math_sim.py 用。
規則＝短期企劃 v13–v14：融合定稿 H1（三指標＋1–2 天量縮拉回）＋20 日均成交值 ≥10 億＋乖離 ≤8%＋夜盤恐慌閘，
停損 2.5 ATR、3 ATR 移動停損、最長 40 天；成本 0.1425%×2＋0.3% 稅＋0.1% 滑價（沿用 fusion/bt.py）。
python3 -I trades.py <yh_dir> <ext_dir> <out.csv>
"""
import sys, os, io, contextlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'fusion'))
yh, ext, out = sys.argv[1:4]
sys.argv = [sys.argv[0], yh, ext]
with contextlib.redirect_stdout(io.StringIO()):
    import bt2
from bt import load, indicators, simulate
import pandas as pd
rows = []
for f in sorted(os.listdir(yh)):
    if f.startswith('^'): continue
    df = load(os.path.join(yh, f))
    if len(df) < 300: continue
    df = indicators(df)
    gc = bt2.gate_calm.reindex(df.index).fillna(False).astype(bool)
    sig = (bt2.p2b(df) & (df.val20 >= 10e8) & ((df.c / df.ma20 - 1) <= 0.08) & gc).fillna(False)
    for t in simulate(df, sig, stop_atr=2.5, trail_atr=3.0, maxhold=40):
        rows.append(dict(sym=f[:-5], date=t['date'].date(), exit=t['exit'].date(), R=round(t['R'], 4), days=t['days'], why=t['why'], risk_pct=round(t['risk_pct'], 4)))
T = pd.DataFrame(rows).sort_values('date'); T = T[T.date >= pd.Timestamp('2017-06-01').date()]
T.to_csv(out, index=False); print(len(T), 'trades', T.R.mean())
