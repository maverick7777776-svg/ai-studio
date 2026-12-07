#!/usr/bin/env python3
"""漂價廳・當沖回放模擬器（研究用，不下單、不保證獲利）

概念取自 Quan 給的「當沖訓練機」影片：用歷史日內資料一根一根回放，讓機器人與「隨機對照組」
在同一天同一檔同場進出，最後比扣完成本後的成績。這裡用金融辦公室自己的規則實作：

- 成交模型：訊號在第 i 根收盤確認 → 第 i+1 根開盤成交，再加 1 檔滑價（買貴一檔、賣便宜一檔）。
  停損：該根最低（空單看最高）碰到停損價就出，跳空穿越時用開盤價，再加 1 檔滑價。
  停利：要「穿過」目標價 1 檔才算成交（限價單排隊不一定輪到）。同一根同時碰停損和停利，一律算停損（保守）。
  收盤前強制平倉：最後一根（約 13:24）收盤價再扣 1 檔。
- 成本：手續費 0.1425%×折扣（每邊最低 20 元），現股當沖證交稅 0.15%（減半到 2027-12-31，賣出那邊課）。
- 風控：短期帳戶本金 1,000 萬；單筆風險 = 本金 × risk_pct（預設 1%），股數 = 風險 ÷（停損距離＋每股來回成本），
  以「張」為單位；名目金額不超過本金；股數不超過前一天成交量 1%；每日累計虧損達本金 2% 當天停手。
- 沒訊號就空手。

用法：python3 sim.py --data <資料夾> [--strategy orb|vwap|random|all] [--seeds 200] [--fee-discount 1.0]
"""
import argparse, glob, json, math, os, random, statistics as st, collections, datetime as dt

FEE, TAX, MINFEE = 0.001425, 0.0015, 20

def tick(p):
    return 0.01 if p < 10 else 0.05 if p < 50 else 0.1 if p < 100 else 0.5 if p < 500 else 1 if p < 1000 else 5

def rnd_tick(p, up):
    t = tick(p); n = p / t
    return round((math.ceil(n - 1e-9) if up else math.floor(n + 1e-9)) * t, 2)

def fee(amount, disc):
    return max(MINFEE, amount * FEE * disc)

# ---------- 資料 ----------
def load(folder):
    days = collections.defaultdict(dict)  # day -> sym -> {bars, prev_close, prev_vol}
    for f in sorted(glob.glob(os.path.join(folder, '*.json'))):
        d = json.load(open(f)); sym = d['sym']
        by = collections.defaultdict(list)
        for b in d['bars']:
            by[b['t'][:10]].append(b)
        dk = sorted(d['daily'])
        for day, bars in by.items():
            prev = [k for k in dk if k < day]
            if not prev or len(bars) < 20: continue
            pc = d['daily'][prev[-1]]
            days[day][sym] = {'bars': bars, 'prev_close': pc['c'], 'prev_vol': pc['v'] or 0,
                              'close': d['daily'].get(day, {}).get('c')}
    return days

# ---------- 指標 ----------
def vwap_series(bars):
    pv = vv = 0; out = []
    for b in bars:
        tp = (b['h'] + b['l'] + b['c']) / 3; pv += tp * b['v']; vv += b['v']
        out.append(pv / vv if vv else tp)
    return out

def atr_series(bars, n=14):
    out, prev, a = [], None, None
    for b in bars:
        tr = b['h'] - b['l'] if prev is None else max(b['h'] - b['l'], abs(b['h'] - prev), abs(b['l'] - prev))
        a = tr if a is None else a + (tr - a) / n
        out.append(a); prev = b['c']
    return out

def minutes(t):
    return int(t[11:13]) * 60 + int(t[14:16])

# ---------- 策略：回傳 (進場確認的 bar index, 方向 +1/-1, 停損價) 或 None ----------
def strat_orb(bars, ctx):
    or_min = ctx.get('or_min', 15); far = ctx.get('orb_stop') == 'far'; mk = ctx.get('mkt')
    """開盤區間突破：前 or_min 分鐘高低點；之後收盤站上區間高且量放大 → 多，停損區間中點。"""
    end = 9 * 60 + or_min
    orb = [b for b in bars if minutes(b['t']) < end]
    if len(orb) < 3: return None
    hi, lo = max(b['h'] for b in orb), min(b['l'] for b in orb)
    mid = (hi + lo) / 2
    vols = [b['v'] for b in orb]; avgv = sum(vols) / len(vols)
    for i, b in enumerate(bars):
        m = minutes(b['t'])
        if m < end: continue
        if m > 11 * 60: break
        side = mk.get(b['t']) if mk is not None else 0
        if b['c'] > hi and b['v'] >= avgv * 0.5 and side >= 0:
            return i, +1, lo if far else mid
        if b['c'] < lo and b['v'] >= avgv * 0.5 and side <= 0:
            return i, -1, hi if far else mid
    return None

def strat_vwap(bars, ctx):
    """VWAP 回測：9:30 後價格在 VWAP 上、VWAP 走升，拉回碰到 VWAP 又收回其上 → 多，停損拉回低點下 1 檔。"""
    vw = vwap_series(bars)
    for i in range(2, len(bars)):
        b = bars[i]; m = minutes(b['t'])
        if m < 9 * 60 + 30: continue
        if m > 12 * 60: break
        k = max(0, i - 15)
        up = vw[i] > vw[k] and bars[k]['c'] > vw[k]
        dn = vw[i] < vw[k] and bars[k]['c'] < vw[k]
        if up and b['l'] <= vw[i] and b['c'] > vw[i] and b['c'] > b['o']:
            return i, +1, rnd_tick(min(b['l'], bars[i - 1]['l']) - tick(b['l']), False)
        if dn and b['h'] >= vw[i] and b['c'] < vw[i] and b['c'] < b['o']:
            return i, -1, rnd_tick(max(b['h'], bars[i - 1]['h']) + tick(b['h']), True)
    return None

def strat_random(bars, ctx):
    """隨機對照組：隨機時間（9:05–12:00）、隨機方向；停損距離跟 ATR 綁，讓風險大小跟策略可比。"""
    r = ctx['rng']; at = atr_series(bars)
    idx = [i for i, b in enumerate(bars) if 9 * 60 + 5 <= minutes(b['t']) <= 12 * 60]
    if not idx: return None
    i = r.choice(idx); d = r.choice((1, -1))
    dist = max(at[i] * ctx.get('atr_k', 3), tick(bars[i]['c']) * 2)
    return i, d, bars[i]['c'] - d * dist

def market_side(days, proxy='0050'):
    out = {}
    for day, d in days.items():
        if proxy not in d: continue
        bars = d[proxy]['bars']; vw = vwap_series(bars)
        out[day] = {b['t']: (1 if b['c'] > v else -1) for b, v in zip(bars, vw)}
    return out

STRATS = {'orb': strat_orb, 'vwap': strat_vwap, 'random': strat_random}

# ---------- 執行一筆 ----------
def run_trade(bars, sig, cfg, info):
    i, d, stop = sig
    sl = cfg.get('slip', 1)
    if i + 1 >= len(bars): return None
    eb = bars[i + 1]
    entry = rnd_tick(eb['o'] + d * sl * tick(eb['o']), d > 0)
    stop = rnd_tick(stop, d < 0)
    risk_ps = (entry - stop) * d
    if risk_ps <= 0: return None
    rt_cost_ps = 0 if cfg.get('nocost') else entry * (2 * FEE * cfg['disc'] + TAX)
    lots = int(cfg['equity'] * cfg['risk_pct'] / (risk_ps + rt_cost_ps) // 1000)
    lots = min(lots, int(cfg['equity'] // (entry * 1000)), int(info['prev_vol'] * 0.01 // 1000))
    if lots < 1: return {'skip': 'size'}
    sh = lots * 1000
    target = entry + d * risk_ps * cfg['rr'] if cfg['rr'] else None
    exitp = reason = None; ex_i = None
    for j in range(i + 1, len(bars)):
        b = bars[j]
        if minutes(b['t']) >= cfg['flat_min'] or j == len(bars) - 1:
            exitp, reason, ex_i = rnd_tick(b['c'] - d * sl * tick(b['c']), d < 0), '收盤前平倉', j; break
        hit_stop = (b['l'] <= stop) if d > 0 else (b['h'] >= stop)
        if hit_stop:
            px = min(stop, b['o']) if d > 0 else max(stop, b['o'])
            exitp, reason, ex_i = rnd_tick(px - d * sl * tick(px), d < 0), '停損', j; break
        if target is not None:
            hit_t = (b['h'] >= target + tick(target)) if d > 0 else (b['l'] <= target - tick(target))
            if hit_t:
                exitp, reason, ex_i = rnd_tick(target, d < 0), '停利', j; break
    buy, sell = (entry, exitp) if d > 0 else (exitp, entry)
    gross = (sell - buy) * sh
    cost = 0 if cfg.get('nocost') else fee(buy * sh, cfg['disc']) + fee(sell * sh, cfg['disc']) + sell * sh * TAX
    net = gross - cost
    return {'dir': d, 'entry_t': eb['t'], 'exit_t': bars[ex_i]['t'], 'entry': entry, 'exit': exitp, 'stop': stop,
            'lots': lots, 'gross': round(gross), 'cost': round(cost), 'net': round(net),
            'R': net / (risk_ps * sh), 'reason': reason, 'risk_amt': round(risk_ps * sh)}

def backtest(days, strat, cfg, seed=0):
    """每天先算出所有檔的候選單，再照「進場時間」排序，模擬一個人同一時間只能顧幾檔：
    每天最多 max_trades 筆、同時最多 max_conc 筆持倉、已實現虧損達本金 day_stop 就停手。"""
    rng = random.Random(seed); trades = []; skipped = collections.Counter()
    for day in sorted(days):
        cands = []
        for sym in sorted(days[day]):
            info = days[day][sym]; bars = info['bars']
            sig = STRATS[strat](bars, {'rng': rng, 'atr_k': cfg['atr_k'], 'or_min': cfg['or_min'], 'orb_stop': cfg['orb_stop'], 'mkt': cfg['mkt'].get(day) if cfg.get('mkt') is not None else None})
            if not sig: skipped['沒訊號'] += 1; continue
            t = run_trade(bars, sig, cfg, info)
            if not t: skipped['無法進場'] += 1; continue
            if 'skip' in t: skipped['部位太小或流動性不足'] += 1; continue
            gap = (bars[0]['o'] / info['prev_close'] - 1) * 100
            t.update(day=day, sym=sym, gap=round(gap, 2), price=bars[0]['o'],
                     tick_cost_bp=round(tick(bars[0]['o']) / bars[0]['o'] * 1e4, 1),
                     day_range=round((max(b['h'] for b in bars) - min(b['l'] for b in bars)) / info['prev_close'] * 100, 2))
            cands.append(t)
        if strat == 'random': rng.shuffle(cands)
        cands.sort(key=lambda t: t['entry_t'])
        taken = []
        for t in cands:
            if len(taken) >= cfg['max_trades']: skipped['當天筆數已滿'] += 1; continue
            realized = sum(x['net'] for x in taken if x['exit_t'] <= t['entry_t'])
            if realized <= -cfg['equity'] * cfg['day_stop']: skipped['日停損'] += 1; continue
            if sum(1 for x in taken if x['exit_t'] > t['entry_t']) >= cfg['max_conc']: skipped['同時持倉已滿'] += 1; continue
            taken.append(t)
        trades += taken
    return trades, skipped

def stats(trades, equity):
    if not trades: return {'n': 0}
    net = [t['net'] for t in trades]; R = [t['R'] for t in trades]
    wins = [x for x in net if x > 0]; loss = [x for x in net if x <= 0]
    eq = peak = mdd = 0
    for x in net:
        eq += x; peak = max(peak, eq); mdd = min(mdd, eq - peak)
    return {'n': len(trades), 'win%': round(len(wins) / len(net) * 100, 1),
            'avgR': round(st.mean(R), 3), 'payoff': round((st.mean(wins) / -st.mean(loss)) if wins and loss and st.mean(loss) < 0 else float('nan'), 2),
            'PF': round(sum(wins) / -sum(loss), 2) if loss and sum(loss) < 0 else float('inf'),
            'net': round(sum(net)), 'gross': round(sum(t['gross'] for t in trades)), 'cost': round(sum(t['cost'] for t in trades)),
            'net%': round(sum(net) / equity * 100, 2), 'mdd%': round(mdd / equity * 100, 2)}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--data', required=True); ap.add_argument('--strategy', default='all')
    ap.add_argument('--seeds', type=int, default=200); ap.add_argument('--fee-discount', type=float, default=1.0)
    ap.add_argument('--risk-pct', type=float, default=0.01); ap.add_argument('--rr', type=float, default=2.0)
    ap.add_argument('--atr-k', type=float, default=3.0); ap.add_argument('--flat', default='13:20')
    ap.add_argument('--out', default=None); ap.add_argument('--max-trades', type=int, default=3)
    ap.add_argument('--slip', type=int, default=1); ap.add_argument('--no-cost', action='store_true')
    ap.add_argument('--or-min', type=int, default=15); ap.add_argument('--orb-stop', default='mid')
    ap.add_argument('--mkt-filter', action='store_true'); ap.add_argument('--days', default=None, help='起:迄，例如 2026-09-01:2026-10-31')
    a = ap.parse_args()
    cfg = {'equity': 10_000_000, 'risk_pct': a.risk_pct, 'disc': a.fee_discount, 'rr': a.rr, 'atr_k': a.atr_k,
           'day_stop': 0.02, 'max_trades': a.max_trades, 'max_conc': 2, 'slip': a.slip, 'nocost': a.no_cost, 'or_min': a.or_min, 'orb_stop': a.orb_stop, 'flat_min': int(a.flat[:2]) * 60 + int(a.flat[3:])}
    days = load(a.data)
    cfg['mkt'] = market_side(days) if a.mkt_filter else None
    for d in days.values(): d.pop('0050', None)  # 大盤代理只當濾網，不交易
    if a.days:
        lo, hi = a.days.split(':'); days = {k: v for k, v in days.items() if lo <= k <= hi}
    print(f'資料：{len(days)} 天，{sum(len(v) for v in days.values())} 檔日；手續費折扣 {a.fee_discount}，單筆風險 {a.risk_pct:.1%}，目標 {a.rr}R')
    res = {}
    for s in (['orb', 'vwap'] if a.strategy == 'all' else [a.strategy] if a.strategy != 'random' else []):
        tr, sk = backtest(days, s, cfg); res[s] = {'stats': stats(tr, cfg['equity']), 'skipped': dict(sk), 'trades': tr}
        print(s, res[s]['stats'], dict(sk))
    if a.strategy in ('all', 'random'):
        runs = [stats(backtest(days, 'random', cfg, seed)[0], cfg['equity']) for seed in range(a.seeds)]
        avgR = sorted(r['avgR'] for r in runs if r['n']); netp = sorted(r['net%'] for r in runs if r['n'])
        q = lambda xs, p: xs[min(len(xs) - 1, int(p * len(xs)))]
        res['random'] = {'seeds': a.seeds, 'avgR_p5_p50_p95': [q(avgR, .05), q(avgR, .5), q(avgR, .95)],
                         'net%_p5_p50_p95': [q(netp, .05), q(netp, .5), q(netp, .95)],
                         'win%_median': st.median(r['win%'] for r in runs if r['n']), 'n_median': st.median(r['n'] for r in runs)}
        print('random', res['random'])
        for s in ('orb', 'vwap'):
            if s in res and res[s]['stats']['n']:
                pct = sum(1 for x in avgR if x < res[s]['stats']['avgR']) / len(avgR) * 100
                res[s]['beats_random_pct'] = round(pct, 1); print(s, '平均 R 贏過隨機對照組的比例', round(pct, 1), '%')
    if a.out:
        json.dump(res, open(a.out, 'w'), ensure_ascii=False, indent=1, default=float)

if __name__ == '__main__':
    main()
