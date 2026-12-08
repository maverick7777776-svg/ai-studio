"""量價口訣的當沖版驗證（1 分 K）：「價漲無量多半假突破」「放量突破更值得關注」
用法：python3 -I vp_intraday_bt.py <1分K資料夾> <輸出json>
- 開盤區間＝09:00-09:30 最高價；09:30-12:30 第一次突破開盤區間高點那一分鐘為訊號。
- 量比＝突破前 5 分鐘量合計 ÷ 當天 09:01 起每 5 分鐘平均量。放量 ≥1.5、無量 ≤0.8。
- 下一分鐘開盤進，13:20 收盤出；另測「跌破開盤區間低點停損」版本。
- 當沖成本：手續費 0.1425% 不打折 ×2＋當沖稅 0.15% = 0.435%。
- 隨機對照：同一檔同一天，09:30-12:30 隨機一分鐘進場（每檔每天 20 次平均）。
"""
import json, os, sys, random
import numpy as np
D, OUT = sys.argv[1], sys.argv[2]
COST = 0.001425 * 2 + 0.0015
random.seed(7)
res = {'big': [], 'mid': [], 'none': [], 'rand': [], 'big_stop': [], 'none_stop': []}
days = set()
for f in sorted(os.listdir(D)):
    if not f.endswith('_1m.json'): continue
    bars = json.load(open(os.path.join(D, f))).get('bars', [])
    byday = {}
    for b in bars:
        if b['c'] and b['c'] > 0: byday.setdefault(b['t'][:10], []).append(b)
    for day, bs in byday.items():
        bs = [b for b in bs if '09:00' <= b['t'][11:16] <= '13:25']
        if len(bs) < 200: continue
        days.add(day)
        t = [b['t'][11:16] for b in bs]
        orb = [b for b in bs if t[bs.index(b)] < '09:30']
        if len(orb) < 20: continue
        hi, lo = max(b['h'] for b in orb), min(b['l'] for b in orb)
        exit_i = max(i for i, x in enumerate(t) if x <= '13:20')
        px_exit = bs[exit_i]['c']
        cand = [i for i, x in enumerate(t) if '09:30' <= x <= '12:30' and i + 1 < exit_i]
        for _ in range(20):
            i = random.choice(cand); e = bs[i + 1]['o']
            res['rand'].append(px_exit / e - 1 - COST)
        for i in cand:
            if bs[i]['c'] > hi:
                v5 = sum(b['v'] for b in bs[max(1, i - 4):i + 1])
                avg5 = sum(b['v'] for b in bs[1:i + 1]) / max(1, i) * 5
                vr = v5 / avg5 if avg5 > 0 else 0
                e = bs[i + 1]['o']; r = px_exit / e - 1 - COST
                # 停損：之後跌破開盤區間低點就出
                rs = r
                for j in range(i + 1, exit_i + 1):
                    if bs[j]['l'] <= lo: rs = lo / e - 1 - COST; break
                k = 'big' if vr >= 1.5 else ('none' if vr <= 0.8 else 'mid')
                res[k].append(r)
                if k in ('big', 'none'): res[k + '_stop'].append(rs)
                break
out = {'days': sorted(days), 'cost': COST}
for k, v in res.items():
    a = np.array(v)
    if len(a) == 0: continue
    out[k] = dict(n=len(a), mean=round(a.mean() * 100, 3), win=round((a > 0).mean() * 100, 1),
                  t=round(a.mean() / (a.std(ddof=1) / np.sqrt(len(a))), 2))
json.dump(out, open(OUT, 'w'), ensure_ascii=False, indent=1)
print('交易日', len(days), days and (min(days), max(days)))
for k in res:
    if k in out: print(k, out[k])
