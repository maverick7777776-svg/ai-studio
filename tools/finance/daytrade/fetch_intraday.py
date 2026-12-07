#!/usr/bin/env python3
"""抓台股日內 K（Yahoo chart API）：1 分 K 約最近 7 個交易日、5 分 K 約最近 60 天。
用法：python3 fetch_intraday.py --out data --interval 1m --range 7d 2330 2317 ...
輸出：data/<代號>_<interval>.json，每筆 {t(台灣時間 ISO), o,h,l,c,v(股)}；另存前一日收盤（算漲跌停）。
"""
import argparse, json, os, sys, time, urllib.request, datetime as dt

TZ = dt.timezone(dt.timedelta(hours=8))

def get(sym, interval, rng):
    for suf in ('.TW', '.TWO'):
        url = f'https://query1.finance.yahoo.com/v8/finance/chart/{sym}{suf}?interval={interval}&range={rng}'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        try:
            d = json.load(urllib.request.urlopen(req, timeout=20))['chart']
        except Exception:
            continue
        if d.get('result') and d['result'][0].get('timestamp'):
            return suf, d['result'][0]
    return None, None

def daily_close(sym, suf):
    url = f'https://query1.finance.yahoo.com/v8/finance/chart/{sym}{suf}?interval=1d&range=6mo'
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
        json.dump({'sym': s, 'market': 'TWSE' if suf == '.TW' else 'TPEx', 'interval': a.interval,
                   'fetched': dt.datetime.now(TZ).isoformat(timespec='minutes'), 'bars': bars, 'daily': daily},
                  open(os.path.join(a.out, f'{s}_{a.interval}.json'), 'w'), ensure_ascii=False)
        print(s, suf, len(bars)); time.sleep(0.4)

if __name__ == '__main__':
    main()
