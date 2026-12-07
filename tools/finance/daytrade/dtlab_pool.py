#!/usr/bin/env python3
"""把所有策略的訊號全部拿出來（不受每天筆數限制），看「進場那一刻」的大盤燈與盤感條件跟費後 R 的關係。
這是「盤感」的訓練：哪些條件下的訊號值得做、哪些要放棄。只用進場當下以前看得到的資料分組。
用法：python3 dtlab_pool.py --data <資料夾> [--disc 0.3] [--split 起日] [--out 檔名]"""
import argparse, collections, json, random, statistics as st, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dtlab as L

def pool(P, cfg, seed=0):
    rng = random.Random(seed); out = []
    for day in sorted(P):
        D = P[day]
        for sym, (b, T, f, r) in D['stocks'].items():
            iv = max(1, b[1]['m'] - b[0]['m'])
            ctx = dict(f=f, rng=rng, idx_ret=D['idx_ret'], iv=iv)
            for s, fn in list(L.STRATS.items()) + [('random', L.S_random)]:
                for sig in fn(b, T, ctx):
                    t = L.run_trade(b, T, sig, f, cfg)
                    if not t or 'skip' in t: continue
                    i = sig[0]; m = b[i]['m']; x = b[i]
                    ms = L.ms_at(D['ms'], m); br = D['breadth'].get(m)
                    rs = (x['c'] / f['prev_close'] - 1) * 100 - D['idx_ret'].get(m, 0)
                    t.update(strat=s, day=day, sym=sym, m=m, ms_align=ms * sig[1], breadth_align=(br - .5) * sig[1] if br is not None else None,
                             vol_ratio=T[i]['vol_ratio'], bar_rel=T[i]['bar_rel'], clv_align=T[i]['clv'] * sig[1],
                             rs_align=rs * sig[1], vwap_side=1 if (x['c'] - T[i]['vwap']) * sig[1] > 0 else -1,
                             gap_align=(b[0]['o'] / f['prev_close'] - 1) * 100 * sig[1], atr_pct=f['atr_pct'], score=r['score'])
                    out.append(t)
    return out

def bucket(rows, name, key, edges):
    g = collections.defaultdict(list)
    for t in rows:
        v = key(t)
        if v is None: continue
        lab = next((f'≤{e}' for e in edges if v <= e), f'>{edges[-1]}')
        g[lab].append(t['R'])
    order = [f'≤{e}' for e in edges] + [f'>{edges[-1]}']
    return name, [(k, len(g[k]), round(st.mean(g[k]), 3)) for k in order if g[k]]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--data', required=True); ap.add_argument('--disc', type=float, default=0.3)
    ap.add_argument('--out'); a = ap.parse_args()
    data = L.load_folder(a.data)
    if 'TWII' in data: data['^TWII'] = data.pop('TWII')
    days = sorted({k for s, d in data.items() if not s.startswith('^') for k in d['days']})
    P = L.prepare(data, days[1:]); cfg = dict(L.CFG, disc=a.disc)
    rows = pool(P, cfg)
    real = [t for t in rows if t['strat'] != 'random']; rnd = [t for t in rows if t['strat'] == 'random']
    print(f'訊號 {len(real)} 筆（隨機 {len(rnd)} 筆），{len(P)} 天')
    res = {}
    for nm, rs in (('策略訊號', real), ('隨機', rnd)):
        print(f'\n## {nm}：平均 {st.mean(t["R"] for t in rs):+.3f}R')
        tabs = [bucket(rs, '大盤燈同向(+1)/中性(0)/反向(-1)', lambda t: t['ms_align'], [-1, 0]),
                bucket(rs, '寬度同向（站上VWAP比例-50%）', lambda t: t['breadth_align'], [-.15, -.05, .05, .15]),
                bucket(rs, '相對大盤強弱同向（%）', lambda t: t['rs_align'], [-2, -0.5, 0.5, 2]),
                bucket(rs, '量比', lambda t: t['vol_ratio'], [0.8, 1.2, 2, 3]),
                bucket(rs, '單根量倍數', lambda t: t['bar_rel'], [0.8, 1.5, 3]),
                bucket(rs, '買賣壓同向（K棒收盤位置）', lambda t: t['clv_align'], [-0.3, 0.3]),
                bucket(rs, '在VWAP同側(1)/反側(-1)', lambda t: t['vwap_side'], [-1]),
                bucket(rs, '進場時間（開盤後分鐘）', lambda t: t['m'], [15, 30, 60, 120, 180]),
                bucket(rs, '跳空同向（%）', lambda t: t['gap_align'], [-3, -1, 1, 3]),
                bucket(rs, '日波動 ATR%', lambda t: t['atr_pct'], [3, 4.5, 6]),
                bucket(rs, '多(1)/空(-1)', lambda t: t['dir'], [-1])]
        res[nm] = tabs
        for name, rowsb in tabs:
            print(' ', name, '｜', '  '.join(f'{k}:{n}筆 {r:+.2f}' for k, n, r in rowsb))
    by = collections.defaultdict(list)
    for t in real: by[t['strat']].append(t['R'])
    if a.out: json.dump(dict(tables=res, n=len(real), days=len(P)), open(a.out, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
