#!/usr/bin/env python3
"""當沖大量回測（給 Google Colab 跑，也可本機跑）。只限台股、只做研究與模擬，不下單、不保證獲利。

Quan 2026-12-08 規則：
- 每一筆樣本都要先通過當沖篩選（dtlab.screen：流動性、波動、乖離、前日漲停、處置股、注意股），沒過的不算。
- 成本照實單：手續費 0.1425% 不打折（最低 20 元）＋現股當沖證交稅 0.15%，滑價 1 檔。
- 當沖統計完全獨立，不和短線帳戶、長線帳戶、融資融券混在一起；本檔不讀任何持倉檔。

做法：dtlab 的每個手法 × 參數網格（停利倍數、VWAP 移動停損、只做多／多空都做），
和「同樣條件下的隨機進場」比（預設 300 組種子），並分樣本內／樣本外（最後 1/3 天數）。
輸出：summary.csv（每組一行）、report.md（中文摘要）、trades.csv（每一筆交易）、run.json（參數與資料範圍）。
"""
import argparse, csv, itertools, json, os, random, statistics as st, sys, time
from concurrent.futures import ProcessPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dtlab

P = None  # 每個子行程各自一份（fork 時共享）

def _bt(job):
    strat, cfg, longs_only, days, seed = job
    PP = {d: P[d] for d in days}
    return job, dtlab.backtest(PP, strat, cfg, longs_only=longs_only, seed=seed)

def boot_ci(R, n=2000, seed=1):
    if len(R) < 5: return (None, None)
    rng = random.Random(seed); m = []
    for _ in range(n):
        s = [R[rng.randrange(len(R))] for _ in R]; m.append(sum(s) / len(s))
    m.sort(); return (round(m[int(n * .025)], 3), round(m[int(n * .975)], 3))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--data', required=True, help='1 分 K 資料夾（每檔一個 json，含 TWII_1m.json）')
    ap.add_argument('--alerts', default=None, help='alerts.json（處置／注意股），沒給就用 dtlab 預設路徑')
    ap.add_argument('--out', required=True, help='結果資料夾')
    ap.add_argument('--disc', type=float, default=1.0, help='手續費折扣，1.0＝不打折（Quan 實單）')
    ap.add_argument('--seeds', type=int, default=300, help='隨機對照組種子數')
    ap.add_argument('--rr', default='1.5,2,3', help='停利倍數（R）')
    ap.add_argument('--trail', default='none,vwap', help='移動停損')
    ap.add_argument('--sides', default='long,both', help='long＝只做先買後賣；both＝多空都做')
    ap.add_argument('--oos', type=float, default=1 / 3, help='最後多少比例的天數當樣本外')
    ap.add_argument('--strats', default=None, help='只跑某些手法，逗號分隔')
    ap.add_argument('--workers', type=int, default=os.cpu_count() or 2)
    a = ap.parse_args()
    if a.alerts:
        dtlab.ALERTS_PATH = a.alerts; dtlab._ALERTS = None
    os.makedirs(a.out, exist_ok=True)
    t0 = time.time()
    data = dtlab.load_folder(a.data)
    if '^TWII' not in data and 'TWII' in data: data['^TWII'] = data.pop('TWII')
    days = sorted({k for s, d in data.items() if not s.startswith('^') for k in d['days']})
    global P
    P = dtlab.prepare(data, days[1:])
    ds = sorted(P); k = max(1, round(len(ds) * (1 - a.oos)))
    periods = {'全期': ds, '樣本內': ds[:k], '樣本外': ds[k:]}
    n_alert = len(dtlab.alerts().get('disposal', [])), sum(len(v) for v in dtlab.alerts().get('attention', {}).values())
    print(f'資料 {len(data)} 檔、{len(ds)} 個交易日（{ds[0]}～{ds[-1]}），每天過當沖篩選平均 {st.mean(D["n_cand"] for D in P.values()):.0f} 檔；'
          f'處置紀錄 {n_alert[0]} 筆、注意紀錄 {n_alert[1]} 筆；手續費折扣 {a.disc}', flush=True)

    strats = [s for s in dtlab.STRATS if not a.strats or s in a.strats.split(',')]
    grid = list(itertools.product([float(x) for x in a.rr.split(',')], a.trail.split(','), a.sides.split(',')))
    jobs = []
    for rr, trail, side in grid:
        cfg = dict(dtlab.CFG, disc=a.disc, rr=rr, trail=None if trail == 'none' else trail)
        for pname, pd in periods.items():
            if not pd: continue
            for s in strats: jobs.append((s, cfg, side == 'long', tuple(pd), 0))
            for seed in range(a.seeds): jobs.append(('random', cfg, side == 'long', tuple(pd), seed))
    print(f'{len(strats)} 個手法 × {len(grid)} 組參數 × {len(periods)} 段，加隨機對照 → {len(jobs)} 次回測，{a.workers} 核', flush=True)

    res = {}
    with ProcessPoolExecutor(a.workers) as ex:
        for i, (job, tr) in enumerate(ex.map(_bt, jobs, chunksize=8)):
            s, cfg, lo, pd, seed = job
            key = (s, cfg['rr'], cfg['trail'] or 'none', 'long' if lo else 'both', pd)
            res.setdefault(key, []).append(tr)
            if (i + 1) % 500 == 0: print(f'  {i + 1}/{len(jobs)}  {time.time() - t0:.0f}s', flush=True)

    pname_of = {tuple(v): k for k, v in periods.items()}
    rows = []; all_trades = []
    for (s, rr, trail, side, pd), trs in res.items():
        if s == 'random': continue
        tr = trs[0]; sm = dtlab.summ(tr); R = [t['R'] for t in tr]
        rnd = [dtlab.summ(x) for x in res.get(('random', rr, trail, side, pd), [])]
        rR = sorted(x['avgR'] for x in rnd if x['n'])
        beat = round(sum(1 for x in rR if x < sm['avgR']) / len(rR) * 100, 1) if sm['n'] and rR else None
        lo, hi = boot_ci(R)
        rows.append(dict(手法=s, 名稱=dtlab.NAMES.get(s, s), 期間=pname_of[pd], 停利R=rr, 移動停損=trail, 方向='只做多' if side == 'long' else '多空',
                         樣本數=sm['n'], 勝率=sm.get('win'), 平均R=sm.get('avgR'), 平均R_95區間下=lo, 平均R_95區間上=hi, PF=sm.get('PF'),
                         淨損益=sm.get('net'), 成本=sm.get('cost'),
                         隨機平均R中位數=rR[len(rR) // 2] if rR else None, 隨機平均R95分位=rR[int(len(rR) * .95)] if rR else None,
                         贏過隨機百分比=beat, 隨機樣本數中位=st.median(x['n'] for x in rnd) if rnd else None))
        if pname_of[pd] == '全期':
            for t in tr: all_trades.append(dict(t, rr=rr, trail=trail, side=side))
    rows.sort(key=lambda r: (r['期間'] != '全期', -(r['平均R'] or -9)))

    with open(os.path.join(a.out, 'summary.csv'), 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    if all_trades:
        keys = ['strat', 'rr', 'trail', 'side', 'day', 'sym', 'dir', 'why', 'et', 'xt', 'entry', 'exit', 'stop', 'lots', 'gross', 'cost', 'net', 'R', 'exit_reason', 'mstate', 'gap', 'score']
        with open(os.path.join(a.out, 'trades.csv'), 'w', newline='', encoding='utf-8-sig') as f:
            w = csv.DictWriter(f, fieldnames=keys, extrasaction='ignore'); w.writeheader(); w.writerows(all_trades)

    # 判定：樣本內、樣本外都「平均R > 0 且贏過 95% 隨機」才算候選
    by = {}
    for r in rows: by.setdefault((r['手法'], r['停利R'], r['移動停損'], r['方向']), {})[r['期間']] = r
    cands = [v for v in by.values() if all(p in v and v[p]['樣本數'] >= 20 and (v[p]['平均R'] or -9) > 0 and (v[p]['贏過隨機百分比'] or 0) >= 95 for p in ('樣本內', '樣本外'))]
    L = [f'# 當沖大量回測結果（{time.strftime("%Y-%m-%d %H:%M")}）', '',
         f'- 資料：{len(ds)} 個交易日（{ds[0]}～{ds[-1]}），{len(data)} 檔 {os.path.basename(a.data.rstrip("/"))} K；每天過當沖篩選平均 {st.mean(D["n_cand"] for D in P.values()):.0f} 檔。',
         f'- 篩選：只用通過 dtlab.screen 的樣本（含處置股、注意股排除）。當沖統計獨立，不含短線／長線帳戶與融資融券。',
         f'- 成本：手續費 0.1425%×{a.disc}（最低 20 元）＋當沖稅 0.15%，滑價 1 檔，13:20 強制平倉。',
         f'- 對照：每組參數各跑 {a.seeds} 組隨機進場（同篩選、同風控、同方向限制）。樣本外＝最後 {len(periods["樣本外"])} 天。',
         f'- 用時 {time.time() - t0:.0f} 秒。', '',
         f'## 結論：樣本內外都為正且贏過 95% 隨機的組合 {len(cands)} 組', '']
    if cands:
        for v in cands:
            r = v['全期']; L.append(f"- {r['名稱']}（停利 {r['停利R']}R、移動停損 {r['移動停損']}、{r['方向']}）：全期 {r['樣本數']} 筆，平均 {r['平均R']:+.3f}R，95% 區間 {r['平均R_95區間下']}～{r['平均R_95區間上']}")
    else:
        L.append('- 沒有。扣完全額成本後，沒有任何手法在樣本內、樣本外都穩定贏過隨機進場。')
    L += ['', '## 全期前 15 名（依平均R）', '', '| 手法 | 停利R | 移動停損 | 方向 | 樣本數 | 勝率% | 平均R | 95%區間 | 隨機中位 | 贏過隨機% |', '|---|---|---|---|---|---|---|---|---|---|']
    for r in [r for r in rows if r['期間'] == '全期'][:15]:
        L.append(f"| {r['名稱']} | {r['停利R']} | {r['移動停損']} | {r['方向']} | {r['樣本數']} | {r['勝率']} | {r['平均R']} | {r['平均R_95區間下']}～{r['平均R_95區間上']} | {r['隨機平均R中位數']} | {r['贏過隨機百分比']} |")
    L += ['', '完整數字見 summary.csv（每組×每段一行）與 trades.csv（全期每一筆交易）。']
    open(os.path.join(a.out, 'report.md'), 'w', encoding='utf-8').write('\n'.join(L))
    json.dump(dict(args=vars(a), days=[ds[0], ds[-1], len(ds)], n_symbols=len(data), oos_from=periods['樣本外'][0] if periods['樣本外'] else None,
                   candidates=len(cands), seconds=round(time.time() - t0)), open(os.path.join(a.out, 'run.json'), 'w'), ensure_ascii=False, indent=1)
    print('\n'.join(L[:12 + len(cands)]))

if __name__ == '__main__':
    main()
