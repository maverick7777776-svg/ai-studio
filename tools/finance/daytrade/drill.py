#!/usr/bin/env python3
"""當沖演練場（量化交易底下的「當沖」分支）。

只做研究與模擬：不下單、不保證獲利。

流程（每個交易日一輪）：
  1. select  盤前選股：只用「前一交易日」收盤資料（證交所＋櫃買全市場）＋恐慌閘＋處置/注意名單。
  2. replay  回放 09:00～13:30 的 1 分 K（Yahoo），各機器人只看到「當下以前」的 K 棒，
             進出場、記帳、費稅、R 倍數全部算出；每筆寫清楚 選股理由／買入原因／賣出條件。
  3. review  累積所有輪次，算勝率、期望值、獲利因子，與隨機對照組比，列失效條件與改良提議。

規則與參數在 rules.json（有版次），每輪改了什麼都記在 演練紀錄。
用法：
  python3 -I tools/finance/daytrade/drill.py run --date 2026-12-07 [--capital 1000000] [--out DIR]
  python3 -I tools/finance/daytrade/drill.py history --days 20      # 用近 N 個交易日做歷史演練
  python3 -I tools/finance/daytrade/drill.py review
"""
import argparse, datetime as dt, json, math, os, random, statistics, sys, time, urllib.request, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT_DEFAULT = os.path.join(ROOT, 'memory', 'finance-office', '當沖演練')
CACHE = os.environ.get('DAYTRADE_CACHE', '/tmp/daytrade-cache')
TZ = dt.timezone(dt.timedelta(hours=8))
UA = {'User-Agent': 'Mozilla/5.0 (research script)'}

# ---------------------------------------------------------------- 基本工具

def load_rules():
    with open(os.path.join(HERE, 'rules.json'), encoding='utf-8') as f:
        return json.load(f)

def get(url, cache_key=None, ttl=None, binary=False):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, cache_key) if cache_key else None
    if path and os.path.exists(path) and (ttl is None or time.time() - os.path.getmtime(path) < ttl):
        with open(path, encoding='utf-8') as f:
            return f.read()
    last = None
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=30) as r:
                txt = r.read().decode('utf-8', 'replace')
            if path:
                with open(path, 'w', encoding='utf-8') as f:
                    f.write(txt)
            return txt
        except Exception as e:  # 網路重試
            last = e
            time.sleep(1.5 * (i + 1))
    raise RuntimeError(f'抓不到 {url}: {last}')

def num(x):
    try:
        s = str(x).replace(',', '').strip()
        if s in ('', '--', '---', 'X', '除權息'):
            return None
        return float(s)
    except Exception:
        return None

def tick(p):
    """台股升降單位（股票）。"""
    if p < 10: return 0.01
    if p < 50: return 0.05
    if p < 100: return 0.1
    if p < 500: return 0.5
    if p < 1000: return 1.0
    return 5.0

def rnd(p, mode='near'):
    t = tick(p)
    k = p / t
    k = math.floor(k + 1e-9) if mode == 'down' else math.ceil(k - 1e-9) if mode == 'up' else round(k)
    return round(k * t, 2)

def limits(prev_close):
    return rnd(prev_close * 1.1, 'down'), rnd(prev_close * 0.9, 'up')

# ---------------------------------------------------------------- 資料

def twse_day(d):
    """證交所某日全部股票收盤（不含權證）。"""
    ds = d.strftime('%Y%m%d')
    txt = get(f'https://www.twse.com.tw/rwd/zh/afterTrading/MI_INDEX?date={ds}&type=ALLBUT0999&response=json', f'twse-{ds}.json')
    j = json.loads(txt)
    out = {}
    for t in j.get('tables', []):
        f = t.get('fields') or []
        if '證券代號' in f and '收盤價' in f:
            ix = {k: i for i, k in enumerate(f)}
            for r in t['data']:
                code = r[ix['證券代號']].strip()
                c = num(r[ix['收盤價']])
                if c is None: continue
                sign = '-' if '-' in r[ix['漲跌(+/-)']] else ''
                chg = num(r[ix['漲跌價差']]) or 0
                out[code] = dict(code=code, name=r[ix['證券名稱']].strip(), market='上市', close=c,
                                 open=num(r[ix['開盤價']]), high=num(r[ix['最高價']]), low=num(r[ix['最低價']]),
                                 value=num(r[ix['成交金額']]) or 0, shares=num(r[ix['成交股數']]) or 0,
                                 change=-chg if sign else chg)
    return out

def tpex_day(d):
    ds = d.strftime('%Y/%m/%d')
    txt = get(f'https://www.tpex.org.tw/www/zh-tw/afterTrading/dailyQuotes?date={urllib.parse.quote(ds)}&response=json', f'tpex-{d:%Y%m%d}.json')
    j = json.loads(txt)
    out = {}
    for t in j.get('tables', []):
        f = t.get('fields') or []
        if '代號' not in f: continue
        ix = {k: i for i, k in enumerate(f)}
        for r in t['data']:
            code = r[ix['代號']].strip()
            c = num(r[ix['收盤']])
            if c is None: continue
            out[code] = dict(code=code, name=r[ix['名稱']].strip(), market='上櫃', close=c,
                             open=num(r[ix['開盤']]), high=num(r[ix['最高']]), low=num(r[ix['最低']]),
                             value=num(r[ix['成交金額(元)']]) or 0, shares=num(r[ix['成交股數']]) or 0,
                             change=num(r[ix['漲跌']]) or 0)
    return out

def yahoo(sym, interval, start=None, end=None, rng=None, ttl=None):
    q = {'interval': interval}
    if rng: q['range'] = rng
    else: q.update(period1=int(start.timestamp()), period2=int(end.timestamp()))
    url = f'https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}?' + urllib.parse.urlencode(q)
    key = f'y-{sym}-{interval}-' + (rng or f'{q["period1"]}-{q["period2"]}')
    j = json.loads(get(url, key.replace('^', '_'), ttl=ttl))
    res = (j.get('chart') or {}).get('result')
    if not res: return []
    r = res[0]
    ts = r.get('timestamp') or []
    qd = r['indicators']['quote'][0]
    rows = []
    for i, t in enumerate(ts):
        o, h, l, c, v = (qd[k][i] for k in ('open', 'high', 'low', 'close', 'volume'))
        if None in (o, h, l, c): continue
        rows.append(dict(t=dt.datetime.fromtimestamp(t, TZ), o=o, h=h, l=l, c=c, v=v or 0))
    return rows

def minute_bars(code, market, d):
    sym = code + ('.TW' if market == '上市' else '.TWO')
    s = dt.datetime(d.year, d.month, d.day, 8, 59, tzinfo=TZ)
    e = dt.datetime(d.year, d.month, d.day, 13, 31, tzinfo=TZ)
    today = dt.datetime.now(TZ).date() == d
    rows = yahoo(sym, '1m', s, e, ttl=60 if today else None)
    return [r for r in rows if r['t'].date() == d and (r['t'].hour, r['t'].minute) <= (13, 24)]

def trading_days(n_back, until):
    rows = yahoo('2330.TW', '1d', rng='3mo', ttl=3600)
    days = sorted({r['t'].date() for r in rows if r['t'].date() <= until})
    return days[-n_back:]

def prev_trading_day(d):
    rows = yahoo('2330.TW', '1d', rng='3mo', ttl=3600)
    days = sorted({r['t'].date() for r in rows if r['t'].date() < d})
    return days[-1]

def daily_hist(code, market, d, n=30):
    sym = code + ('.TW' if market == '上市' else '.TWO')
    rows = yahoo(sym, '1d', rng='6mo', ttl=6 * 3600)
    return [r for r in rows if r['t'].date() < d][-n:]

def atr(rows, n=14):
    if len(rows) < n + 1: return None
    trs = []
    for a, b in zip(rows[:-1], rows[1:]):
        trs.append(max(b['h'] - b['l'], abs(b['h'] - a['c']), abs(b['l'] - a['c'])))
    return sum(trs[-n:]) / n

def disposal_names():
    """目前處置與注意累計名單（只對「最新一天」有效；歷史日標待核）。"""
    out = {}
    try:
        for r in json.loads(get('https://openapi.twse.com.tw/v1/announcement/punish', 'punish.json', ttl=3600)):
            if r.get('Code'): out[r['Code']] = '處置：' + r.get('DispositionPeriod', '')
        for r in json.loads(get('https://openapi.twse.com.tw/v1/announcement/notetrans', 'notetrans.json', ttl=3600)):
            if r.get('Code'): out.setdefault(r['Code'], '注意累計可能達處置')
    except Exception as e:
        out['_error'] = str(e)
    return out

def panic_gate(d, rules):
    """夜盤恐慌閘（共通原則 #12），只用 d 之前已知的數字。"""
    g = rules['panicGate']
    info, hits = {}, []
    def series(sym):
        return [r for r in yahoo(sym, '1d', rng='3mo', ttl=3600) if r['t'].date() < d]
    try:
        vix = series('^VIX'); sox = series('^SOX'); tw = series('^TWII')
        info['VIX'] = round(vix[-1]['c'], 2)
        info['VIX5日變化%'] = round((vix[-1]['c'] / vix[-6]['c'] - 1) * 100, 1)
        info['費半5日%'] = round((sox[-1]['c'] / sox[-6]['c'] - 1) * 100, 1)
        info['加權5日%'] = round((tw[-1]['c'] / tw[-6]['c'] - 1) * 100, 1)
        if info['VIX'] >= g['vix']: hits.append(f"VIX {info['VIX']} ≥ {g['vix']}")
        if info['VIX5日變化%'] >= g['vixJumpPct']: hits.append(f"VIX 5 日急升 {info['VIX5日變化%']}%")
        if info['費半5日%'] <= g['sox5dPct']: hits.append(f"費半 5 日 {info['費半5日%']}%")
        if info['加權5日%'] <= g['twii5dPct']: hits.append(f"加權 5 日 {info['加權5日%']}%")
    except Exception as e:
        info['錯誤'] = str(e)
    return dict(on=bool(hits), hits=hits, info=info)

# ---------------------------------------------------------------- 量序橋接

import subprocess
def qd(payload):
    """呼叫 qd_bridge.mjs，用量序自己的函式算（技術訊號、結構、費後 R）。"""
    try:
        r = subprocess.run(['node', os.path.join(HERE, 'qd_bridge.mjs')], input=json.dumps(payload), capture_output=True, text=True, timeout=60)
        return json.loads(r.stdout or '{}')
    except Exception as e:
        return {'error': str(e)}

def target_for(entry, stop, want_r, c):
    """找最小目標價，使『量序 reduceBatch 同口徑』費後賺賠比 ≥ want_r（先買後賣）。"""
    fee = lambda n: max(c['minFee'], n * c['feeRate'] * c['feeDiscount'])
    q = 1000
    cost = entry * q + fee(entry * q)
    loss = cost - stop * q + fee(stop * q) + stop * q * c['dayTradeTax']
    t = entry
    for _ in range(4000):
        t = round(t + tick(t), 2)
        prof = t * q - fee(t * q) - t * q * c['dayTradeTax'] - cost
        if loss > 0 and prof / loss >= want_r:
            return t
    return None

# ---------------------------------------------------------------- 1. 盤前選股

def select(d, rules, log=print):
    s = rules['selection']
    pday = prev_trading_day(d)
    quotes = {}
    quotes.update(tpex_day(pday))
    quotes.update(twse_day(pday))
    is_latest = (d == dt.datetime.now(TZ).date()) or (d - pday).days <= 4 and d >= dt.datetime.now(TZ).date() - dt.timedelta(days=1)
    blocked = disposal_names() if is_latest else {}
    pool = []
    for q in quotes.values():
        code = q['code']
        if not (len(code) == 4 and code.isdigit() and code[0] != '0'):  # 只要普通股
            continue
        if q['value'] < s['minPrevValue'] or not (s['minPrice'] <= q['close'] <= s['maxPrice']):
            continue
        if not q['high'] or not q['low']:
            continue
        prev = q['close'] - q['change']
        if prev <= 0: continue
        q['chgPct'] = (q['close'] / prev - 1) * 100
        rng = q['high'] - q['low']
        q['closeInRange'] = (q['close'] - q['low']) / rng if rng > 0 else 0.5
        up_lim, _ = limits(prev)
        q['limitUp'] = q['close'] >= up_lim
        pool.append(q)
    # 依前一日「成交值 × 強度」先排出短名單，再抓日線算 20 日均值、ATR、均線
    pool.sort(key=lambda q: q['value'], reverse=True)
    pool = pool[:s['liquidityTopN']]
    out = []
    for q in pool:
        h = daily_hist(q['code'], q['market'], d)
        if len(h) < 21: continue
        a = atr(h)
        avg20 = statistics.mean(r['c'] * r['v'] for r in h[-20:])
        ma5 = statistics.mean(r['c'] for r in h[-5:]); ma20 = statistics.mean(r['c'] for r in h[-20:])
        c = h[-1]['c']
        q['_daily'] = [dict(date=f"{r['t']:%Y-%m-%d}", open=r['o'], high=r['h'], low=r['l'], close=r['c'], volume=r['v']) for r in h]
        q.update(atr=a, atrPct=a / c * 100, avgValue20=avg20, ma5=ma5, ma20=ma20,
                 bias20=(c / ma20 - 1) * 100, prevHigh=h[-1]['h'], prevLow=h[-1]['l'], prevClose=c)
        reasons, vetoes = [], []
        if avg20 < s['minAvgValue20']: vetoes.append(f"20 日均成交值 {avg20/1e8:.1f} 億 < {s['minAvgValue20']/1e8:.0f} 億")
        if q['atrPct'] < s['minAtrPct']: vetoes.append(f"ATR {q['atrPct']:.1f}% 太小，扣費稅後不划算")
        if q['atrPct'] > s['maxAtrPct']: vetoes.append(f"ATR {q['atrPct']:.1f}% 太大，停損放不下")
        if q['limitUp']: vetoes.append('前一日收漲停（追不到、隔日開高殺低風險）')
        if abs(q['bias20']) > s['maxBias20']: vetoes.append(f"20 日乖離 {q['bias20']:.1f}% 過大")
        if q['code'] in blocked: vetoes.append(blocked[q['code']])
        trend = 'up' if c > ma5 > ma20 else 'down' if c < ma5 < ma20 else 'mixed'
        q['trend'] = trend
        # 強度分數：前一日漲幅、收在高點、趨勢、量能放大
        vol_ratio = q['value'] / avg20 if avg20 else 0
        q['volRatio'] = vol_ratio
        score = q['chgPct'] * 0.6 + (q['closeInRange'] - 0.5) * 4 + (2 if trend == 'up' else -2 if trend == 'down' else 0) + min(vol_ratio, 3)
        q['score'] = score
        if q['chgPct'] > 0 and q['closeInRange'] >= s['minCloseInRange'] and trend != 'down':
            q['side'] = 'long'
        elif q['chgPct'] < 0 and q['closeInRange'] <= 1 - s['minCloseInRange'] and trend != 'up':
            q['side'] = 'short'
        else:
            vetoes.append('前一日方向不明（漲但收在低檔、或跌但收在高檔、或和均線趨勢相反）')
            q['side'] = 'none'
        reasons.append(f"前一日成交值 {q['value']/1e8:.1f} 億（20 日均 {avg20/1e8:.1f} 億，量比 {vol_ratio:.2f}）")
        reasons.append(f"前一日漲跌 {q['chgPct']:+.2f}%，收在當日區間 {q['closeInRange']*100:.0f}% 位置")
        reasons.append(f"均線 {('多頭排列' if trend=='up' else '空頭排列' if trend=='down' else '糾結')}（收 {c:g}／5 日 {ma5:.1f}／20 日 {ma20:.1f}）")
        reasons.append(f"日 ATR {a:.2f}（{q['atrPct']:.1f}%），一天的正常波動夠扣掉約 0.44% 來回費稅")
        q['reasons'], q['vetoes'] = reasons, vetoes
        out.append(q)
    ok = [q for q in out if not q['vetoes']]
    longs = sorted([q for q in ok if q['side'] == 'long'], key=lambda q: -q['score'])[:s['pickLong']]
    shorts = sorted([q for q in ok if q['side'] == 'short'], key=lambda q: q['score'])[:s['pickShort']]
    picks = longs + shorts
    # 過量序：技術訊號（scanResearch）、結構（scanStructures），以及量序「當沖」池的關卡清單
    br = qd({'picks': [dict(code=q['code'], daily=q['_daily']) for q in picks]})
    qdinfo = dict(quantdesk=br.get('quantdesk'), formalLayers=br.get('formalLayers'), poolChecks=br.get('poolChecks'), error=br.get('error'))
    for q in picks:
        pr = (br.get('picks') or {}).get(q['code'], {})
        sig = '、'.join(f"{x['name']}（{'多' if x['side']=='bull' else '空' if x['side']=='bear' else '中性'}，{x['ago']} 天前）" for x in pr.get('signals', [])[:6]) or '近 3 天沒有新訊號'
        st = '、'.join(f"{x['label']}（{x['state']}）" for x in pr.get('structures', [])[:4]) or '近 5 天沒有新結構'
        q['qdSignals'], q['qdStructures'] = pr.get('signals', []), pr.get('structures', [])
        q['reasons'].append(f"量序技術訊號：{sig}")
        q['reasons'].append(f"量序結構掃描：{st}")
        q['gates'] = gate_table(q, blocked, is_latest)
    for q in out: q.pop('_daily', None)
    return dict(qd=qdinfo, date=str(d), prevDay=str(pday), pick=picks, rejected=[q for q in out if q['vetoes']][:30],
                blockedCheck='最新名單' if is_latest else '歷史日：處置/注意名單無法回溯，待核')

# ---------------------------------------------------------------- 2. 回放與機器人

def gate_table(q, blocked, is_latest):
    """把量序『當沖』池的關卡逐項標：自動通過／未通過／待核（演練沒有資料的就老實標待核）。"""
    G = []
    add = lambda name, st, why: G.append(dict(name=name, status=st, why=why))
    add('成交值', '通過', f"20 日均 {q['avgValue20']/1e8:.1f} 億 ≥ 10 億")
    add('注意／處置與交易資格', '通過' if is_latest else '待核', '最新處置與注意累計名單沒有它；當沖資格清單（TWTB4U）雲端抓不到，待核' if is_latest else '歷史日名單無法回溯')
    add('均線趨勢', '通過' if q['trend'] == 'up' else '待核', f"收 {q['prevClose']:g}／5 日 {q['ma5']:.1f}／20 日 {q['ma20']:.1f}")
    add('波動', '通過', f"ATR {q['atrPct']:.1f}%（2%～8%）")
    add('動能', '通過', f"前一日 {q['chgPct']:+.2f}%、收在區間 {q['closeInRange']*100:.0f}%")
    for k in ('市值', '本業獲利', '估值', '01 基本面', '02 估值', '06 籌碼', '10 事件', '11 產業', '13 總經', '14 消息', '15 治理'):
        add(k, '待核', '當沖演練不自動抓；正式當沖前要補（量序 pack 可取法人、融資券、營收、財報、估值）')
    add('03 技術', '通過', '量序 scanResearch 已掃日線')
    add('05 交易理論／型態', '通過', '量序 scanStructures 已掃日線；盤中用開盤區間／VWAP 定義觸發與失效線')
    add('07 關卡', '通過', '進場前寫好停損、目標、保本、13:20 平倉')
    add('08 交易規則', '通過', '整股、價階、手續費 0.1425%＋當沖稅 0.15%')
    add('09 制度', '通過' if is_latest else '待核', '處置／注意名單已查' if is_latest else '歷史日待核')
    add('12 大盤', '通過', '恐慌閘＋盤中相對加權強弱')
    add('16 風險與倉位', '通過', '每筆過量序 calculateRisk（當沖池、稅 0.15%）')
    add('當日標的及帳戶資格', '待核', '當沖資格與 Quan 帳戶當沖額度未核')
    add('先買後賣／先賣後買與未沖銷責任', '通過', '只做先買後賣（量序空方待核）；13:20 前全部沖銷，不留交割')
    add('盤中價差、深度與費後打平', '待核', '沒有五檔歷史；用 1 檔滑價＋費後 R 代替')
    return G

def vwap_series(bars):
    pv = vv = 0; out = []
    for b in bars:
        typ = (b['h'] + b['l'] + b['c']) / 3
        pv += typ * b['v']; vv += b['v']
        out.append(pv / vv if vv else typ)
    return out

def hhmm(b):
    return b['t'].hour * 100 + b['t'].minute

class Costs:
    def __init__(self, r):
        self.fee, self.disc, self.minfee, self.tax, self.slip = r['feeRate'], r['feeDiscount'], r['minFee'], r['dayTradeTax'], r['slipTicks']
    def fee_of(self, notional):
        return max(self.minfee, math.floor(notional * self.fee * self.disc))
    def tax_of(self, notional):
        return math.floor(notional * self.tax)

def plan_size(entry, stop, cap, risk_pct, rules, bar_vol):
    eff = abs(entry - stop) * rules['risk']['effectiveRiskMult']
    if eff <= 0: return 0, 'stop 距離為 0'
    budget = cap * risk_pct / 100
    lots = int(budget / (eff * 1000))
    max_by_notional = int(cap * rules['risk']['maxNotionalPct'] / 100 / (entry * 1000))
    max_by_liq = int(bar_vol * rules['risk']['maxBarVolPct'] / 100 / 1000) if bar_vol else 0
    lots = min(lots, max_by_notional, max(max_by_liq, 0))
    note = f"風險預算 {budget:,.0f}（本金 {risk_pct}%）÷ 每張有效風險 {eff*1000:,.0f}（停損距離×{rules['risk']['effectiveRiskMult']}）"
    return lots, note

def bot_signals(bot, bars, vw, idx, info, rules, idx_bars):
    """回傳 (side, reason, stop) 或 None。只能用 bars[:idx+1]。"""
    b = bars[idx]; t = hhmm(b); p = rules['bots'][bot]
    side_pref = info['side']
    # 大盤相對強弱：股票當下漲跌 − 加權當下漲跌（原規則：族群 RS ≥ +0.5% 才算強）
    stock_chg = (b['c'] / info['prevClose'] - 1) * 100
    ib = [x for x in idx_bars if x['t'] <= b['t']]
    idx_chg = (ib[-1]['c'] / info['idxPrev'] - 1) * 100 if ib and info.get('idxPrev') else 0
    rs = stock_chg - idx_chg
    if bot == 'orb':
        n = p['rangeMinutes']
        if idx < n or not (p['start'] <= t <= p['end']): return None
        orh = max(x['h'] for x in bars[:n]); orl = min(x['l'] for x in bars[:n])
        avgv = statistics.mean(x['v'] for x in bars[1:n]) if n > 1 else b['v']
        prev = bars[idx - 1]
        volok = b['v'] >= p['volMult'] * avgv
        if side_pref == 'long' and b['c'] > orh and prev['c'] <= orh and b['c'] > vw[idx] and volok and rs >= p['minRS']:
            stop = max(orl, b['c'] - p['stopAtr'] * info['atr'])
            return 'long', (f"開盤 {n} 分鐘區間 {orl:g}～{orh:g}，{b['t']:%H:%M} 收 {b['c']:g} 站上區間上緣，"
                            f"在 VWAP {vw[idx]:.2f} 之上，量 {b['v']/1000:.0f} 張 ≥ {p['volMult']}×區間均量 {avgv/1000:.0f} 張，"
                            f"相對大盤強 {rs:+.2f}%（個股 {stock_chg:+.2f}%／加權 {idx_chg:+.2f}%）"), stop
        if side_pref == 'short' and p.get('allowShort') and b['c'] < orl and prev['c'] >= orl and b['c'] < vw[idx] and volok and rs <= -p['minRS']:
            stop = min(orh, b['c'] + p['stopAtr'] * info['atr'])
            return 'short', (f"開盤 {n} 分鐘區間 {orl:g}～{orh:g}，{b['t']:%H:%M} 收 {b['c']:g} 跌破區間下緣（先賣後買），"
                             f"在 VWAP {vw[idx]:.2f} 之下，量 {b['v']/1000:.0f} 張 ≥ {p['volMult']}×區間均量，"
                             f"相對大盤弱 {rs:+.2f}%"), stop
        return None
    if bot == 'vwap':
        if not (p['start'] <= t <= p['end']) or idx < 30: return None
        look = bars[idx - 30:idx]; lv = vw[idx - 30:idx]
        above = sum(1 for x, v in zip(look, lv) if x['c'] > v)
        touch = abs(b['l'] - vw[idx]) / vw[idx] * 100 <= p['touchPct']
        if side_pref == 'long' and above >= p['trendBars'] and touch and b['c'] > vw[idx] and b['c'] > b['o'] and rs >= p['minRS']:
            stop = min(b['l'], vw[idx]) - tick(b['c']) * p['stopTicksBelow']
            stop = max(stop, b['c'] - p['maxStopAtr'] * info['atr'])
            return 'long', (f"前 30 分鐘有 {above} 分鐘收在 VWAP 之上（趨勢向上），{b['t']:%H:%M} 回踩 VWAP {vw[idx]:.2f}"
                            f"（最低 {b['l']:g}）後收紅 {b['c']:g} 守住，相對大盤 {rs:+.2f}%"), stop
        below = 30 - above
        if side_pref == 'short' and p.get('allowShort') and below >= p['trendBars'] and abs(b['h'] - vw[idx]) / vw[idx] * 100 <= p['touchPct'] and b['c'] < vw[idx] and b['c'] < b['o'] and rs <= -p['minRS']:
            stop = max(b['h'], vw[idx]) + tick(b['c']) * p['stopTicksBelow']
            stop = min(stop, b['c'] + p['maxStopAtr'] * info['atr'])
            return 'short', (f"前 30 分鐘有 {below} 分鐘收在 VWAP 之下，{b['t']:%H:%M} 反彈碰 VWAP {vw[idx]:.2f} 後收黑 {b['c']:g}（先賣後買），"
                             f"相對大盤 {rs:+.2f}%"), stop
        return None
    if bot == 'random':
        if t == info['randomAt']:
            side = side_pref
            stop = b['c'] - p['stopAtr'] * info['atr'] if side == 'long' else b['c'] + p['stopAtr'] * info['atr']
            return side, f"隨機對照組：亂數選在 {b['t']:%H:%M} 進場（不看任何訊號），用來檢查其他機器人有沒有比亂買好", stop
        return None
    return None

def simulate_stock(info, bars, idx_bars, rules, cap, state, bots, journal, d):
    costs = Costs(rules['costs'])
    vw = vwap_series(bars)
    up_lim, dn_lim = limits(info['prevClose'])
    for bot in bots:
        pos = None; trades_today = 0
        for i, b in enumerate(bars):
            t = hhmm(b)
            if pos:
                # 出場：停損（悲觀，同一根先算停損）→ 目標 → 保本移動 → 時間出場
                sgn = 1 if pos['side'] == 'long' else -1
                exit_px = reason = None
                hit_stop = (b['l'] <= pos['stop']) if sgn > 0 else (b['h'] >= pos['stop'])
                hit_tgt = (b['h'] >= pos['target']) if sgn > 0 else (b['l'] <= pos['target'])
                if hit_stop:
                    raw = min(b['o'], pos['stop']) if sgn > 0 else max(b['o'], pos['stop'])
                    exit_px = rnd(raw - sgn * tick(raw) * costs.slip, 'near')
                    reason = '碰停損' if not pos['moved'] else '碰保本移動停損'
                elif hit_tgt:
                    exit_px = pos['target']; reason = "到目標（費後 1:3）"
                elif t >= rules['exits']['flatAt']:
                    exit_px = rnd(b['c'] - sgn * tick(b['c']) * costs.slip); reason = f"時間到 {rules['exits']['flatAt']//100}:{rules['exits']['flatAt']%100:02d} 強制平倉（不留倉）"
                if exit_px is not None:
                    close_trade(pos, exit_px, b, reason, costs, journal, state)
                    pos = None; continue
                # 保本：浮盈達 breakevenR 後把停損移到成本＋費稅
                fav = (b['c'] - pos['entry']) * sgn
                if not pos['moved'] and fav >= rules['exits']['breakevenR'] * pos['risk']:
                    be = pos['entry'] * (1 + sgn * rules['costs']['roundTripPct'] / 100)
                    pos['stop'] = rnd(be, 'up' if sgn > 0 else 'down'); pos['moved'] = True
                    pos['events'].append(f"{b['t']:%H:%M} 浮盈 {fav/pos['risk']:.1f}R，停損移到保本 {pos['stop']:g}")
                continue
            if i >= len(bars) - 1 or trades_today >= rules['risk']['maxTradesPerStockPerBot']:
                continue
            if state['dayPnl'][bot] <= -cap * rules['risk']['dailyStopPct'] / 100 or state['lossStreak'][bot] >= rules['risk']['maxLossStreak']:
                continue
            sig = bot_signals(bot, bars, vw, i, info, rules, idx_bars)
            if not sig: continue
            side, why, stop = sig
            nb = bars[i + 1]
            sgn = 1 if side == 'long' else -1
            entry = rnd(nb['o'] + sgn * tick(nb['o']) * costs.slip)
            if (side == 'long' and entry >= up_lim) or (side == 'short' and entry <= dn_lim):
                journal['skipped'].append(dict(bot=bot, code=info['code'], at=f"{nb['t']:%H:%M}", why='鎖漲跌停買不到／賣不到')); continue
            stop = rnd(stop, 'down' if side == 'long' else 'up')
            risk = (entry - stop) * sgn
            min_risk = max(rules['risk'].get('minStopAtr', 0) * info['atr'], rules['risk'].get('minStopTicks', 1) * tick(entry))
            if risk < min_risk:
                stop = rnd(entry - sgn * min_risk, 'down' if side == 'long' else 'up')
                risk = (entry - stop) * sgn
            # 目標：含費稅後賺賠比 ≥ 1:3（既有硬規則），用量序同口徑找最小目標價
            target = target_for(entry, stop, rules['exits']['targetR'], rules['costs'])
            if target is None or (target - entry) > rules['exits']['maxTargetAtr'] * info['atr']:
                journal['skipped'].append(dict(bot=bot, code=info['code'], at=f"{nb['t']:%H:%M}", why=f"費後 1:3 的目標要漲 {((target or entry*9)-entry):.2f} 元，超過 {rules['exits']['maxTargetAtr']} 個日 ATR（{info['atr']:.2f}），一天內到不了")); continue
            open_risk = sum(p['riskAmt'] for p in state['open'][bot])
            risk_pct = rules['risk']['perTradePct'] * (rules['risk']['panicSizeMult'] if state['panic'] else 1)
            lots, size_note = plan_size(entry, stop, cap, risk_pct, rules, b['v'])
            if lots < 1:
                journal['skipped'].append(dict(bot=bot, code=info['code'], at=f"{nb['t']:%H:%M}", why='算出來不到 1 張（風險或流動性上限）')); continue
            risk_amt = lots * 1000 * risk * rules['risk']['effectiveRiskMult']
            qr = qd({'capital': cap, 'commission': rules['costs']['feeRate'] * rules['costs']['feeDiscount'], 'dayTradeTax': rules['costs']['dayTradeTax'],
                     'trades': [dict(id='t', entry=entry, stop=stop, target=target, shares=lots * 1000, budget=cap, liquidity=int(b['v']), otherRisk=open_risk)]})
            qt = (qr.get('trades') or {}).get('t', {})
            if qt.get('status') != '通過' or (qt.get('r') or 0) < rules['exits']['targetR'] - 0.01:
                journal['skipped'].append(dict(bot=bot, code=info['code'], at=f"{nb['t']:%H:%M}", why=f"量序風控沒過：{qt.get('status')}／{qt.get('reason')}／費後 R {qt.get('r')}")); continue
            if open_risk + risk_amt > cap * rules['risk']['maxOpenRiskPct'] / 100:
                journal['skipped'].append(dict(bot=bot, code=info['code'], at=f"{nb['t']:%H:%M}", why='同時持倉風險超過上限')); continue
            pos = dict(bot=bot, code=info['code'], name=info['name'], side=side, entry=entry, stop=stop, stop0=stop,
                       target=target, risk=risk, lots=lots, riskAmt=risk_amt, qd=qt, t_in=nb['t'], moved=False, events=[],
                       select=info['reasons'], why=why, sizeNote=size_note, date=str(d),
                       exitPlan=[f"停損 {stop:g}（{'跌破' if side=='long' else '漲破'}就出，不凹單；距進場 {risk:g} 元＝1R）",
                                 f"目標 {target:g}（含手續費與當沖稅後賺賠比 1:{qt.get('r')}，量序 calculateRisk {qt.get('status')}）",
                                 f"浮盈到 {rules['exits']['breakevenR']}R 時停損移到保本（含費稅）",
                                 f"最晚 {rules['exits']['flatAt']//100}:{rules['exits']['flatAt']%100:02d} 全部平倉，當沖不留倉"])
            state['open'][bot].append(pos); trades_today += 1
        if pos:  # 資料提早結束
            b = bars[-1]
            close_trade(pos, b['c'], b, '資料結束平倉', costs, journal, state)

def close_trade(pos, px, b, reason, costs, journal, state):
    sh = pos['lots'] * 1000
    buy_px, sell_px = (pos['entry'], px) if pos['side'] == 'long' else (px, pos['entry'])
    gross = (sell_px - buy_px) * sh
    fee = costs.fee_of(buy_px * sh) + costs.fee_of(sell_px * sh)
    tax = costs.tax_of(sell_px * sh)
    net = gross - fee - tax
    r_mult = net / (pos['risk'] * sh)
    tr = dict(pos); tr.pop('riskAmt', None)
    tr.update(exit=px, t_out=b['t'], exitReason=reason, gross=round(gross), fee=fee, tax=tax, net=round(net), R=round(r_mult, 2),
              holdMin=int((b['t'] - pos['t_in']).total_seconds() // 60))
    tr['t_in'] = f"{pos['t_in']:%H:%M}"; tr['t_out'] = f"{b['t']:%H:%M}"
    journal['trades'].append(tr)
    bot = pos['bot']
    state['open'][bot] = [p for p in state['open'][bot] if p is not pos]
    state['dayPnl'][bot] += net
    state['lossStreak'][bot] = state['lossStreak'][bot] + 1 if net < 0 else 0

def run_day(d, rules, cap, out_dir, log=print):
    sel = select(d, rules, log)
    gate = panic_gate(d, rules)
    idx_bars = [r for r in yahoo('^TWII', '1m', dt.datetime(d.year, d.month, d.day, 8, 59, tzinfo=TZ), dt.datetime(d.year, d.month, d.day, 13, 31, tzinfo=TZ), ttl=None if d < dt.datetime.now(TZ).date() else 60) if r['t'].date() == d]
    idx_daily = [r for r in yahoo('^TWII', '1d', rng='3mo', ttl=3600) if r['t'].date() < d]
    idx_prev = idx_daily[-1]['c'] if idx_daily else None
    bots = list(rules['bots'].keys())
    state = dict(open={b: [] for b in bots}, dayPnl={b: 0 for b in bots}, lossStreak={b: 0 for b in bots}, panic=gate['on'])
    journal = dict(date=str(d), rulesVersion=rules['version'], capital=cap, panicGate=gate, selection=sel, trades=[], skipped=[], bars={})
    rng = random.Random(f"{d}-{rules['version']}")
    # 依時間順序：所有股票一起跑（簡化：逐檔跑，但風險上限用同一個 state；時間交錯的誤差記在盲點）
    for q in sel['pick']:
        bars = minute_bars(q['code'], q['market'], d)
        if len(bars) < 60:
            journal['skipped'].append(dict(bot='-', code=q['code'], at='-', why=f'1 分 K 只有 {len(bars)} 根，資料不足')); continue
        mins = [hhmm(b) for b in bars if 915 <= hhmm(b) <= 1230]
        info = dict(code=q['code'], name=q['name'], side=q['side'], prevClose=q['close'], atr=q['atr'],
                    reasons=q['reasons'], idxPrev=idx_prev, randomAt=rng.choice(mins) if mins else -1)
        simulate_stock(info, bars, idx_bars, rules, cap, state, bots, journal, d)
        journal['bars'][q['code']] = [[f"{b['t']:%H:%M}", b['o'], b['h'], b['l'], b['c'], b['v']] for b in bars]
    journal['index'] = [[f"{b['t']:%H:%M}", b['c']] for b in idx_bars]
    journal['indexPrev'] = idx_prev
    journal['trades'].sort(key=lambda t: (t['t_in'], t['bot']))
    return journal

# ---------------------------------------------------------------- 3. 統計與檢討

def stats(trades):
    if not trades: return dict(n=0)
    rs = [t['R'] for t in trades]; nets = [t.get('net', t['R']) for t in trades]
    wins = [t for t in trades if t.get('net', t['R']) > 0]
    gw = sum(t.get('net', t['R']) for t in wins); gl = -sum(t.get('net', t['R']) for t in trades if t.get('net', t['R']) <= 0)
    eq = 0; peak = 0; mdd = 0
    for x in nets:
        eq += x; peak = max(peak, eq); mdd = min(mdd, eq - peak)
    return dict(n=len(trades), winRate=round(len(wins) / len(trades) * 100, 1), avgR=round(statistics.mean(rs), 3),
                sumR=round(sum(rs), 2), net=round(sum(nets)), profitFactor=round(gw / gl, 2) if gl else None,
                maxDD=round(mdd), fees=sum(t.get('fee', 0) + t.get('tax', 0) for t in trades),
                avgWinR=round(statistics.mean([t['R'] for t in wins]), 2) if wins else None,
                avgLossR=round(statistics.mean([t['R'] for t in trades if t.get('net', t['R']) <= 0]), 2) if len(wins) < len(trades) else None)

def failure_checks(trades, journal_days):
    """自動找失效條件。回傳 (標題, 證據) 清單。"""
    out = []
    quick = [t for t in trades if t['exitReason'].startswith('碰停損') and t['holdMin'] <= 10]
    if trades and len(quick) / len(trades) >= 0.3:
        out.append(('假突破／洗出比例高', f"{len(quick)}/{len(trades)} 筆在 10 分鐘內碰停損，停損可能太近或進場太追"))
    early = [t for t in trades if t['t_in'] < '09:30']
    if early:
        s = stats(early); out.append(('開盤 30 分鐘內進場', f"{s['n']} 筆，平均 {s['avgR']}R，勝率 {s['winRate']}%"))
    late = [t for t in trades if t['t_in'] >= '11:00']
    if late:
        s = stats(late); out.append(('11:00 以後進場', f"{s['n']} 筆，平均 {s['avgR']}R，勝率 {s['winRate']}%"))
    timeouts = [t for t in trades if t['exitReason'].startswith('時間到')]
    if timeouts:
        s = stats(timeouts); out.append(('撐到收盤前才出', f"{s['n']} 筆，平均 {s['avgR']}R：目標 3R 在一天內常常到不了"))
    fees = sum(t.get('fee', 0) + t.get('tax', 0) for t in trades); gross = sum(t.get('gross', 0) for t in trades)
    if trades and gross:
        out.append(('費稅吃掉多少', f"毛損益 {gross:,.0f}、費稅 {fees:,.0f}（費稅占毛利絕對值 {fees/max(abs(gross),1)*100:.0f}%）"))
    for side in ('long', 'short'):
        ss = [t for t in trades if t['side'] == side]
        if ss:
            s = stats(ss); out.append((('做多' if side == 'long' else '做空（先賣後買）') + '表現', f"{s['n']} 筆，平均 {s['avgR']}R，勝率 {s['winRate']}%"))
    panic_days = {j['date'] for j in journal_days if j['panicGate']['on']}
    if panic_days:
        pt = [t for t in trades if t['date'] in panic_days]; nt = [t for t in trades if t['date'] not in panic_days]
        if pt: out.append(('恐慌閘亮燈的日子', f"{len(panic_days)} 天、{len(pt)} 筆，平均 {stats(pt)['avgR']}R；其他日平均 {stats(nt).get('avgR','-')}R"))
    return out

def fmt_money(x):
    return f"{x:,.0f}"

def write_round(j, out_dir, cap, public=True):
    d = j['date']
    os.makedirs(os.path.join(out_dir, '每日演練'), exist_ok=True)
    trades = j['trades']
    L = [f"# {d} 當沖演練（規則 {j['rulesVersion']}）", '',
         '> 只做研究與模擬，不是下單指示、不保證獲利。資料：證交所／櫃買前一日收盤（選股）、Yahoo 1 分 K（回放，09:00 第一根不含開盤集合競價量，13:25 以後的收盤集合競價不交易）。', '']
    g = j['panicGate']
    L += ['## 盤前', '', f"- 恐慌閘：{'**亮燈**（' + '、'.join(g['hits']) + '）→ 單筆風險減半' if g['on'] else '沒亮'}；數字 {json.dumps(g['info'], ensure_ascii=False)}",
          f"- 本金口徑：{'依短期帳戶本金算張數（公開版不列金額，只看 R）' if public else fmt_money(cap) + ' 元'}；單筆風險 {RULES['risk']['perTradePct']}%（試跑期），同時持倉風險上限 {RULES['risk']['maxOpenRiskPct']}%，當日虧 {RULES['risk']['dailyStopPct']}% 停手",
          f"- 處置／注意名單：{j['selection']['blockedCheck']}",
          f"- 量化平台：量序 {((j['selection'].get('qd') or {}).get('quantdesk') or {}).get('commit','未連上')}（規則 {((j['selection'].get('qd') or {}).get('quantdesk') or {}).get('ruleVersion','-')}）；選股過 scanResearch／scanStructures，每筆進場前過 calculateRisk（當沖池）", '']
    L += ['## 選股（為什麼選它）', '', '| 代號 | 名稱 | 方向 | 選股理由 |', '|---|---|---|---|']
    for q in j['selection']['pick']:
        L.append(f"| {q['code']} | {q['name']} | {'做多' if q['side']=='long' else '做空（先賣後買）'} | {'；'.join(q['reasons'])} |")
    L += ['', '### 量序「當沖」池關卡（每檔）', '']
    for q in j['selection']['pick']:
        gs = q.get('gates') or []
        cnt = {k: sum(1 for g in gs if g['status'] == k) for k in ('通過', '待核', '未通過')}
        L.append(f"<details><summary>{q['code']} {q['name']}：通過 {cnt['通過']}、待核 {cnt['待核']}、未通過 {cnt['未通過']}</summary>\n")
        L += [f"- {g['name']}：**{g['status']}**，{g['why']}" for g in gs]
        L += ['', '</details>', '']
    if j['selection']['rejected']:
        L += ['', '<details><summary>被刷掉的（前幾檔）</summary>', '']
        for q in j['selection']['rejected'][:12]:
            L.append(f"- {q['code']} {q['name']}：{'；'.join(q['vetoes'])}")
        L += ['', '</details>']
    L += ['', '## 每筆交易', '']
    if not trades:
        L.append('今天沒有任何機器人出手（沒訊號就空手）。')
    for k, t in enumerate(trades, 1):
        money = f"淨 {fmt_money(t['net'])} 元（毛 {fmt_money(t['gross'])}、手續費 {fmt_money(t['fee'])}、當沖稅 {fmt_money(t['tax'])}）" if not public else f"費稅後 {t['R']:+.2f}R"
        L += [f"### {k}. {t['bot']}｜{t['code']} {t['name']}｜{'做多' if t['side']=='long' else '做空'}{'' if public else ' ' + str(t['lots']) + ' 張'}｜{t['R']:+.2f}R",
              f"- **選股理由**：{'；'.join(t['select'])}",
              f"- **買入原因**（{t['t_in']} 進 {t['entry']:g}）：{t['why']}",
              f"- **賣出條件**（進場前就寫好）：" + '；'.join(t['exitPlan']),
              f"- **部位**：{t['sizeNote']} → {t['lots']} 張" if not public else f"- **部位**：依單筆風險 {RULES['risk']['perTradePct']}% 與停損距離算張數（公開版不列金額）",
              f"- **結果**：{t['t_out']} 出 {t['exit']:g}，{t['exitReason']}，持有 {t['holdMin']} 分鐘，{money}"]
        if t['events']: L.append('- 過程：' + '；'.join(t['events']))
        L.append('')
    L += ['## 成績（各機器人）', '', '| 機器人 | 筆數 | 勝率 | 平均 R | 合計 R | 獲利因子 |' + ('' if public else ' 淨損益 |'), '|---|---|---|---|---|---|' + ('' if public else '---|')]
    for bot in RULES['bots']:
        s = stats([t for t in trades if t['bot'] == bot])
        if s['n'] == 0: L.append(f"| {bot} | 0 | - | - | - | - |" + ('' if public else ' 0 |')); continue
        L.append(f"| {bot} | {s['n']} | {s['winRate']}% | {s['avgR']} | {s['sumR']} | {s['profitFactor']} |" + ('' if public else f" {fmt_money(s['net'])} |"))
    if j['skipped']:
        L += ['', '<details><summary>有訊號但沒做（' + str(len(j['skipped'])) + ' 次）</summary>', '']
        for s in j['skipped'][:40]:
            L.append(f"- {s['at']} {s['bot']} {s['code']}：{s['why']}")
        L += ['', '</details>']
    path = os.path.join(out_dir, '每日演練', f"{d}-當沖演練.md")
    with open(path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    slim = {k: v for k, v in j.items() if k not in ('bars', 'index')}
    if public:
        for t in slim['trades']:
            for k in ('gross', 'fee', 'tax', 'net', 'sizeNote', 'lots'): t.pop(k, None)
            if isinstance(t.get('qd'), dict): t['qd'] = {k: v for k, v in t['qd'].items() if k in ('status', 'r')}
        slim.pop('capital', None)
    with open(os.path.join(out_dir, '每日演練', f"{d}-當沖演練.json"), 'w', encoding='utf-8') as f:
        json.dump(slim, f, ensure_ascii=False, indent=1, default=str)
    return path

RULES = None

def main():
    global RULES
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['select', 'run', 'history', 'review'])
    ap.add_argument('--date'); ap.add_argument('--days', type=int, default=15)
    ap.add_argument('--capital', type=float, default=10_000_000)
    ap.add_argument('--out', default=OUT_DEFAULT)
    ap.add_argument('--private', action='store_true', help='輸出含金額與張數（只能進私人 repo）')
    ap.add_argument('--trainer', help='另存回放訓練網頁資料（JSON）到這個路徑')
    ap.add_argument('--fee-discount', type=float, help='試算用：手續費折數（例 0.28），不改 rules.json')
    a = ap.parse_args()
    RULES = load_rules()
    if a.fee_discount is not None:
        RULES['costs']['feeDiscount'] = a.fee_discount
        RULES['costs']['roundTripPct'] = round(0.1425 * 2 * a.fee_discount + 0.15, 3)
        RULES['version'] += f'-手續費{a.fee_discount}折試算'
    public = not a.private
    if a.cmd == 'select':
        d = dt.date.fromisoformat(a.date) if a.date else dt.datetime.now(TZ).date()
        sel = select(d, RULES); gate = panic_gate(d, RULES)
        L = [f"# {d} 盤前當沖觀察名單（規則 {RULES['version']}）", '', '> 只用前一交易日收盤資料；研究與模擬，不是下單指示。盤中機器人有訊號才進場，沒訊號空手。', '',
             f"- 恐慌閘：{'亮燈（' + '、'.join(gate['hits']) + '）→ 單筆風險減半' if gate['on'] else '沒亮'}；{json.dumps(gate['info'], ensure_ascii=False)}",
             f"- 量序：{((sel.get('qd') or {}).get('quantdesk') or {}).get('commit','未連上')}", '', '| 代號 | 名稱 | 選股理由 |', '|---|---|---|']
        L += [f"| {q['code']} | {q['name']} | {'；'.join(q['reasons'])} |" for q in sel['pick']] or ['| - | - | 今天沒有合格標的 |']
        os.makedirs(os.path.join(a.out, '盤前名單'), exist_ok=True)
        path = os.path.join(a.out, '盤前名單', f'{d}-盤前名單.md')
        with open(path, 'w', encoding='utf-8') as f: f.write('\n'.join(L) + '\n')
        print(path); return
    if a.cmd in ('run', 'history'):
        today = dt.datetime.now(TZ).date()
        days = [dt.date.fromisoformat(a.date)] if a.cmd == 'run' else trading_days(a.days, dt.date.fromisoformat(a.date) if a.date else today)
        allj = []
        for d in days:
            print(f'== {d}', file=sys.stderr)
            try:
                j = run_day(d, RULES, a.capital, a.out)
            except Exception as e:
                print(f'   失敗：{e}', file=sys.stderr); continue
            allj.append(j)
            p = write_round(json.loads(json.dumps(j, default=str)), a.out, a.capital, public)
            print(f'   {len(j["trades"])} 筆 → {p}', file=sys.stderr)
            if a.trainer:
                tdir = a.trainer
                os.makedirs(tdir, exist_ok=True)
                tj = dict(date=j['date'], rulesVersion=j['rulesVersion'], bars=j['bars'], index=j['index'], indexPrev=j['indexPrev'],
                          picks=[dict(code=q['code'], name=q['name'], side=q['side'], prevClose=q['close'], reasons=q['reasons']) for q in j['selection']['pick']],
                          trades=[{k: v for k, v in t.items() if k in ('bot', 'code', 'side', 'entry', 'stop0', 'target', 'exit', 't_in', 't_out', 'exitReason', 'R', 'why')} for t in j['trades']])
                with open(os.path.join(tdir, f"{j['date']}.json"), 'w', encoding='utf-8') as f:
                    json.dump(tj, f, ensure_ascii=False, default=str)
    if a.cmd == 'review' or a.cmd == 'history':
        review(a.out, public)

def review(out_dir, public):
    dd = os.path.join(out_dir, '每日演練')
    js = []
    for fn in sorted(os.listdir(dd)):
        if fn.endswith('.json'):
            with open(os.path.join(dd, fn), encoding='utf-8') as f:
                js.append(json.load(f))
    trades = [t for j in js for t in j['trades']]
    L = [f"# 當沖演練總檢討（{len(js)} 個交易日，{len(trades)} 筆）", '', f"產生時間：{dt.datetime.now(TZ):%Y-%m-%d %H:%M}（台灣時間）；規則版次見各日紀錄。", '',
         '| 機器人 | 筆數 | 勝率 | 平均 R（費稅後） | 合計 R | 獲利因子 | 平均賺 R | 平均賠 R |', '|---|---|---|---|---|---|---|---|']
    for bot in RULES['bots']:
        s = stats([t for t in trades if t['bot'] == bot])
        if not s['n']: L.append(f'| {bot} | 0 | | | | | | |'); continue
        L.append(f"| {bot} | {s['n']} | {s['winRate']}% | {s['avgR']} | {s['sumR']} | {s['profitFactor']} | {s['avgWinR']} | {s['avgLossR']} |")
    L += ['', '## 有沒有比亂買好', '']
    rnd_s = stats([t for t in trades if t['bot'] == 'random'])
    for bot in RULES['bots']:
        if bot == 'random': continue
        s = stats([t for t in trades if t['bot'] == bot])
        if not s['n'] or not rnd_s['n']: continue
        diff = s['avgR'] - rnd_s['avgR']
        verdict = '樣本不到 30 筆，先不下結論' if s['n'] < 30 else ('比隨機好' if diff > 0.1 else '跟隨機差不多或更差')
        L.append(f"- {bot}：平均 {s['avgR']}R vs 隨機 {rnd_s['avgR']}R（差 {diff:+.2f}R）→ {verdict}")
    L += ['', '## 失效條件與盲點（自動檢查）', '']
    for k, v in failure_checks(trades, js):
        L.append(f'- **{k}**：{v}')
    L += ['', '## 每日', '', '| 日期 | 恐慌閘 | 筆數 | 合計 R |', '|---|---|---|---|']
    for j in js:
        L.append(f"| {j['date']} | {'亮' if j['panicGate']['on'] else '-'} | {len(j['trades'])} | {round(sum(t['R'] for t in j['trades']),2)} |")
    with open(os.path.join(out_dir, '總檢討.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(L) + '\n')
    print('\n'.join(L))

if __name__ == '__main__':
    main()
