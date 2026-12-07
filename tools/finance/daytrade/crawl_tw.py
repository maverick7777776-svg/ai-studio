#!/usr/bin/env python3
"""台股當沖資料爬蟲（只限台股：證交所上市＋櫃買上櫃）。每天收盤後跑一次，資料一直累積。

每個交易日抓 5 份官方資料，原始 JSON 存在 <out>/raw/YYYY-MM-DD/：
  twse_quotes   證交所 MI_INDEX 全部上市股票日行情（開高低收、量、值）
  twse_dt       證交所 TWTB4U 每檔現股當沖成交股數、買賣金額、暫停先賣後買註記
  twse_inst     證交所 T86 三大法人買賣超
  tpex_quotes   櫃買 dailyQuotes 全部上櫃股票日行情
  tpex_dt       櫃買 intraday/stat 每檔現股當沖成交
沒開盤的日子（假日、颱風假）官方會回空資料，記在 raw/closed.txt 不重抓。

用法：python3 crawl_tw.py --out <資料夾> --start 2026-09-01 [--end 今天]
"""
import argparse, datetime as dt, json, os, sys, time, urllib.request

UA = {'User-Agent': 'Mozilla/5.0 (research script)'}
TZ = dt.timezone(dt.timedelta(hours=8))

def urls(d):
    a, b = d.strftime('%Y%m%d'), d.strftime('%Y/%m/%d')
    return {
        'twse_quotes': f'https://www.twse.com.tw/rwd/zh/afterTrading/MI_INDEX?date={a}&type=ALLBUT0999&response=json',
        'twse_dt': f'https://www.twse.com.tw/exchangeReport/TWTB4U?response=json&date={a}&selectType=All',
        'twse_inst': f'https://www.twse.com.tw/rwd/zh/fund/T86?date={a}&selectType=ALLBUT0999&response=json',
        'tpex_quotes': f'https://www.tpex.org.tw/www/zh-tw/afterTrading/dailyQuotes?date={b}&response=json',
        'tpex_dt': f'https://www.tpex.org.tw/www/zh-tw/intraday/stat?date={b}&type=Daily&response=json',
    }

def fetch(url):
    for i in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return json.loads(r.read().decode('utf-8', 'replace'))
        except Exception as e:  # 證交所太快會擋（307 或安全性頁面），停久一點再試
            last = e; time.sleep(30)
    raise RuntimeError(f'{url}: {last}')

def has_data(key, j):
    if key == 'twse_quotes':
        return any('每日收盤行情' in (t.get('title') or '') and t.get('data') for t in j.get('tables', []))
    if key == 'tpex_quotes':
        return bool(j.get('tables') and j['tables'][0].get('data'))
    if key in ('twse_dt', 'tpex_dt'):
        return len(j.get('tables', [])) > 1 and bool(j['tables'][1].get('data'))
    return bool(j.get('data'))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True); ap.add_argument('--start', required=True)
    ap.add_argument('--end', default=dt.datetime.now(TZ).strftime('%Y-%m-%d')); ap.add_argument('--sleep', type=float, default=4.0)
    a = ap.parse_args()
    raw = os.path.join(a.out, 'raw'); os.makedirs(raw, exist_ok=True)
    closed_f = os.path.join(raw, 'closed.txt')
    closed = set(open(closed_f).read().split()) if os.path.exists(closed_f) else set()
    d = dt.date.fromisoformat(a.start); end = dt.date.fromisoformat(a.end)
    today = dt.datetime.now(TZ)
    while d <= end:
        ds = d.isoformat()
        if d.weekday() >= 5 or ds in closed:
            d += dt.timedelta(days=1); continue
        if d == today.date() and today.hour < 15:  # 當天要等官方 15 點後公布
            break
        folder = os.path.join(raw, ds); os.makedirs(folder, exist_ok=True)
        for key, url in urls(d).items():
            path = os.path.join(folder, key + '.json')
            if os.path.exists(path): continue
            try:
                j = fetch(url)
            except Exception as e:  # 被擋或還沒公布：記下來，明天重跑會補
                print(ds, key, '抓不到', str(e)[:80], file=sys.stderr); time.sleep(a.sleep); continue
            time.sleep(a.sleep)
            if key == 'twse_quotes' and not has_data(key, j):
                closed.add(ds); open(closed_f, 'a').write(ds + '\n'); print(ds, '沒開盤'); break
            if not has_data(key, j):
                print(ds, key, '沒資料（可能還沒公布）', file=sys.stderr); continue
            json.dump(j, open(path, 'w'), ensure_ascii=False)
        if ds not in closed: print(ds, sorted(os.listdir(folder)))
        else:
            try: os.rmdir(folder)
            except OSError: pass
        d += dt.timedelta(days=1)

if __name__ == '__main__':
    main()
