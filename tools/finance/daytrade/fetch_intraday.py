#!/usr/bin/env python3
"""抓台股日內 K（Yahoo chart API）：1 分 K 約最近 7 個交易日、5 分 K 約最近 60 天。
用法：python3 fetch_intraday.py --out data --interval 1m --range 7d 2330 2317 ...
輸出：data/<代號>_<interval>.json，每筆 {t(台灣時間 ISO), o,h,l,c,v(股)}；另存前一日收盤（算漲跌停）。
"""
import argparse, json, os, sys, time, urllib.request, urllib.parse, datetime as dt

TZ = dt.timezone(dt.timedelta(hours=8))

def _chart(q):
    req = urllib.request.Request('https://query1.finance.yahoo.com/v8/finance/chart/' + q, headers={'User-Agent': 'Mozilla/5.0'})
    d = json.load(urllib.request.urlopen(req, timeout=20))['chart']
    return d['result'][0] if d.get('result') and d['result'][0].get('timestamp') else None

def get(sym, interval, rng):
    sufs = ('',) if sym.startswith('^') else ('.TW', '.TWO')
    days = int(rng.rstrip('d'))
    for suf in sufs:
        q = urllib.parse.quote(sym + suf)
        try:
            if interval == '1m' and days > 7:  # Yahoo 1 分 K 一次最多 7 天、最遠約 30 天：分段抓再接起來
                now = int(time.time()); parts = []; days = min(days, 29)
                for k in range((days + 6) // 7):
                    p2 = now - k * 7 * 86400; p1 = max(now - days * 86400, p2 - 7 * 86400)
                    if p1 >= p2: break
                    try:
                        r = _chart(f'{q}?interval=1m&period1={p1}&period2={p2}')
                    except Exception:
                        r = None  # 超過 Yahoo 可回溯範圍的那段就略過
                    if r: parts.append(r)
                if not parts: continue
                base = parts[-1]; qq = base['indicators']['quote'][0]
                seen = set(base['timestamp'])
                for r in reversed(parts[:-1]):
                    rq = r['indicators']['quote'][0]
                    for i, t in enumerate(r['timestamp']):
                        if t in seen: continue
                        seen.add(t); base['timestamp'].append(t)
                        for f in ('open', 'high', 'low', 'close', 'volume'): qq[f].append(rq[f][i])
                order = sorted(range(len(base['timestamp'])), key=lambda i: base['timestamp'][i])
                base['timestamp'] = [base['timestamp'][i] for i in order]
                for f in ('open', 'high', 'low', 'close', 'volume'): qq[f] = [qq[f][i] for i in order]
                return suf, base
            r = _chart(f'{q}?interval={interval}&range={rng}')
            if r: return suf, r
        except Exception:
            continue
    return None, None

def daily_close(sym, suf):
    url = f'https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym + suf)}?interval=1d&range=6mo'
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    r = json.load(urllib.request.urlopen(req, timeout=20))['chart']['result'][0]
    q = r['indicators']['quote'][0]
    out = {}
    for t, c, v in zip(r['timestamp'], q['close'], q['volume']):
        if c is None: continue
        out[dt.datetime.fromtimestamp(t, TZ).strftime('%Y-%m-%d')] = {'c': round(c, 2), 'v': v}
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='data'); ap.add_argument('--interval', default='1m'); ap.add_argument('--range', default='7d')
    ap.add_argument('--merge', action='store_true', help='和既有檔案合併累積')
    ap.add_argument('syms', nargs='+'); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    for s in a.syms:
        suf, r = get(s, a.interval, a.range)
        if not r: print('跳過', s, file=sys.stderr); continue
        q = r['indicators']['quote'][0]; bars = []
        for i, t in enumerate(r['timestamp']):
            o, h, l, c, v = (q[k][i] for k in ('open', 'high', 'low', 'close', 'volume'))
            if None in (o, h, l, c): continue
            ts = dt.datetime.fromtimestamp(t, TZ)
            if not (dt.time(9, 0) <= ts.time() <= dt.time(13, 30)): continue
            bars.append({'t': ts.strftime('%Y-%m-%dT%H:%M'), 'o': round(o, 2), 'h': round(h, 2), 'l': round(l, 2), 'c': round(c, 2), 'v': int(v or 0)})
        daily = daily_close(s, suf)
        path = os.path.join(a.out, f"{s.lstrip('^')}_{a.interval}.json")
        if a.merge and os.path.exists(path):  # 累積：保留舊檔有、新抓沒有的 K 棒（Yahoo 1 分 K 只能回溯 30 天）
            old = json.load(open(path)); have = {b['t'] for b in bars}
            bars = sorted([b for b in old['bars'] if b['t'] not in have] + bars, key=lambda b: b['t'])
            daily = {**old.get('daily', {}), **daily}
        json.dump({'sym': s, 'market': 'INDEX' if not suf else 'TWSE' if suf == '.TW' else 'TPEx', 'interval': a.interval,
                   'fetched': dt.datetime.now(TZ).isoformat(timespec='minutes'), 'bars': bars, 'daily': daily},
                  open(os.path.join(a.out, f"{s.lstrip('^')}_{a.interval}.json"), 'w'), ensure_ascii=False)
        print(s, suf, len(bars)); time.sleep(0.4)

if __name__ == '__main__':
    main()
