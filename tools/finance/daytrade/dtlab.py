#!/usr/bin/env python3
"""漂價廳・當沖實驗室（只限台股；研究與模擬，不下單、不保證獲利）

Quan 2026-12-07 的要求：哪天他想當沖，系統要能
  ① 用量化從上市櫃全市場篩出「符合條件」的當沖候選（不設固定檔數）
  ② 盯大盤，大盤狀態配合個股決定能不能做
  ③ 看個股的分時走勢、量、明細（量比、爆量、買賣壓、相對強弱）
  ④ 會用各種當沖手法（策略庫），每一種都回放、扣成本、跟隨機對照組比

本檔把四塊接起來：
  screen()        盤前篩選：只用「前一個交易日」以前的日資料
  market_state()  大盤燈：加權指數 1 分／5 分 K（Yahoo ^TWII）＋候選股站上 VWAP 的比例
  tape()          個股盤感指標：VWAP、量比、單根爆量、買賣壓（收盤位置×量）、相對大盤強弱
  STRATS          9 種手法＋隨機對照組；同一套成交、成本、風控規則
  backtest / report

成交與成本：訊號那根收盤確認 → 下一根開盤成交再滑 1 檔；停損碰到即出（跳空用開盤價）再滑 1 檔；
停利要穿過 1 檔；同根同時碰停損停利算停損；13:20 強制平倉。手續費 0.1425%×折扣（最低 20 元）＋
現股當沖證交稅 0.15%。單筆風險＝本金×0.5%（短期交易企劃 v11 試跑期），有效風險＝停損距離×1.3，
同時持倉風險 ≤1.5%，日虧 2% 停手，名目 ≤ 本金，股數 ≤ 進場前 30 分鐘成交量 10%。
最小停損：0.15 日 ATR 且至少 4 檔（太近的停損會被成本和跳動吃掉）。

做空（先賣後買）的單另外統計：現股當沖先賣要有資格，部分股票會被暫停先賣後買，量序也只算買進方向。
"""
import argparse, collections, glob, json, math, os, random, statistics as st

FEE, TAX, MINFEE = 0.001425, 0.0015, 20
CFG = dict(equity=10_000_000, risk_pct=0.005, eff_mult=1.3, max_open_risk=0.015, day_stop=0.02,
           disc=0.3, slip=1, rr=2.0, flat='13:20', min_stop_atr=0.15, min_stop_ticks=4, max_trades_day=6,
           bar_vol_pct=0.10)
SCREEN = dict(min_price=20, max_price=1500, min_prev_value=5e8, min_avg_value20=1e9, min_atr_pct=2.0,
              max_atr_pct=10.0, max_bias20=20)

def tick(p):
    return 0.01 if p < 10 else 0.05 if p < 50 else 0.1 if p < 100 else 0.5 if p < 500 else 1 if p < 1000 else 5

def rt(p, up):
    t = tick(p); n = p / t
    return round((math.ceil(n - 1e-9) if up else math.floor(n + 1e-9)) * t, 2)

def fee(a, disc):
    return max(MINFEE, a * FEE * disc)

def mins(t):
    return int(t[11:13]) * 60 + int(t[14:16]) - 540   # 09:00 = 0

# ============================================================ 資料
def load_folder(folder):
    out = {}
    for f in glob.glob(os.path.join(folder, '*.json')):
        d = json.load(open(f)); by = collections.defaultdict(list)
        for b in d['bars']:
            b = dict(b); b['m'] = mins(b['t']); by[b['t'][:10]].append(b)
        out[d['sym']] = {'mkt': d['market'], 'days': dict(by), 'daily': d['daily']}
    return out

def daily_features(daily, day):
    """只用 day 之前的日資料。Yahoo 日線只有收盤與量，ATR 用收盤近似（|Δclose| 的 14 日均）乘 1.25。"""
    ks = [k for k in sorted(daily) if k < day]
    if len(ks) < 21: return None
    c = [daily[k]['c'] for k in ks]; v = [daily[k]['v'] or 0 for k in ks]
    val = [ci * vi for ci, vi in zip(c, v)]
    atr = st.mean(abs(c[i] - c[i - 1]) for i in range(-14, 0)) * 1.25
    ma20 = st.mean(c[-20:])
    return dict(prev_close=c[-1], prev_value=val[-1], avg_value20=st.mean(val[-20:]), atr=atr, atr_pct=atr / c[-1] * 100,
                bias20=(c[-1] / ma20 - 1) * 100, ret5=(c[-1] / c[-6] - 1) * 100, prev_vol=v[-1], avg_vol20=st.mean(v[-20:]),
                limit_up_prev=c[-1] >= rt(c[-2] * 1.1, False) - 1e-9)

# ============================================================ ① 盤前量化篩選
# 處置股／注意股排除（Quan 12/08：每一筆樣本都要先過當沖篩選名單）。資料由 crawl_alerts.py 產生。
ALERTS_PATH = os.environ.get('DT_ALERTS', '/mnt/project-files/ai-studio/finance/當沖資料/alerts.json')
_ALERTS = None

def alerts():
    global _ALERTS
    if _ALERTS is None:
        _ALERTS = {'disposal': [], 'attention': {}}
        if os.path.exists(ALERTS_PATH):
            try: _ALERTS = json.load(open(ALERTS_PATH))
            except Exception: pass
    return _ALERTS

def alert_reason(sym, day, prev_day):
    """day 當天在處置期間 → 處置；前一個交易日收盤後被公布注意 → 注意。"""
    A = alerts()
    for r in A['disposal']:
        if r['sym'] == sym and r['start'] <= day <= (r['end'] or r['start']): return '處置'
    if prev_day and sym in A['attention'].get(prev_day, ()): return '注意'
    return None

def screen(data, day, cfg=SCREEN):
    """全市場（本機資料夾內所有上市櫃股票）符合條件的全部列出，依分數排序；不設檔數上限。"""
    rows = []
    for sym, d in data.items():
        if sym.startswith('^') or sym in ('TWII', '0050'): continue
        if not any(k < day for k in d['daily']) or (day in d['daily'] and day not in d['days'] and day <= max(d['days'], default='')): continue
        f = daily_features(d['daily'], day)
        if not f: continue
        why = []
        if not cfg['min_price'] <= f['prev_close'] <= cfg['max_price']: why.append('股價')
        if f['prev_value'] < cfg['min_prev_value']: why.append('前日成交值')
        if f['avg_value20'] < cfg['min_avg_value20']: why.append('20日均值')
        if not cfg['min_atr_pct'] <= f['atr_pct'] <= cfg['max_atr_pct']: why.append('波動')
        if abs(f['bias20']) > cfg['max_bias20']: why.append('乖離')
        if f['limit_up_prev']: why.append('前日漲停')
        prev_day = max((k for k in d['daily'] if k < day), default=None)
        ar = alert_reason(sym, day, prev_day)
        if ar: why.append(ar)
        # 分數：流動性（對數成交值）、波動在 3～6% 最好、近 5 日強弱、量能放大
        score = (math.log10(max(f['avg_value20'], 1)) - 9) * 2 + (2 - abs(f['atr_pct'] - 4.5) / 1.5) \
                + max(-2, min(2, f['ret5'] / 5)) + max(-1, min(2, f['prev_value'] / f['avg_value20'] - 1))
        rows.append(dict(sym=sym, mkt=d['mkt'], ok=not why, fail=why, score=round(score, 2), **{k: round(v, 3) if isinstance(v, float) else v for k, v in f.items()}))
    rows.sort(key=lambda r: (-r['ok'], -r['score']))
    return rows

# ============================================================ ② 大盤燈
def market_state(idx_bars, breadth=None):
    """回傳每根的大盤狀態：+1 多、-1 空、0 震盪。只用當下以前的資料。
    多：指數在開盤價與前日收盤之上、15 根 EMA 往上，且（有的話）候選股站上 VWAP 比例 ≥ 55%。空相反。"""
    out = {}; ema = None; k = 2 / 16; o = idx_bars[0]['o']; pc = idx_bars[0].get('pc', o)
    prev = []
    for b in idx_bars:
        ema = b['c'] if ema is None else ema + k * (b['c'] - ema); prev.append(ema)
        up = len(prev) > 5 and prev[-1] > prev[-6]; dn = len(prev) > 5 and prev[-1] < prev[-6]
        br = breadth.get(b['m']) if breadth else None
        s = 0
        if b['c'] > o and b['c'] > pc and up and (br is None or br >= .55): s = 1
        elif b['c'] < o and b['c'] < pc and dn and (br is None or br <= .45): s = -1
        out[b['m']] = s
    return out

# ============================================================ ③ 個股盤感
def tape(bars, f):
    """每根算：vwap、量比（今天累積量 ÷ 20 日均量×時間比例）、單根爆量倍數、買賣壓、當日高低。"""
    pv = vv = 0; hi = -1e18; lo = 1e18; out = []; vols = []
    total_m = 265
    for i, b in enumerate(bars):
        tp = (b['h'] + b['l'] + b['c']) / 3; pv += tp * b['v']; vv += b['v']
        hi = max(hi, b['h']); lo = min(lo, b['l'])
        rng = b['h'] - b['l']; clv = ((b['c'] - b['l']) - (b['h'] - b['c'])) / rng if rng > 0 else 0
        # 台股開盤與收盤量大：用 U 型曲線估「到這分鐘為止通常已成交的比例」
        frac = min(1, 0.12 + 0.88 * (b['m'] + 1) / total_m) if b['m'] < total_m else 1
        vols.append(b['v']); base = st.mean(vols[-21:-1]) if len(vols) > 5 else None
        out.append(dict(vwap=pv / vv if vv else tp, vol_ratio=vv / max(1, f['avg_vol20'] * frac),
                        bar_rel=(b['v'] / base) if base else 1, clv=clv, hi=hi, lo=lo))
    return out

# ============================================================ ④ 策略庫
# 每個策略：fn(bars, T, ctx) → [(i, dir, stop, 名稱說明)] 只看 bars[:i+1]
def S_orb(b, T, c):
    """開盤區間突破：前 15 分高低點；收盤站上高點＋量比 ≥1.2＋單根量放大 → 多（跌破低點 → 空）。停損區間對邊。"""
    OR = [x for x in b if x['m'] < 15]
    if len(OR) < 2: return []
    hi = max(x['h'] for x in OR); lo = min(x['l'] for x in OR)
    for i, x in enumerate(b):
        if x['m'] < 15 or x['m'] > 90: continue
        if x['c'] > hi and T[i]['vol_ratio'] >= 1.2 and T[i]['bar_rel'] >= 1.5: return [(i, 1, lo, '突破開盤區間')]
        if x['c'] < lo and T[i]['vol_ratio'] >= 1.2 and T[i]['bar_rel'] >= 1.5: return [(i, -1, hi, '跌破開盤區間')]
    return []

def S_vwap(b, T, c):
    """VWAP 回測：上午已站穩 VWAP 上方（前 15 根多數在上），拉回碰 VWAP 且量縮，收回上方紅 K → 多。"""
    n = max(3, 15 // c['iv'])
    for i in range(n + 1, len(b)):
        x = b[i]
        if x['m'] < 30 or x['m'] > 210: continue
        above = sum(1 for j in range(i - n, i) if b[j]['c'] > T[j]['vwap'])
        if above >= 0.8 * n and x['l'] <= T[i]['vwap'] and x['c'] > T[i]['vwap'] and x['c'] > x['o'] and T[i - 1]['bar_rel'] < 1:
            return [(i, 1, min(x['l'], b[i - 1]['l']) - tick(x['l']), 'VWAP 回測守住')]
        below = sum(1 for j in range(i - n, i) if b[j]['c'] < T[j]['vwap'])
        if below >= 0.8 * n and x['h'] >= T[i]['vwap'] and x['c'] < T[i]['vwap'] and x['c'] < x['o'] and T[i - 1]['bar_rel'] < 1:
            return [(i, -1, max(x['h'], b[i - 1]['h']) + tick(x['h']), 'VWAP 反彈遇壓')]
    return []

def S_gapgo(b, T, c):
    """跳空續攻：開高 2～7%，前 5 分鐘守住開盤價，之後突破前 5 分高點 → 多。停損前 5 分低點。"""
    gap = (b[0]['o'] / c['f']['prev_close'] - 1) * 100
    if not 2 <= gap <= 7: return []
    f5 = [x for x in b if x['m'] < 5]
    if not f5 or min(x['l'] for x in f5) < b[0]['o'] * 0.99: return []
    h5 = max(x['h'] for x in f5); l5 = min(x['l'] for x in f5)
    for i, x in enumerate(b):
        if x['m'] < 5 or x['m'] > 60: continue
        if x['c'] > h5 and x['c'] > T[i]['vwap']: return [(i, 1, l5, f'跳空 {gap:.1f}% 續攻')]
    return []

def S_gapfade(b, T, c):
    """跳空回補：開高 ≥3% 但跌破前 5 分低點且在 VWAP 下 → 空；開低 ≤-3% 但站回前 5 分高點且在 VWAP 上 → 多。"""
    gap = (b[0]['o'] / c['f']['prev_close'] - 1) * 100
    f5 = [x for x in b if x['m'] < 5]
    if not f5 or abs(gap) < 3: return []
    h5 = max(x['h'] for x in f5); l5 = min(x['l'] for x in f5)
    for i, x in enumerate(b):
        if x['m'] < 5 or x['m'] > 90: continue
        if gap > 0 and x['c'] < l5 and x['c'] < T[i]['vwap']: return [(i, -1, T[i]['hi'], f'開高 {gap:.1f}% 失敗回補')]
        if gap < 0 and x['c'] > h5 and x['c'] > T[i]['vwap']: return [(i, 1, T[i]['lo'], f'開低 {gap:.1f}% 收復')]
    return []

def S_box(b, T, c):
    """盤中箱型突破：10:00～12:30，前 30 分鐘箱體寬 ≤ 0.5 日 ATR，帶量（單根 ≥2 倍）突破箱頂 → 多。停損箱底。"""
    atr = c['f']['atr']; n = max(3, 30 // c['iv'])
    for i in range(n, len(b)):
        x = b[i]
        if x['m'] < 60 or x['m'] > 210: continue
        w = b[i - n:i]; hi = max(y['h'] for y in w); lo = min(y['l'] for y in w)
        if hi - lo > 0.5 * atr: continue
        if x['c'] > hi and T[i]['bar_rel'] >= 2: return [(i, 1, lo, '箱型帶量突破')]
        if x['c'] < lo and T[i]['bar_rel'] >= 2: return [(i, -1, hi, '箱型帶量跌破')]
    return []

def S_fakeout(b, T, c):
    """假突破反手：突破開盤區間高點後 5 根內跌回區間內且在 VWAP 下 → 空；跌破低點後站回 → 多。"""
    OR = [x for x in b if x['m'] < 15]
    if len(OR) < 2: return []
    hi = max(x['h'] for x in OR); lo = min(x['l'] for x in OR); brk_up = brk_dn = None
    for i, x in enumerate(b):
        if x['m'] < 15 or x['m'] > 120: continue
        if brk_up is None and x['h'] > hi: brk_up = i
        if brk_dn is None and x['l'] < lo: brk_dn = i
        if brk_up is not None and b[i]['m'] - b[brk_up]['m'] <= 5 and x['c'] < hi and x['c'] < T[i]['vwap']:
            return [(i, -1, T[i]['hi'] + tick(T[i]['hi']), '假突破反手空')]
        if brk_dn is not None and b[i]['m'] - b[brk_dn]['m'] <= 5 and x['c'] > lo and x['c'] > T[i]['vwap']:
            return [(i, 1, T[i]['lo'] - tick(T[i]['lo']), '假跌破反手多')]
    return []

def S_pullback(b, T, c):
    """強勢股第一次拉回：已漲 ≥3%、強過大盤 ≥2%，拉回到 VWAP 上方 0.3 ATR 內、量縮，再出紅 K 突破前一根高 → 多。"""
    pc = c['f']['prev_close']; atr = c['f']['atr']; idx = c.get('idx_ret', {})
    for i in range(10, len(b)):
        x = b[i]
        if x['m'] < 20 or x['m'] > 180: continue
        r = (T[i]['hi'] / pc - 1) * 100
        rs = (x['c'] / pc - 1) * 100 - idx.get(x['m'], 0)
        if r >= 3 and rs >= 2 and 0 <= b[i - 1]['l'] - T[i - 1]['vwap'] <= 0.3 * atr and T[i - 1]['bar_rel'] < 0.8 \
                and x['c'] > b[i - 1]['h'] and x['c'] > x['o']:
            return [(i, 1, min(b[i - 1]['l'], x['l']) - tick(x['l']), '強勢股第一次拉回')]
    return []

def S_flush(b, T, c):
    """開盤急殺反彈：前 10 分鐘跌 ≥2% 且跌破昨收，之後站回 VWAP、買壓轉強 → 多。停損當日低點。"""
    pc = c['f']['prev_close']; f10 = [x for x in b if x['m'] < 10]
    if not f10 or (min(x['l'] for x in f10) / b[0]['o'] - 1) * 100 > -2 or min(x['l'] for x in f10) > pc: return []
    for i, x in enumerate(b):
        if x['m'] < 10 or x['m'] > 90: continue
        if x['c'] > T[i]['vwap'] and T[i]['clv'] > 0.5: return [(i, 1, T[i]['lo'] - tick(T[i]['lo']), '開盤急殺後站回 VWAP')]
    return []

def S_late(b, T, c):
    """尾盤強勢：12:30～13:05 創當日新高、量比 ≥1.2、強過大盤 → 多，13:20 平倉。"""
    pc = c['f']['prev_close']; idx = c.get('idx_ret', {})
    for i in range(1, len(b)):
        x = b[i]
        if x['m'] < 210 or x['m'] > 245: continue
        if x['c'] >= T[i - 1]['hi'] and T[i]['vol_ratio'] >= 1.2 and (x['c'] / pc - 1) * 100 - idx.get(x['m'], 0) >= 1:
            return [(i, 1, max(T[i]['vwap'], x['c'] - c['f']['atr'] * 0.3), '尾盤創高')]
    return []

def S_random(b, T, c):
    """隨機對照組：隨機時間、隨機多空，停損 0.25 日 ATR。"""
    r = c['rng']; idx = [i for i, x in enumerate(b) if 5 <= x['m'] <= 210]
    if not idx: return []
    i = r.choice(idx); d = r.choice((1, -1))
    return [(i, d, b[i]['c'] - d * c['f']['atr'] * 0.25, '隨機')]

def S_learn1(b, T, c):
    """演練學到的（2026-12-07 第 1、3 局）：跌破／突破開盤區間時量縮（單根 < 1 倍）＝不追；
    之後 60 分鐘內反向站回 VWAP 且單根量 ≥1.5 倍 → 反向做（假跌破做多、假突破做空）。停損放當日低（高）點外。"""
    OR = [x for x in b if x['m'] < 15]
    if len(OR) < 2: return []
    hi = max(x['h'] for x in OR); lo = min(x['l'] for x in OR); weak_dn = weak_up = None
    for i, x in enumerate(b):
        if x['m'] < 15 or x['m'] > 150: continue
        if weak_dn is None and x['c'] < lo:
            weak_dn = i if T[i]['bar_rel'] < 1 else -1
        if weak_up is None and x['c'] > hi:
            weak_up = i if T[i]['bar_rel'] < 1 else -1
        if weak_dn not in (None, -1) and b[i]['m'] - b[weak_dn]['m'] <= 60 and x['c'] > T[i]['vwap'] and T[i]['bar_rel'] >= 1.5:
            return [(i, 1, T[i]['lo'] - tick(T[i]['lo']), '量縮假跌破後帶量站回 VWAP')]
        if weak_up not in (None, -1) and b[i]['m'] - b[weak_up]['m'] <= 60 and x['c'] < T[i]['vwap'] and T[i]['bar_rel'] >= 1.5:
            return [(i, -1, T[i]['hi'] + tick(T[i]['hi']), '量縮假突破後帶量跌回 VWAP')]
    return []

def S_note13(b, T, c):
    """量序「手寫當沖筆記」NOTE-L/S（photo-strategy-catalog.js）：09:00–09:13 決定是否出手。
    開盤價上下 0.6% 內來回、開平盤整 → 不做；09:13 站上開盤價且曾離開 0.6% 帶 → 多，停損開盤價下 1%；
    跌破開盤價 → 空，停損開盤價上 1%。筆記沒有可復現績效，這裡只是把它變成可測的假說。"""
    o = b[0]['o']; pre = [x for x in b if x['m'] < 13]
    if len(pre) < 3: return []
    if max(x['h'] for x in pre) <= o * 1.006 and min(x['l'] for x in pre) >= o * 0.994: return []
    i = len(pre) - 1; cl = pre[-1]['c']
    if cl > o: return [(i, 1, o * 0.99, '開盤 13 分鐘站上開盤價（量序筆記 NOTE-L）')]
    if cl < o: return [(i, -1, o * 1.01, '開盤 13 分鐘跌破開盤價（量序筆記 NOTE-S）')]
    return []

def S_squeeze(b, T, c, min_abs=0):
    """演練心得 L7（12/08 第 2、4 局）：09:30～12:30，前 15 分鐘窄幅（寬 ≤0.35 日 ATR）且量縮（平均單根量 < 當天到此的平均），
    然後一根 ≥2 倍量收在箱頂上、且在 VWAP 上 → 多；鏡像（箱底下、VWAP 下）→ 空。停損放箱子另一邊外一檔。
    min_abs：L11 絕對量門檻（前 30 分鐘成交股數），量太稀的不做。"""
    atr = c['f']['atr']; n = max(3, 15 // c['iv']); n30 = max(6, 30 // c['iv'])
    for i in range(n, len(b)):
        x = b[i]
        if x['m'] < 30 or x['m'] > 210: continue
        w = b[i - n:i]; hi = max(y['h'] for y in w); lo = min(y['l'] for y in w)
        if hi - lo > 0.35 * atr: continue
        day_avg = sum(y['v'] for y in b[:i]) / i
        if sum(y['v'] for y in w) / n >= day_avg: continue
        if min_abs and sum(y['v'] for y in b[max(0, i - n30):i]) < min_abs: continue
        if T[i]['bar_rel'] < 2: continue
        if x['c'] > hi and x['c'] > T[i]['vwap']: return [(i, 1, lo - tick(lo), '量縮窄幅後帶量突破')]
        if x['c'] < lo and x['c'] < T[i]['vwap']: return [(i, -1, hi + tick(hi), '量縮窄幅後帶量跌破')]
    return []

def S_squeeze_liq(b, T, c):
    """L7＋L11：同 squeeze，但前 30 分鐘成交要 ≥300 張（量太稀的倍數沒意義）。"""
    return S_squeeze(b, T, c, min_abs=300_000)

def S_retest(b, T, c):
    """演練心得 L10（12/08 第 3、5 局，追爆量破底兩次失敗）：跌破當日低（至少 30 分鐘前形成）那根不追，
    等反彈回到跌破點 ±0.15 ATR 內、又收黑跌回跌破點下且在 VWAP 下 → 空，停損反彈高點外；突破當日高的鏡像 → 多。10:00～12:30。"""
    atr = c['f']['atr']; n30 = max(6, 30 // c['iv'])
    lvl_dn = lvl_up = None; brk_dn = brk_up = None; reb_hi = -1e18; reb_lo = 1e18
    for i in range(n30, len(b)):
        x = b[i]
        if x['m'] > 210: break
        old = b[:i - n30 + 1]; olo = min(y['l'] for y in old); ohi = max(y['h'] for y in old)
        if brk_dn is None and x['m'] >= 45 and x['c'] < olo and min(y['l'] for y in b[i - n30 + 1:i]) >= olo:
            brk_dn, lvl_dn, reb_hi = i, olo, x['h']
        if brk_up is None and x['m'] >= 45 and x['c'] > ohi and max(y['h'] for y in b[i - n30 + 1:i]) <= ohi:
            brk_up, lvl_up, reb_lo = i, ohi, x['l']
        if brk_dn is not None and brk_dn >= 0 and i > brk_dn:
            reb_hi = max(reb_hi, x['h'])
            if reb_hi > lvl_dn + 0.3 * atr: brk_dn = -1  # 反彈太多＝跌破失敗，取消
            elif x['m'] >= 60 and reb_hi >= lvl_dn - 0.15 * atr and x['c'] < x['o'] and x['c'] < lvl_dn and x['c'] < T[i]['vwap'] and i - brk_dn >= 2:
                return [(i, -1, reb_hi + tick(reb_hi), '跌破當日低後回測失敗')]
        if brk_up is not None and brk_up >= 0 and i > brk_up:
            reb_lo = min(reb_lo, x['l'])
            if reb_lo < lvl_up - 0.3 * atr: brk_up = -1
            elif x['m'] >= 60 and reb_lo <= lvl_up + 0.15 * atr and x['c'] > x['o'] and x['c'] > lvl_up and x['c'] > T[i]['vwap'] and i - brk_up >= 2:
                return [(i, 1, reb_lo - tick(reb_lo), '突破當日高後回測守住')]
    return []

def S_lhbreak(b, T, c):
    """演練心得 L15（12/11 第 5 局）：下降結構才空——最近 15 分鐘高點 < 再前 15 分鐘高點（高點遞降），
    且一根 ≥2 倍量收破當日低、在 VWAP 下 → 空，停損最近 15 分鐘高點外；鏡像（低點墊高＋帶量過當日高＋VWAP 上）→ 多。
    09:20～12:30。L4：離漲跌停不到 1R（停損距離至少 0.45 日 ATR）不做。"""
    atr = c['f']['atr']; pc = c['f']['prev_close']; n = max(3, 15 // c['iv'])
    dn_lim = pc * 0.9; up_lim = pc * 1.1
    for i in range(2 * n, len(b)):
        x = b[i]
        if x['m'] < 20 or x['m'] > 210: continue
        if T[i]['bar_rel'] < 2: continue
        w1 = b[i - n:i]; w0 = b[i - 2 * n:i - n]
        dlo = min(y['l'] for y in b[:i]); dhi = max(y['h'] for y in b[:i])
        h1 = max(y['h'] for y in w1); h0 = max(y['h'] for y in w0)
        l1 = min(y['l'] for y in w1); l0 = min(y['l'] for y in w0)
        if x['c'] < dlo and x['c'] < T[i]['vwap'] and h1 < h0:
            stop = h1 + tick(h1); risk = max(stop - x['c'], 0.45 * atr)
            if x['c'] - dn_lim >= risk: return [(i, -1, stop, '高點遞降＋帶量破底')]
        if x['c'] > dhi and x['c'] > T[i]['vwap'] and l1 > l0:
            stop = l1 - tick(l1); risk = max(x['c'] - stop, 0.45 * atr)
            if up_lim - x['c'] >= risk: return [(i, 1, stop, '低點墊高＋帶量過高')]
    return []

def S_confirm2(b, T, c, gap_only=False):
    """演練心得 L21（12/10 第 4、6 局；PR #111）：跌破（突破）至少 20 分鐘前形成的當日低（高），破點那根 ≥1.5 倍量，
    但不追第一根；接著兩根都收在破點外、且在 VWAP 同側才進。停損 VWAP 外一檔（run_trade 會補到 ≥0.45 ATR）。09:30～12:30。
    gap_only：L22 只做開高 ≥3% 後走弱的空單（第 3、6 局）。"""
    pc = c['f']['prev_close']; n20 = max(4, 20 // c['iv'])
    if gap_only and (b[0]['o'] / pc - 1) * 100 < 3: return []
    pend = None
    for i in range(n20, len(b)):
        x = b[i]
        if x['m'] > 210: break
        if pend is not None:
            k, d, lvl = pend
            if (x['c'] - lvl) * d <= 0 or (x['c'] - T[i]['vwap']) * d <= 0: pend = None
            elif i - k == 2:
                v = T[i]['vwap']; return [(i, d, v - d * tick(v), '破點後連兩根收在外側')]
            continue
        if x['m'] < 30: continue
        old = b[:i - n20 + 1]; olo = min(y['l'] for y in old); ohi = max(y['h'] for y in old)
        if T[i]['bar_rel'] >= 1.5 and x['c'] < olo and x['c'] < T[i]['vwap']: pend = (i, -1, olo)
        elif not gap_only and T[i]['bar_rel'] >= 1.5 and x['c'] > ohi and x['c'] > T[i]['vwap']: pend = (i, 1, ohi)
    return []

def S_gapfade2(b, T, c):
    """L22：開高 ≥3% 後在 VWAP 下二次破低（確認兩根）→ 空。"""
    return S_confirm2(b, T, c, gap_only=True)

def S_gapclose(b, T, c, both=False):
    """演練心得 L26（12/14 第 5、6 局）：開高 ≥2.5% 後走弱，在 VWAP 下以 ≥1.5 倍量收破昨收（缺口回補完），
    接著兩根都收在昨收下、VWAP 下才空；停損 VWAP 外一檔（run_trade 補到 ≥0.45 ATR）。09:20～12:30。
    L28：空單往跌停方向只要求離跌停 ≥1R。both：鏡像（開低 ≥2.5% 後帶量站回昨收、VWAP 上做多，離漲停 ≥2R）。"""
    pc = c['f']['prev_close']; atr = c['f']['atr']; g = (b[0]['o'] / pc - 1) * 100
    if g >= 2.5: d = -1
    elif both and g <= -2.5: d = 1
    else: return []
    pend = None
    for i in range(1, len(b)):
        x = b[i]
        if x['m'] > 210: break
        if pend is not None:
            if (x['c'] - pc) * d <= 0 or (x['c'] - T[i]['vwap']) * d <= 0: pend = None
            elif i - pend == 2:
                v = T[i]['vwap']; risk = max(abs(x['c'] - v), 0.45 * atr)
                room = (x['c'] - pc * 0.9) if d < 0 else (pc * 1.1 - x['c'])
                if room >= risk * (1 if d < 0 else 2): return [(i, d, v - d * tick(v), '開高走低帶量破昨收＋兩根確認' if d < 0 else '開低走高帶量站回昨收＋兩根確認')]
                return []
            continue
        if x['m'] < 20: continue
        if all((y['c'] - pc) * d < 0 for y in b[:i]) and T[i]['bar_rel'] >= 1.5 and (x['c'] - pc) * d > 0 and (x['c'] - T[i]['vwap']) * d > 0:
            pend = i
        elif any((y['c'] - pc) * d >= 0 for y in b[:i]):
            return []
    return []

def S_gapclose2(b, T, c):
    """L26 鏡像也做。"""
    return S_gapclose(b, T, c, both=True)

def S_gapdown_or(b, T, c, both=False):
    """演練心得 L30（12/15 盤中紙上 2618）：開低 ≥2% 後一直在 VWAP 下，15 分後收破開盤區間低、
    且連兩根收在區間低下與 VWAP 下才空（不要求放量）；停損開盤區間低與 VWAP 較高者外一檔（run_trade 補到 ≥0.45 ATR）。09:15～10:30。
    both：鏡像（開高 ≥2% 一直在 VWAP 上、連兩根收在開盤區間高上 → 多）。"""
    gap = (b[0]['o'] / c['f']['prev_close'] - 1) * 100
    d = -1 if gap <= -2 else (1 if (both and gap >= 2) else 0)
    if not d: return []
    OR = [x for x in b if x['m'] < 15]
    if len(OR) < 2: return []
    lvl = min(x['l'] for x in OR) if d < 0 else max(x['h'] for x in OR)
    cnt = 0
    for i, x in enumerate(b):
        if x['m'] < 15: continue
        if x['m'] > 90: break
        if (x['c'] - lvl) * d > 0 and (x['c'] - T[i]['vwap']) * d > 0:
            cnt += 1
            if cnt == 2:
                ref = max(lvl, T[i]['vwap']) if d < 0 else min(lvl, T[i]['vwap'])
                return [(i, d, ref - d * tick(ref), '開低走低破開盤區間連兩根' if d < 0 else '開高走高過開盤區間連兩根')]
        else:
            cnt = 0
    return []

def S_gapdown_or2(b, T, c):
    return S_gapdown_or(b, T, c, both=True)

STRATS = dict(learn1=S_learn1, note13=S_note13, orb=S_orb, vwap=S_vwap, gapgo=S_gapgo, gapfade=S_gapfade, box=S_box, fakeout=S_fakeout,
              pullback=S_pullback, flush=S_flush, late=S_late, squeeze=S_squeeze, squeeze_liq=S_squeeze_liq, retest=S_retest, lhbreak=S_lhbreak,
              confirm2=S_confirm2, gapfade2=S_gapfade2, gapclose=S_gapclose, gapclose2=S_gapclose2, gapdown_or=S_gapdown_or, gapdown_or2=S_gapdown_or2)
NAMES = dict(learn1='演練心得1：量縮假突破反向', note13='量序筆記：開盤 13 分鐘多空', orb='開盤區間突破', vwap='VWAP 回測', gapgo='跳空續攻', gapfade='跳空回補／收復', box='盤中箱型突破',
             fakeout='假突破反手', pullback='強勢股第一次拉回', flush='開盤急殺反彈', late='尾盤強勢', squeeze='演練心得 L7：量縮窄幅後帶量突破', squeeze_liq='L7＋L11：同上但前 30 分成交 ≥300 張', retest='演練心得 L10：破底／過高後回測再進', lhbreak='演練心得 L15：高點遞降＋帶量破底（鏡像）', confirm2='演練心得 L21：破點後連兩根確認才進', gapfade2='演練心得 L22：開高走低二次破低空', gapclose='演練心得 L26：開高走低帶量破昨收兩根確認空', gapclose2='L26＋鏡像（開低走高站回昨收做多）', gapdown_or='演練心得 L30：開低 ≥2% 破開盤區間低連兩根空（不要求放量）', gapdown_or2='L30＋鏡像', random='隨機對照組')

# ============================================================ 執行
def run_trade(b, T, sig, f, cfg):
    i, d, stop, why = sig
    if i + 1 >= len(b): return None
    eb = b[i + 1]; sl = cfg['slip']
    entry = rt(eb['o'] + d * sl * tick(eb['o']), d > 0)
    min_dist = max(cfg['min_stop_atr'] * f['atr'], cfg['min_stop_ticks'] * tick(entry))
    if (entry - stop) * d < min_dist: stop = entry - d * min_dist
    stop = rt(stop, d < 0); risk = (entry - stop) * d
    if risk <= 0: return None
    eff = risk * cfg['eff_mult'] + entry * (2 * FEE * cfg['disc'] + TAX)
    lots = int(cfg['equity'] * cfg['risk_pct'] / eff // 1000)
    recent = sum(x['v'] for x in b if b[i]['m'] - 30 < x['m'] <= b[i]['m'])
    lots = min(lots, int(cfg['equity'] // (entry * 1000)), int(recent * cfg['bar_vol_pct'] // 1000))
    if lots < 1: return {'skip': 1}
    sh = lots * 1000; tg = entry + d * risk * cfg['rr']; flat = mins('2000-01-01T' + cfg['flat'])
    hit1r = False; stalled_ok = False
    # L12／L17 出場選項（12/13 加）：fail_back＝收盤回到訊號價另一邊（突破點被收回）就出；
    # stall＝進場後 N 分鐘內最大有利 <0.5R 就出（同 stall_min，算法用前一根為止）；be＝(觸發R, 'tight'|'cost')：賺到觸發 R 後停損移到進場價（tight）或進場價扣來回成本外（cost）
    lvl = b[i]['c']; mfe = 0.0
    cost_px = entry * (2 * FEE * cfg['disc'] + TAX)
    for j in range(i + 1, len(b)):
        x = b[j]
        if j > i + 1:
            px = b[j - 1]
            mfe = max(mfe, ((px['h'] - entry) if d > 0 else (entry - px['l'])) / risk)
            be = cfg.get('be')
            if be and mfe >= be[0]:
                ns = rt(entry + d * (tick(entry) if be[1] == 'tight' else cost_px + tick(entry)), d < 0)
                if (ns - stop) * d > 0: stop = ns
            if cfg.get('fail_back') and (px['c'] - lvl) * d < -cfg.get('fail_back_atr', 0) * f['atr'] and j - 1 > i + 1 and (not cfg.get('fail_back_vol') or T[j - 1]['bar_rel'] >= cfg['fail_back_vol']):
                ex, rs = rt(x['o'] - d * sl * tick(x['o']), d < 0), '突破點被收回'; break
            if cfg.get('stall') and (b[j - 1]['m'] - b[i + 1]['m']) >= cfg['stall'] and mfe < 0.5:
                ex, rs = rt(x['o'] - d * sl * tick(x['o']), d < 0), '沒延伸'; break
        if cfg.get('trail') == 'vwap' and j > i + 1:
            # 先賺到 1R 後，停損跟著 VWAP 走（只往有利方向移），讓趨勢日的單抱久一點
            if not hit1r and ((b[j - 1]['h'] - entry) * d >= risk if d > 0 else (entry - b[j - 1]['l']) >= risk): hit1r = True
            if hit1r:
                v = T[j - 1]['vwap']; ns = rt(v - d * tick(v), d < 0)
                if (ns - stop) * d > 0: stop = ns
        if x['m'] >= flat or j == len(b) - 1:
            ex, rs = rt(x['c'] - d * sl * tick(x['c']), d < 0), '收盤前平倉'; break
        if cfg.get('stall_min') and x['m'] - eb['m'] >= cfg['stall_min'] and not stalled_ok:
            # L12：進場後 stall_min 分鐘內最大有利幅度沒到 0.5R＝沒延伸，這根開盤出場
            if max(((y['h'] - entry) if d > 0 else (entry - y['l'])) for y in b[i + 1:j]) < 0.5 * risk:
                ex, rs = rt(x['o'] - d * sl * tick(x['o']), d < 0), '沒延伸出場'; break
            stalled_ok = True
        if (x['l'] <= stop) if d > 0 else (x['h'] >= stop):
            p = min(stop, x['o']) if d > 0 else max(stop, x['o']); ex, rs = rt(p - d * sl * tick(p), d < 0), '停損'; break
        if (x['h'] >= tg + tick(tg)) if d > 0 else (x['l'] <= tg - tick(tg)):
            ex, rs = rt(tg, d < 0), '停利'; break
    buy, sell = (entry, ex) if d > 0 else (ex, entry)
    cost = fee(buy * sh, cfg['disc']) + fee(sell * sh, cfg['disc']) + sell * sh * TAX
    net = (sell - buy) * sh - cost
    return dict(dir=d, why=why, ei=i + 1, xi=j, et=eb['t'], xt=b[j]['t'], entry=entry, exit=ex, stop=stop, lots=lots,
                net=round(net), gross=round((sell - buy) * sh), cost=round(cost), R=net / (risk * sh), exit_reason=rs,
                risk_amt=round(risk * sh * cfg['eff_mult']))

def prepare(data, days):
    """每天：篩選名單、各股 tape、大盤燈（含寬度）。"""
    idx = data.get('^TWII') or data.get('TWII')
    P = {}
    for day in days:
        cands = [r for r in screen(data, day) if r['ok']]
        if not cands: continue
        S = {}
        for r in cands:
            b = data[r['sym']]['days'].get(day) or []  # 1 分 K 有缺天（Yahoo 只留約 30 天）
            if len(b) < 30: continue
            f = daily_features(data[r['sym']]['daily'], day); S[r['sym']] = (b, tape(b, f), f, r)
        # 寬度：候選股中收盤在 VWAP 上的比例（同一分鐘）
        cnt = collections.Counter(); tot = collections.Counter()
        for b, T, f, r in S.values():
            for x, t in zip(b, T): tot[x['m']] += 1; cnt[x['m']] += x['c'] > t['vwap']
        breadth = {m: cnt[m] / tot[m] for m in tot if tot[m] >= 5}
        ib = idx['days'].get(day) if idx else None; ms = {}; iret = {}
        if ib:
            ipc = daily_features(idx['daily'], day); pc = ipc['prev_close'] if ipc else ib[0]['o']
            ib = [dict(x, pc=pc) for x in ib]; ms = market_state(ib, breadth)
            iret = {x['m']: (x['c'] / pc - 1) * 100 for x in ib}
        P[day] = dict(stocks=S, ms=ms, idx_ret=iret, breadth=breadth, n_cand=len(cands))
    return P

def ms_at(ms, m):
    if not ms: return 0
    ks = [k for k in ms if k <= m]
    return ms[max(ks)] if ks else 0

def backtest(P, strat, cfg, mkt_filter=False, longs_only=False, seed=0):
    rng = random.Random(seed); trades = []
    for day in sorted(P):
        D = P[day]; cands = []
        for sym, (b, T, f, r) in sorted(D['stocks'].items()):
            ctx = dict(f=f, rng=rng, idx_ret=D['idx_ret'], iv=max(1, b[1]['m'] - b[0]['m']) if len(b) > 1 else 1)
            for sig in STRATS.get(strat, S_random)(b, T, ctx):
                if longs_only and sig[1] < 0: continue
                if mkt_filter:
                    s = ms_at(D['ms'], b[sig[0]]['m'])
                    if s != sig[1]: continue   # 只在大盤同方向時做
                t = run_trade(b, T, sig, f, cfg)
                if t and 'skip' not in t:
                    t.update(day=day, sym=sym, mstate=ms_at(D['ms'], b[sig[0]]['m']), gap=round((b[0]['o'] / f['prev_close'] - 1) * 100, 2),
                             score=r['score'], strat=strat); cands.append(t)
        if strat == 'random': rng.shuffle(cands)
        cands.sort(key=lambda t: t['et']); taken = []
        for t in cands:
            if len(taken) >= cfg['max_trades_day']: continue
            if sum(x['net'] for x in taken if x['xt'] <= t['et']) <= -cfg['equity'] * cfg['day_stop']: continue
            open_risk = sum(x['risk_amt'] for x in taken if x['xt'] > t['et'])
            if open_risk + t['risk_amt'] > cfg['equity'] * cfg['max_open_risk']: continue
            if any(x['sym'] == t['sym'] for x in taken): continue
            taken.append(t)
        trades += taken
    return trades

def summ(tr):
    if not tr: return dict(n=0)
    R = [t['R'] for t in tr]; net = [t['net'] for t in tr]; w = [x for x in net if x > 0]; l = [x for x in net if x <= 0]
    return dict(n=len(tr), win=round(len(w) / len(tr) * 100, 1), avgR=round(st.mean(R), 3), sumR=round(sum(R), 1),
                PF=round(sum(w) / -sum(l), 2) if l and sum(l) < 0 else None,
                payoff=round(st.mean(w) / -st.mean(l), 2) if w and l and st.mean(l) < 0 else None,
                net=sum(net), cost=sum(t['cost'] for t in tr))

PLAYBOOK = [
    ('大盤燈', '加權指數在開盤價與昨收之上、15 分 EMA 往上、候選股站上 VWAP 比例 ≥55% → 只做多；相反 → 只做空（需先賣資格）；其他 → 震盪，不開新倉或部位減半'),
    ('開盤區間突破', '9:15 後收盤站上前 15 分高點、量比 ≥1.2、單根量 ≥1.5 倍 → 多；停損區間低點（至少 0.5 日 ATR）'),
    ('盤中箱型突破', '10:00～12:30，前 30 分鐘箱寬 ≤0.5 日 ATR，單根量 ≥2 倍突破 → 順勢；停損箱底'),
    ('假突破反手', '突破開盤區間高點 5 分鐘內跌回區間且在 VWAP 下 → 空（反之多）；停損當日高點'),
    ('跳空續攻', '開高 2～7%、前 5 分守住開盤價、站上前 5 分高點與 VWAP → 多；停損前 5 分低點'),
    ('不做', '大盤燈反向、11:00 後的新突破、尾盤追高、停損不到 0.5 日 ATR 的單、日波動 <3% 的股票'),
]

def plan(data, day, names):
    rows = screen(data, day); ok = [r for r in rows if r['ok']]
    L = [f'# {day} 當沖計畫（研究與模擬用，不是下單指示）', '',
         f'全市場資料 {len(rows)} 檔，符合當沖條件 {len(ok)} 檔（股價 20～1500、前日成交值 ≥5 億、20 日均值 ≥10 億、日波動 2～10%、乖離 ≤20%、前日沒漲停、非處置股、前一交易日未被公布注意）。', '',
         '## 一、盤前名單（依分數排序，全部列出）', '', '| # | 代號 | 名稱 | 分數 | 日波動% | 20日均值(億) | 近5日% | 乖離% |', '|---|---|---|---|---|---|---|---|']
    for k, r in enumerate(ok, 1):
        L.append(f"| {k} | {r['sym']} | {names.get(r['sym'], '')} | {r['score']} | {r['atr_pct']:.2f} | {r['avg_value20'] / 1e8:.1f} | {r['ret5']:+.1f} | {r['bias20']:+.1f} |")
    L += ['', '## 二、盤中看什麼', ''] + [f'- **{a}**：{b}' for a, b in PLAYBOOK]
    L += ['', '## 三、風控（照短期交易企劃）', '', '- 單筆風險本金 0.5%（有效風險＝停損距離×1.3）、同時持倉 1.5%、日虧 2% 停手、每檔一天一次。',
          '- 成本：手續費 0.1425%×折扣＋當沖證交稅 0.15%；停損越近，成本占 R 越大。',
          '- 回放結論：所有手法扣完成本後平均仍為負 R，只有「大盤同向＋停損放寬」最接近打平。真錢當沖前要先在演練台累積正的期望值。']
    return '\n'.join(L)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--data', required=True); ap.add_argument('--disc', type=float, default=0.3)
    ap.add_argument('--seeds', type=int, default=100); ap.add_argument('--split', default=None, help='樣本外起日')
    ap.add_argument('--out', default=None); ap.add_argument('--screen-day', default=None)
    ap.add_argument('--plan', default=None, help='產生某一天的當沖計畫（盤前名單＋大盤燈規則＋可用手法）')
    ap.add_argument('--names', default=None, help='universe.json（代號→名稱）')
    a = ap.parse_args()
    data = load_folder(a.data)
    if '^TWII' not in data and 'TWII' in data: data['^TWII'] = data.pop('TWII')
    days = sorted({k for s, d in data.items() if not s.startswith('^') for k in d['days']})
    if a.plan:
        names = {u['sym']: u['name'] for u in json.load(open(a.names))} if a.names else {}
        print(plan(data, a.plan, names)); return
    if a.screen_day:
        rows = screen(data, a.screen_day); ok = [r for r in rows if r['ok']]
        print(f'{a.screen_day} 全市場 {len(rows)} 檔，符合當沖條件 {len(ok)} 檔'); [print(r['sym'], r['score'], round(r['atr_pct'], 2), round(r['avg_value20'] / 1e8, 1), '億') for r in ok[:30]]
        return
    cfg = dict(CFG, disc=a.disc)
    P = prepare(data, days[1:])
    print(f'資料 {len(P)} 天；每天符合條件候選平均 {st.mean(D["n_cand"] for D in P.values()):.0f} 檔；手續費折扣 {a.disc}')
    res = {}
    periods = {'全期': sorted(P)}
    if a.split: periods = {'樣本內': [d for d in sorted(P) if d < a.split], '樣本外': [d for d in sorted(P) if d >= a.split]}
    for pname, ds in periods.items():
        PP = {d: P[d] for d in ds}
        rnd = [summ(backtest(PP, 'random', cfg, seed=s)) for s in range(a.seeds)]
        rR = sorted(x['avgR'] for x in rnd if x['n'])
        res[pname] = {'random': dict(n=st.median(x['n'] for x in rnd), avgR_p50=rR[len(rR) // 2], avgR_p95=rR[int(len(rR) * .95)])}
        print(f'\n== {pname}（{ds[0]}～{ds[-1]}，{len(ds)} 天）隨機對照組 平均R 中位數 {rR[len(rR)//2]:+.3f}（95% 分位 {rR[int(len(rR)*.95)]:+.3f}）')
        for s in STRATS:
            for mf in (False, True):
                tr = backtest(PP, s, cfg, mkt_filter=mf); sm = summ(tr)
                L = summ([t for t in tr if t['dir'] > 0]); S = summ([t for t in tr if t['dir'] < 0])
                beat = round(sum(1 for x in rR if x < sm.get('avgR', -9)) / len(rR) * 100) if sm['n'] else None
                key = s + ('+大盤燈' if mf else '')
                res[pname][key] = dict(all=sm, long=L, short=S, beats_random=beat)
                print(f"{NAMES[s] + ('＋大盤燈' if mf else ''):16s} n={sm['n']:4d} 勝率={sm.get('win', 0):5.1f}% 平均R={sm.get('avgR', 0):+.3f} PF={sm.get('PF')} "
                      f"多 {L['n']}筆 {L.get('avgR', 0):+.3f}／空 {S['n']}筆 {S.get('avgR', 0):+.3f} 贏過隨機 {beat}%")
    if a.out: json.dump(res, open(a.out, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
