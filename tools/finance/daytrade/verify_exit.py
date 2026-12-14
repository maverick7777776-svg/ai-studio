#!/usr/bin/env python3
"""驗證出場規則（L12、L14）：同一批進場訊號，換不同出場方式，比較 5 分 K／1 分 K、樣本內外的平均 R。
用法：python3 verify_exit.py <5m資料夾> <1m資料夾> [策略,策略...] [出場名稱關鍵字,...]
不靠大盤燈；手續費讀 DT_DISC（預設 1.0＝不打折）；停損下限 0.45 日 ATR。研究用，不下單。"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dtlab as L
DISC = float(os.environ.get('DT_DISC', '1.0'))
strats = (sys.argv[3] if len(sys.argv) > 3 else 'orb,box,squeeze,retest,random').split(',')
VAR = {'原本(2R)': {}, 'L12a 收回就走': dict(fail_back=1), 'L12b 45分沒延伸就走': dict(stall=45),
       'L12 兩條都用': dict(fail_back=1, stall=45), 'L14a 0.8R保本貼進場': dict(be=(0.8, 'tight')), 'L14b 0.8R保本扣成本': dict(be=(0.8, 'cost')),
       'L14c 1.5R保本扣成本': dict(be=(1.5, 'cost')),
       'L27a 收回≥0.15ATR才走': dict(fail_back=1, fail_back_atr=0.15), 'L27b 收回≥0.15ATR且量≥1倍': dict(fail_back=1, fail_back_atr=0.15, fail_back_vol=1.0)}
# 第 4 個參數：只跑名稱含這些字的出場方式（逗號分隔），例如 原本,L12a,L27
if len(sys.argv) > 4: VAR = {k: v for k, v in VAR.items() if any(w in k for w in sys.argv[4].split(','))}
for fd in sys.argv[1:3]:
    data = L.load_folder(fd); days = sorted({k for s, d in data.items() if not s.startswith('^') for k in d['days']})
    P = L.prepare(data, days[1:]); mid = sorted(P)[len(P) * 2 // 3]
    print(f'== {os.path.basename(fd.rstrip("/"))} {len(P)} 天，樣本外從 {mid}，手續費折扣 {DISC}')
    for s in strats:
        for name, v in VAR.items():
            cfg = dict(L.CFG, disc=DISC, min_stop_atr=0.45, **v)
            rr = []
            for seed in (range(10) if s == 'random' else (0,)):
                rr += L.backtest(P, s, cfg, seed=seed)
            a = L.summ([t for t in rr if t['day'] < mid]); b = L.summ([t for t in rr if t['day'] >= mid])
            print(f"  {s:8s} {name:18s} 內 n={a['n']:4d} {a.get('avgR', 0):+.3f}R｜外 n={b['n']:4d} {b.get('avgR', 0):+.3f}R")
