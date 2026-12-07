#!/usr/bin/env python3
"""驗證演練心得：把某一手法在「出場方式 × 大盤燈 × 停損下限」下回放，5 分 K 與 1 分 K 分開看、樣本內外分開看。
用法：python3 verify_hypothesis.py <策略代號> [5m資料夾] [1m資料夾]"""
import sys, os, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dtlab as L
strat = sys.argv[1]; folders = sys.argv[2:] or ['5m', '1m']
for fd in folders:
    data = L.load_folder(fd); days = sorted({k for s, d in data.items() if not s.startswith('^') for k in d['days']})
    P = L.prepare(data, days[1:]); mid = sorted(P)[len(P) * 2 // 3]
    rnd = sorted(L.summ(L.backtest(P, 'random', L.CFG, seed=k))['avgR'] for k in range(30))
    print(f'== {fd} {len(P)} 天（樣本外從 {mid}）隨機中位數 {rnd[15]:+.3f}')
    for ex in ('2R', 'vwap'):
        for msa in (0.15, 0.45):
            for mf in (False, True):
                cfg = dict(L.CFG, min_stop_atr=msa, **({'trail': 'vwap', 'rr': 99} if ex == 'vwap' else {}))
                tr = L.backtest(P, strat, cfg, mkt_filter=mf)
                a = L.summ([t for t in tr if t['day'] < mid]); b = L.summ([t for t in tr if t['day'] >= mid])
                print(f"  出場 {ex:4s} 最小停損 {msa} ATR 大盤燈 {'是' if mf else '否'}：樣本內 n={a['n']} {a.get('avgR', 0):+.3f}R｜樣本外 n={b['n']} {b.get('avgR', 0):+.3f}R")
