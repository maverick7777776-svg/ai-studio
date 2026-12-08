#!/usr/bin/env python3
"""抓上市櫃「處置股」與「注意股」歷史（當沖篩選要排除）。

Quan 2026-12-08：當沖回放每一筆樣本都要先過當沖篩選名單。處置股（分盤撮合、預收款券）和剛被列注意的股票
不適合當沖，篩選時要排除，否則回放樣本會混進實際上做不了的單。

來源（都是官方公開資料，不需金鑰）：
  上市處置  https://www.twse.com.tw/rwd/zh/announcement/punish?startDate=YYYYMMDD&endDate=YYYYMMDD&response=json
  上市注意  https://www.twse.com.tw/rwd/zh/announcement/notice?startDate=...&endDate=...&response=json
  上櫃處置  https://www.tpex.org.tw/www/zh-tw/bulletin/disposal?startDate=YYYY/MM/DD&endDate=...&response=json
  上櫃注意  https://www.tpex.org.tw/www/zh-tw/bulletin/attention?startDate=...&endDate=...&response=json
輸出 <out>/alerts.json：{"disposal": [{sym, name, start, end, mkt}], "attention": {"YYYY-MM-DD": [sym, ...]}, "updated": ...}
（注意股的日期是「公告日」，收盤後公告，影響的是下一個交易日。）
用法：python3 crawl_alerts.py --out /mnt/project-files/ai-studio/finance/當沖資料 --start 2026-08-01 [--sleep 4]
"""
import argparse, datetime as dt, json, os, re, time, urllib.request

UA = {'User-Agent': 'Mozilla/5.0'}


def get(url):
    for k in range(2):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
        except Exception as e:
            print('  重試', url[:90], e); time.sleep(20)
    return None


def roc(s):
    """115/12/07、115.12.03、1151207 → 2026-12-07"""
    s = s.strip()
    m = re.match(r'(\d{2,3})[/.](\d{1,2})[/.](\d{1,2})', s) or re.match(r'(\d{3})(\d{2})(\d{2})$', s)
    if not m: return None
    y, mo, d = map(int, m.groups())
    return f'{y + 1911:04d}-{mo:02d}-{d:02d}'


def period(s):
    parts = re.split(r'[~～]', s or '')
    if len(parts) != 2: return None, None
    return roc(parts[0]), roc(parts[1])


def is_stock(code):
    return bool(re.fullmatch(r'\d{4}', code or ''))


def months(start, end, step=7):
    """證交所一次查太多筆會回 307，所以每段 7 天。"""
    d = start
    while d <= end:
        e = min(d + dt.timedelta(days=step - 1), end); yield d, e; d = e + dt.timedelta(days=1)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--start', default='2026-08-01')
    ap.add_argument('--end', default=None); ap.add_argument('--sleep', type=float, default=4)
    a = ap.parse_args()
    start = dt.date.fromisoformat(a.start); end = dt.date.fromisoformat(a.end) if a.end else dt.date.today()
    disp = {}; att = {}
    for s, e in months(start, end):
        y1, y2 = s.strftime('%Y%m%d'), e.strftime('%Y%m%d'); t1, t2 = s.strftime('%Y/%m/%d'), e.strftime('%Y/%m/%d')
        print('抓', s, '～', e)
        d = get(f'https://www.twse.com.tw/rwd/zh/announcement/punish?startDate={y1}&endDate={y2}&response=json'); time.sleep(a.sleep)
        for r in (d or {}).get('data', []):
            code = r[2].strip(); st_, en = period(r[6])
            if is_stock(code) and st_: disp[(code, st_)] = dict(sym=code, name=r[3].strip(), start=st_, end=en, mkt='TWSE', measure=r[7])
        d = get(f'https://www.twse.com.tw/rwd/zh/announcement/notice?startDate={y1}&endDate={y2}&response=json'); time.sleep(a.sleep)
        for r in (d or {}).get('data', []):
            code = r[1].strip(); day = roc(r[5])
            if is_stock(code) and day: att.setdefault(day, set()).add(code)
        d = get(f'https://www.tpex.org.tw/www/zh-tw/bulletin/disposal?startDate={t1}&endDate={t2}&response=json'); time.sleep(a.sleep)
        for tb in (d or {}).get('tables', []):
            for r in tb.get('data', []):
                code = (r[2] or '').strip(); st_, en = period(r[5])
                if is_stock(code) and st_:
                    disp[(code, st_)] = dict(sym=code, name=re.sub(r'\(.*', '', r[3]).strip(), start=st_, end=en, mkt='TPEx', measure=r[7])
        d = get(f'https://www.tpex.org.tw/www/zh-tw/bulletin/attention?startDate={t1}&endDate={t2}&response=json'); time.sleep(a.sleep)
        for tb in (d or {}).get('tables', []):
            for r in tb.get('data', []):
                code = (r[1] or '').strip(); day = roc(r[5] or '')
                if is_stock(code) and day: att.setdefault(day, set()).add(code)
    p = os.path.join(a.out, 'alerts.json')
    old = json.load(open(p)) if os.path.exists(p) else {'disposal': [], 'attention': {}}
    for r in old.get('disposal', []): disp.setdefault((r['sym'], r['start']), r)
    for k, v in old.get('attention', {}).items(): att.setdefault(k, set()).update(v)
    out = dict(updated=dt.datetime.now().isoformat(timespec='seconds'),
               disposal=sorted(disp.values(), key=lambda r: (r['start'], r['sym'])),
               attention={k: sorted(v) for k, v in sorted(att.items())})
    json.dump(out, open(p, 'w'), ensure_ascii=False, indent=0)
    print(f'處置 {len(out["disposal"])} 筆、注意 {sum(len(v) for v in out["attention"].values())} 筆（{len(out["attention"])} 天）→ {p}')


if __name__ == '__main__':
    main()
