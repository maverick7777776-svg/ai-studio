#!/usr/bin/env python3
"""當沖訓練資料：每個交易日自己爬「當天」台股（上市櫃）分時資料，增量保存。

只限台股。量序（日線、法人、基本面）當底層；這裡補當沖需要的當日資料：
  bars.csv.gz    每檔 1 分 K（時間、開高低收、量）＋估算內外盤（見下）
  sector.csv     每分鐘族群平均漲跌與相對加權強弱（族群＝證交所／櫃買產業別）
  meta.json      當日股票池、產業別、前一日收盤、資料來源與限制

限制（寫進 meta.json）：
  - 1 分 K 來自 Yahoo；09:00 第一根不含開盤集合競價量；13:25～13:30 收盤集合競價不在內。
  - 內外盤是「估算」：收盤 ≥ 前一根收盤記外盤、否則記內盤（tick rule），不是交易所逐筆。
  - 五檔與逐筆歷史雲端拿不到（要付費或盤中從 Quan 電腦抓 mis.twse），先標缺。
用法：python3 -I tools/finance/daytrade/crawl.py --date 2026-12-07 [--top 200] [--out finance-data/當沖分時]
"""
import argparse, csv, datetime as dt, gzip, io, json, os, statistics, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import drill  # 共用抓資料與快取

ROOT = drill.ROOT
OUT = os.path.join(ROOT, 'finance-data', '當沖分時')

def industries():
    m = {}
    try:
        for r in json.loads(drill.get('https://openapi.twse.com.tw/v1/opendata/t187ap03_L', 'ind-twse.json', ttl=7 * 86400)):
            m[r['公司代號'].strip()] = 'L' + r['產業別'].strip()
        for r in json.loads(drill.get('https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O', 'ind-tpex.json', ttl=7 * 86400)):
            m[r['SecuritiesCompanyCode'].strip()] = 'O' + r['SecuritiesIndustryCode'].strip()
    except Exception as e:
        print('產業別抓取失敗：', e, file=sys.stderr)
    return m

# 證交所產業別代碼（上市、上櫃共用編碼）
IND_NAME = {'01': '水泥', '02': '食品', '03': '塑膠', '04': '紡織', '05': '電機機械', '06': '電器電纜', '08': '玻璃陶瓷', '09': '造紙', '10': '鋼鐵',
            '11': '橡膠', '12': '汽車', '14': '建材營造', '15': '航運', '16': '觀光餐旅', '17': '金融保險', '18': '貿易百貨', '20': '其他', '21': '化學',
            '22': '生技醫療', '23': '油電燃氣', '24': '半導體', '25': '電腦週邊', '26': '光電', '27': '通信網路', '28': '電子零組件', '29': '電子通路',
            '30': '資訊服務', '31': '其他電子', '32': '文化創意', '33': '農業科技', '35': '綠能環保', '36': '數位雲端', '37': '運動休閒', '38': '居家生活'}

def crawl(d, top, out_root):
    pday = drill.prev_trading_day(d)
    quotes = {}; quotes.update(drill.tpex_day(pday)); quotes.update(drill.twse_day(pday))
    ind = industries()
    pool = [q for q in quotes.values() if len(q['code']) == 4 and q['code'].isdigit() and q['code'][0] != '0' and q['close'] >= 10]
    pool.sort(key=lambda q: -q['value'])
    pool = pool[:top]
    idx = [r for r in drill.yahoo('^TWII', '1m', dt.datetime(d.year, d.month, d.day, 8, 59, tzinfo=drill.TZ), dt.datetime(d.year, d.month, d.day, 13, 31, tzinfo=drill.TZ)) if r['t'].date() == d]
    if not idx:
        return None, '今天沒有分時資料（休市或還沒收盤）'
    idx_prev = [r for r in drill.yahoo('^TWII', '1d', rng='3mo', ttl=3600) if r['t'].date() < d][-1]['c']
    rows, meta_stocks, missing = [], {}, []
    by_min = {}  # minute -> [(industry, chg%)]
    for q in pool:
        prev = q['close']
        try:
            bars = drill.yahoo(q['code'] + ('.TW' if q['market'] == '上市' else '.TWO'), '1m',
                               dt.datetime(d.year, d.month, d.day, 8, 59, tzinfo=drill.TZ), dt.datetime(d.year, d.month, d.day, 13, 31, tzinfo=drill.TZ))
        except Exception:
            bars = []
        bars = [b for b in bars if b['t'].date() == d]
        if len(bars) < 30:
            missing.append(q['code']); continue
        code_ind = ind.get(q['code'], '?')
        last_c = prev; ext = inn = 0
        for b in bars:
            side = 'B' if b['c'] >= last_c else 'S'
            if side == 'B': ext += b['v']
            else: inn += b['v']
            rows.append([q['code'], f"{b['t']:%H:%M}", b['o'], b['h'], b['l'], b['c'], int(b['v']), side])
            by_min.setdefault(f"{b['t']:%H:%M}", []).append((code_ind, (b['c'] / prev - 1) * 100))
            last_c = b['c']
        meta_stocks[q['code']] = dict(name=q['name'], market=q['market'], industry=code_ind, industryName=IND_NAME.get(code_ind[1:], '?'),
                                     prevClose=prev, prevValue=q['value'], bars=len(bars), estOuterPct=round(ext / (ext + inn) * 100, 1) if ext + inn else None)
    idx_chg = {f"{r['t']:%H:%M}": (r['c'] / idx_prev - 1) * 100 for r in idx}
    sec_rows = []
    for m in sorted(by_min):
        groups = {}
        for g, c in by_min[m]: groups.setdefault(g, []).append(c)
        for g, cs in sorted(groups.items()):
            med = statistics.median(cs)
            sec_rows.append([m, g, IND_NAME.get(g[1:], '?'), len(cs), round(med, 3), round(med - idx_chg.get(m, 0), 3), round(sum(1 for c in cs if c > 0) / len(cs), 2)])
    day_dir = os.path.join(out_root, f"{d:%Y}", f"{d:%m}", f"{d:%Y-%m-%d}")
    os.makedirs(day_dir, exist_ok=True)
    buf = io.StringIO(); w = csv.writer(buf)
    w.writerow(['code', 'time', 'open', 'high', 'low', 'close', 'volume_shares', 'tick_side_est'])
    w.writerows(rows)
    with gzip.open(os.path.join(day_dir, 'bars.csv.gz'), 'wt', encoding='utf-8', compresslevel=9) as f:
        f.write(buf.getvalue())
    with open(os.path.join(day_dir, 'sector.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f); w.writerow(['time', 'industry', 'industry_name', 'n', 'median_chg_pct', 'rs_vs_taiex_pct', 'up_ratio']); w.writerows(sec_rows)
    with open(os.path.join(day_dir, 'index.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f); w.writerow(['time', 'taiex', 'chg_pct'])
        w.writerows([[f"{r['t']:%H:%M}", r['c'], round(idx_chg[f"{r['t']:%H:%M}"], 3)] for r in idx])
    meta = dict(date=str(d), prevDay=str(pday), market='台股上市櫃', universe=f'前一交易日成交值前 {top} 名普通股', stocks=meta_stocks, missing=missing,
                indexPrevClose=idx_prev, rows=len(rows),
                sources={'分時': 'Yahoo Finance 1 分 K', '股票池與前收': '證交所 MI_INDEX、櫃買 dailyQuotes', '產業別': '證交所 t187ap03_L、櫃買 mopsfin_t187ap03_O'},
                limits=['09:00 第一根不含開盤集合競價量；13:25–13:30 收盤集合競價不在內', '內外盤為 tick rule 估算，非交易所逐筆', '五檔與逐筆歷史沒有（雲端抓不到 mis.twse，要盤中從 Quan 電腦抓）'],
                crawledAt=dt.datetime.now(drill.TZ).isoformat(timespec='minutes'))
    with open(os.path.join(day_dir, 'meta.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    return day_dir, f"{len(meta_stocks)} 檔、{len(rows)} 根 1 分 K，缺 {len(missing)} 檔"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--date'); ap.add_argument('--top', type=int, default=200); ap.add_argument('--out', default=OUT)
    ap.add_argument('--backfill', type=int, default=0, help='往回補 N 個交易日（Yahoo 1 分 K 約只保留 30 天）')
    a = ap.parse_args()
    end = dt.date.fromisoformat(a.date) if a.date else dt.datetime.now(drill.TZ).date()
    days = drill.trading_days(a.backfill, end) if a.backfill else [end]
    for d in days:
        if os.path.exists(os.path.join(a.out, f"{d:%Y}", f"{d:%m}", f"{d:%Y-%m-%d}", 'meta.json')):
            print(d, '已存在，略過'); continue
        p, msg = crawl(d, a.top, a.out)
        print(d, msg, p or '')

if __name__ == '__main__':
    main()
