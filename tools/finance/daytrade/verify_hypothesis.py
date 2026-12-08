#!/usr/bin/env python3
"""驗證演練心得：把某一手法在「出場方式 × 大盤燈 × 停損下限」下回放，5 分 K 與 1 分 K 分開看、樣本內外分開看。
用法：python3 verify_hypothesis.py <策略代號> [5m資料夾] [1m資料夾] [--no-mkt]
--no-mkt：只看不靠大盤燈的結果（Quan 12/08：跟篩選個股，大盤只當背景）。
手續費折扣讀環境變數 DT_DISC（預設 1.0＝不打折，Quan 實單是全額 0.1425%）。"""
import sys, os, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dtlab as L
args = [x for x in sys.argv[1:] if not x.startswith('--')]; no_mkt = '--no-mkt' in sys.argv
strat = args[0]; folders = args[1:] or ['5m', '1m']
DISC = float(os.environ.get('DT_DISC', '1.0')); BASE = dict(L.CFG, disc=DISC)
for fd in folders:
    data = L.load_folder(fd); days = sorted({k for s, d in data.items() if not s.startswith('^') for k in d['days']})
    P = L.prepare(data, days[1:]); mid = sorted(P)[len(P) * 2 // 3]
    rnd = sorted(L.summ(L.backtest(P, 'random', dict(BASE, min_stop_atr=0.45), seed=k))['avgR'] for k in range(30))
    print(f'== {fd} {len(P)} 天（樣本外從 {mid}）手續費折扣 {DISC}  隨機中位數 {rnd[15]:+.3f}')
    for ex in ('2R', 'vwap'):
        for msa in (0.15, 0.45):
            for mf in ((False,) if no_mkt else (False, True)):
                cfg = dict(BASE, min_stop_atr=msa, **({'trail': 'vwap', 'rr': 99} if ex == 'vwap' else {}))
                tr = L.backtest(P, strat, cfg, mkt_filter=mf)
                a = L.summ([t for t in tr if t['day'] < mid]); b = L.summ([t for t in tr if t['day'] >= mid])
                print(f"  出場 {ex:4s} 最小停損 {msa} ATR 大盤燈 {'是' if mf else '否'}：樣本內 n={a['n']} {a.get('avgR', 0):+.3f}R｜樣本外 n={b['n']} {b.get('avgR', 0):+.3f}R")
