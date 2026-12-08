#!/usr/bin/env python3
"""當沖每日排程的串接器（只限台股；研究與模擬，不下單）。

不重寫選股與回放：盤前用 dtlab.py --plan，盤後用 crawl_tw.py＋fetch_intraday.py 累積資料、dtlab.py 回放。
這支只負責：決定股票池、把每天的 1 分 K「合併累積」（fetch_intraday 每次會覆蓋檔案、Yahoo 1 分 K 只留約 30 天）、
跑 dtlab、把結果寫進演練紀錄。

  premarket  [--date D]   08:47：建股票池 → 5 分 K（60 天）→ dtlab --plan → 盤前計畫
  postmarket [--date D]   13:43：crawl_tw 官方資料 → 1 分 K 合併進資料庫 → 1 分 K 每日封存（git）→ dtlab 回放 → 每日演練紀錄

資料庫（不進 git，跨 thread 共用）：--store，預設 /mnt/project-files/ai-studio/finance/當沖資料
  raw/       crawl_tw.py 的官方原始資料
  5m/ 1m/    fetch_intraday 格式（每檔一個 JSON）；1m 每天合併累積
  universe.json
公開紀錄（進 git）：memory/finance-office/當沖演練/盤前計畫/、每日dtlab/；1 分 K 封存 finance-data/當沖分時/
"""
import argparse, datetime as dt, glob, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
TZ = dt.timezone(dt.timedelta(hours=8))
# 手續費折數：Quan 12/07 實單截圖為不打折（1.0）；券商若有退佣，設環境變數 DT_DISC（例 0.3）
DISC = os.environ.get('DT_DISC', '1.0')
PY = [sys.executable, '-I']
LOG = os.path.join(ROOT, 'memory', 'finance-office', '當沖演練')

def sh(args, **kw):
    print('$', ' '.join(map(str, args)), file=sys.stderr)
    return subprocess.run(list(map(str, args)), check=False, text=True, capture_output=True, **kw)

def raw_days(store):
    return sorted(os.path.basename(p) for p in glob.glob(os.path.join(store, 'raw', '20*')) if glob.glob(os.path.join(p, '*quotes*')))

def build_universe(store, before, min_value=5e8):
    """用 crawl_tw 抓到的最近一個交易日（before 之前）全市場行情，選普通股、成交值 ≥ 5 億。"""
    days = [d for d in raw_days(store) if d < before]
    if not days:
        return None, '沒有 raw 行情，先跑 crawl_tw.py'
    d = days[-1]; out = {}
    def num(x):
        try: return float(str(x).replace(',', ''))
        except Exception: return None
    for f in glob.glob(os.path.join(store, 'raw', d, '*quotes*')):
        j = json.load(open(f, encoding='utf-8'))
        for t in j.get('tables', []):
            fl = t.get('fields') or []
            if '證券代號' in fl and '收盤價' in fl:
                ix = {k: i for i, k in enumerate(fl)}
                for r in t['data']:
                    out[r[ix['證券代號']].strip()] = dict(name=r[ix['證券名稱']].strip(), mkt='TWSE', value=num(r[ix['成交金額']]), close=num(r[ix['收盤價']]))
            elif '代號' in fl and '收盤' in fl:
                ix = {k: i for i, k in enumerate(fl)}
                for r in t['data']:
                    out[r[ix['代號']].strip()] = dict(name=r[ix['名稱']].strip(), mkt='TPEx', value=num(r[ix['成交金額(元)']]), close=num(r[ix['收盤']]))
    uni = [dict(sym=s, **v) for s, v in out.items() if len(s) == 4 and s.isdigit() and s[0] != '0' and v['value'] and v['close'] and v['value'] >= min_value]
    uni.sort(key=lambda u: -u['value'])
    json.dump(uni, open(os.path.join(store, 'universe.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    return uni, f'{d} 行情，成交值 ≥ {min_value/1e8:.0f} 億的普通股 {len(uni)} 檔'

def merge_1m(tmp, dst):
    """把這次抓的 1 分 K 併進累積資料庫（以時間去重，舊的不刪）。"""
    os.makedirs(dst, exist_ok=True); n_new = 0
    for f in glob.glob(os.path.join(tmp, '*_1m.json')):
        new = json.load(open(f, encoding='utf-8'))
        p = os.path.join(dst, os.path.basename(f))
        if os.path.exists(p):
            old = json.load(open(p, encoding='utf-8'))
            bars = {b['t']: b for b in old.get('bars', [])}
            before = len(bars)
            bars.update({b['t']: b for b in new.get('bars', [])})
            new['bars'] = [bars[k] for k in sorted(bars)]
            new['daily'] = {**old.get('daily', {}), **new.get('daily', {})}
            n_new += len(bars) - before
        else:
            n_new += len(new.get('bars', []))
        json.dump(new, open(p, 'w', encoding='utf-8'), ensure_ascii=False)
    return n_new

def premarket(day, store):
    os.makedirs(store, exist_ok=True)
    r = sh(PY + [os.path.join(HERE, 'crawl_tw.py'), '--out', store, '--start', (dt.date.fromisoformat(day) - dt.timedelta(days=10)).isoformat(), '--end', day, '--sleep', '6'])
    # 處置／注意股（Quan 12/08：樣本都要先過當沖篩選）：dtlab.screen 會讀 <store>/alerts.json 排除
    sh(PY + [os.path.join(HERE, 'crawl_alerts.py'), '--out', store, '--start', (dt.date.fromisoformat(day) - dt.timedelta(days=21)).isoformat(), '--end', day, '--sleep', '6'], env=dict(os.environ, DT_ALERTS=os.path.join(store, 'alerts.json')))
    uni, msg = build_universe(store, day)
    if not uni:
        return msg
    syms = ['^TWII'] + [u['sym'] for u in uni]
    sh(PY + [os.path.join(HERE, 'fetch_intraday.py'), '--out', os.path.join(store, '5m'), '--interval', '5m', '--range', '60d'] + syms)
    p = sh(PY + [os.path.join(HERE, 'dtlab.py'), '--data', os.path.join(store, '5m'), '--plan', day, '--names', os.path.join(store, 'universe.json'), '--disc', DISC])
    if p.returncode or not p.stdout.strip():
        return 'dtlab --plan 失敗：' + p.stderr[-500:]
    plan = p.stdout + f"\n\n---\n股票池：{msg}。資料庫：{store}。產生時間 {dt.datetime.now(TZ):%Y-%m-%d %H:%M}（台灣）。\n"
    for path in (os.path.join(store, f'{day}-當沖計畫.md'), os.path.join(LOG, '盤前計畫', f'{day}-當沖計畫.md')):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, 'w', encoding='utf-8').write(plan)
    head = [l for l in p.stdout.splitlines() if '符合當沖條件' in l]
    return (head[0] if head else '盤前計畫完成') + f'；{msg}'

def postmarket(day, store):
    r = sh(PY + [os.path.join(HERE, 'crawl_tw.py'), '--out', store, '--start', day, '--end', day, '--sleep', '6'])
    # 處置／注意股（Quan 12/08：樣本都要先過當沖篩選）：dtlab.screen 會讀 <store>/alerts.json 排除
    sh(PY + [os.path.join(HERE, 'crawl_alerts.py'), '--out', store, '--start', (dt.date.fromisoformat(day) - dt.timedelta(days=21)).isoformat(), '--end', day, '--sleep', '6'], env=dict(os.environ, DT_ALERTS=os.path.join(store, 'alerts.json')))
    # 歷史補齊：從 2026-08-01 起，已有的日期 crawl_tw 會跳過；證交所舊日期放慢到 8 秒一筆，每次最多跑 8 分鐘，下次接著補
    try:
        if os.environ.get('DT_NO_BACKFILL'): raise subprocess.TimeoutExpired('skip', 0)
        sh(PY + [os.path.join(HERE, 'crawl_tw.py'), '--out', store, '--start', '2026-08-01', '--end', day, '--sleep', '8'], timeout=480)
    except subprocess.TimeoutExpired:
        print('歷史補齊這次跑到 8 分鐘先停，下次接著補', file=sys.stderr)
    if not os.path.isdir(os.path.join(store, 'raw', day)) or not glob.glob(os.path.join(store, 'raw', day, '*quotes*')):
        closed = os.path.join(store, 'raw', 'closed.txt')
        if os.path.exists(closed) and day in open(closed).read():
            return '今天休市'
    uni = json.load(open(os.path.join(store, 'universe.json'), encoding='utf-8')) if os.path.exists(os.path.join(store, 'universe.json')) else build_universe(store, day)[0] or []
    syms = ['^TWII'] + [u['sym'] for u in uni]
    tmp = os.path.join('/tmp', f'dt1m-{day}')
    rng = os.environ.get('DT_1M_RANGE', '7d')  # 第一次建資料庫可設 30d
    sh(PY + [os.path.join(HERE, 'fetch_intraday.py'), '--out', tmp, '--interval', '1m', '--range', rng] + syms)
    n_new = merge_1m(tmp, os.path.join(store, '1m'))
    # 1 分 K 每日封存進 git（壓縮），資料庫掉了也能從 GitHub 補回
    sh(PY + [os.path.join(HERE, 'crawl.py'), '--date', day, '--top', str(max(200, len(uni)))])
    days_1m = set()
    for f in glob.glob(os.path.join(store, '1m', '*_1m.json')):
        for b in json.load(open(f, encoding='utf-8')).get('bars', []):
            days_1m.add(b['t'][:10])
    out_json = os.path.join(LOG, '每日dtlab', f'{day}-dtlab-1m.json')
    os.makedirs(os.path.dirname(out_json), exist_ok=True)
    p = sh(PY + [os.path.join(HERE, 'dtlab.py'), '--data', os.path.join(store, '1m'), '--seeds', '50', '--out', out_json, '--disc', DISC])
    txt = [f'# {day} 當沖每日回放（dtlab，1 分 K 累積資料）', '',
           f'- 股票池 {len(uni)} 檔；這次新併入 1 分 K {n_new} 根；資料庫裡 1 分 K 涵蓋 {len(days_1m)} 個交易日。',
           '- 只做研究與模擬，不是下單指示。', '', '```', (p.stdout or p.stderr)[-6000:], '```', '']
    # 數學閘（共通原則第 23 條）：每個手法的期望值、凱利、允許的演練單位
    eg = sh(PY + [os.path.join(HERE, '..', 'three-pillars', 'edge_check.py'), out_json, '--md'])
    if eg.returncode == 0 and eg.stdout: txt += [eg.stdout, '']
    md = os.path.join(LOG, '每日dtlab', f'{day}-dtlab-1m.md')
    open(md, 'w', encoding='utf-8').write('\n'.join(txt))
    return f'1 分 K 新增 {n_new} 根、涵蓋 {len(days_1m)} 天；回放結果 {md}'

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['premarket', 'postmarket'])
    ap.add_argument('--date', default=dt.datetime.now(TZ).strftime('%Y-%m-%d'))
    ap.add_argument('--store', default='/mnt/project-files/ai-studio/finance/當沖資料')
    a = ap.parse_args()
    print((premarket if a.cmd == 'premarket' else postmarket)(a.date, a.store))

if __name__ == '__main__':
    main()
