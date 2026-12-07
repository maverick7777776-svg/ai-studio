#!/usr/bin/env python3
"""雙帳戶篩選漏斗（漂價廳）：用證交所全市場日收盤（MI_INDEX）＋OpenAPI 基本資料，層層篩出長期／短期研究候選。
用法：python3 tools/finance/screen.py  （先跑 .cache/screen/fetch-mi.py 抓一年日資料）
輸出：.cache/screen/funnel.json（每檔通過/淘汰在哪一層、原因）
紅線：只產生研究候選與篩選理由，不是買賣建議，不下單。只含上市股（上櫃 TPEx 尚未支援）。"""
import json, os, glob, math, statistics as st
C = os.path.join(os.path.dirname(__file__), '..', '..', '.cache', 'screen')
J = lambda f: json.load(open(os.path.join(C, f)))
days = []
for f in sorted(glob.glob(os.path.join(C, 'mi', '*.json'))):
    d = json.load(open(f))
    if d: days.append((os.path.basename(f)[:8], d))
DATE = days[-1][0]
prof = {r['公司代號']: r for r in J('t187ap03_L.json')}
val = {r['Code']: r for r in J('BWIBBU_ALL.json')}
rev = {r['公司代號']: r for r in J('t187ap05_L.json')}
opm = {r['公司代號']: r for r in J('t187ap17_L.json')}
punish = {r['Code'] for r in J('punish.json')}
notice = {r['Code'] for r in J('notice.json') if r.get('Code')}
exdiv = {r['Code']: r for r in J('TWT48U_ALL.json')}
marg = {r['股票代號'].strip(): r for r in J('MI_MARGN.json')}
IND = {'01':'水泥','02':'食品','03':'塑膠','04':'紡織','05':'電機機械','06':'電器電纜','08':'玻璃陶瓷','09':'造紙','10':'鋼鐵','11':'橡膠','12':'汽車','14':'建材營造','15':'航運','16':'觀光餐旅','17':'金融保險','18':'貿易百貨','20':'其他','21':'化學','22':'生技醫療','23':'油電燃氣','24':'半導體','25':'電腦週邊','26':'光電','27':'通信網路','28':'電子零組件','29':'電子通路','30':'資訊服務','31':'其他電子','35':'綠能環保','36':'數位雲端','37':'運動休閒','38':'居家生活'}
def num(x):
    try: return float(str(x).replace(',', '').replace('%', ''))
    except: return None

def series(code):
    out = []
    for d, m in days:
        r = m.get(code)
        if r and r[6] is not None and r[3] is not None:  # o,h,l,c 都有
            out.append(dict(d=d, v=(r[1] or 0) / 1000, val=r[2] or 0, o=r[3], h=r[4], l=r[5], c=r[6]))
    return out
ma = lambda xs, n: sum(xs[-n:]) / n if len(xs) >= n else None
def rsi(c, n=14):
    if len(c) < n + 1: return None
    g = l = 0
    for i in range(1, n + 1):
        d = c[i] - c[i - 1]; g += max(d, 0); l += max(-d, 0)
    g /= n; l /= n
    for i in range(n + 1, len(c)):
        d = c[i] - c[i - 1]; g = (g * (n - 1) + max(d, 0)) / n; l = (l * (n - 1) + max(-d, 0)) / n
    return 100 if l == 0 else 100 - 100 / (1 + g / l)
def atr(s, n=14):
    tr = [max(s[i]['h'] - s[i]['l'], abs(s[i]['h'] - s[i - 1]['c']), abs(s[i]['l'] - s[i - 1]['c'])) for i in range(1, len(s))]
    if len(tr) < n: return None
    a = sum(tr[:n]) / n
    for t in tr[n:]: a = (a * (n - 1) + t) / n
    return a

# 大盤：用全體上市股的寬度
rows = {}
for code, r in days[-1][1].items():
    if not (len(code) == 4 and code.isdigit() and code[0] != '0'): continue  # 普通股（排除 ETF、權證、特別股）
    s = series(code)
    if len(s) < 30: continue
    c = [x['c'] for x in s]
    p = prof.get(code, {})
    sh = num(p.get('已發行普通股數或TDR原股發行股數'))
    o = dict(code=code, name=r[0], n=len(s), close=c[-1], ind=IND.get(p.get('產業別'), p.get('產業別') or '?'),
        ma5=ma(c,5), ma20=ma(c,20), ma60=ma(c,60), ma120=ma(c,120), ma240=ma(c,240),
        val20=sum(x['val'] for x in s[-20:]) / min(20, len(s)) / 1e8, vol20=sum(x['v'] for x in s[-20:]) / min(20, len(s)),
        vol5=sum(x['v'] for x in s[-5:]) / 5, valToday=s[-1]['val'] / 1e8,
        ret5=c[-1]/c[-6]-1 if len(c)>5 else None, ret20=c[-1]/c[-21]-1 if len(c)>20 else None, ret60=c[-1]/c[-61]-1 if len(c)>60 else None,
        ret120=c[-1]/c[-121]-1 if len(c)>120 else None, ret240=c[-1]/c[-241]-1 if len(c)>240 else None,
        hi52=max(x['h'] for x in s[-245:]), lo52=min(x['l'] for x in s[-245:]), hi20=max(x['h'] for x in s[-20:]),
        rsi=rsi(c), atr=atr(s), mcap=(sh * c[-1] / 1e8) if sh else None,
        pe=num(val.get(code, {}).get('PEratio')), pb=num(val.get(code, {}).get('PBratio')), dy=num(val.get(code, {}).get('DividendYield')),
        revYoY=num(rev.get(code, {}).get('營業收入-去年同月增減(%)')), revCumYoY=num(rev.get(code, {}).get('累計營業收入-前期比較增減(%)')), revYM=rev.get(code, {}).get('資料年月'),
        opm=num(opm.get(code, {}).get('營業利益率(%)(營業利益)/(營業收入)')),
        punish=code in punish, notice=code in notice, exdiv=exdiv.get(code, {}).get('Date'))
    o['atrPct'] = o['atr'] / o['close'] * 100 if o['atr'] else None
    o['roe'] = o['pb'] / o['pe'] * 100 if o['pe'] and o['pb'] and o['pe'] > 0 else None
    o['bias20'] = (o['close'] / o['ma20'] - 1) * 100 if o['ma20'] else None
    o['bias60'] = (o['close'] / o['ma60'] - 1) * 100 if o['ma60'] else None
    m = marg.get(code)
    if m:
        bal, lim = num(m['融資今日餘額']), num(m['融資限額'])
        o['marginUse'] = bal / lim * 100 if bal is not None and lim else None
        o['marginChg'] = (num(m['融資今日餘額']) or 0) - (num(m['融資前日餘額']) or 0)
    rows[code] = o
U = list(rows.values())
breadth60 = sum(1 for o in U if o['ma60'] and o['close'] > o['ma60']) / len(U) * 100
breadth20 = sum(1 for o in U if o['ma20'] and o['close'] > o['ma20']) / len(U) * 100

def run(name, layers):
    alive = U[:]; log = []
    for title, fn in layers:
        keep, drop = [], []
        for o in alive:
            why = fn(o)
            (drop if why else keep).append((o, why))
        log.append(dict(layer=title, inN=len(alive), outN=len(keep), dropped=[dict(code=o['code'], name=o['name'], why=w) for o, w in drop]))
        alive = [o for o, _ in keep]
    return alive, log

f = lambda v, d=1: '—' if v is None else f'{v:.{d}f}'
LONG = [
  ('1 上市普通股、有 150 日以上交易資料', lambda o: None if o['n'] >= 150 else f"只有 {o['n']} 個交易日資料（上市未滿一年或停牌）"),
  ('2 規模：市值 ≥ 500 億（5000 萬帳戶單檔上限 750 萬，不到市值萬分之 1.5）', lambda o: None if (o['mcap'] or 0) >= 500 else f"市值 {f(o['mcap'],0)} 億"),
  ('3 流動性：20 日均成交值 ≥ 5 億（單檔 750 萬 ≤ 日均值 1.5%）', lambda o: None if o['val20'] >= 5 else f"20 日均值 {f(o['val20'])} 億"),
  ('4 交易規則：不在處置／注意清單', lambda o: '處置中' if o['punish'] else '注意股' if o['notice'] else None),
  ('5 獲利：近四季有賺（本益比為正）', lambda o: None if o['pe'] and o['pe'] > 0 else '本益比無（近四季虧損或無資料）'),
  ('6 品質：ROE（淨值比÷本益比推算）≥ 12%、最新季營益率 > 0', lambda o: None if (o['roe'] or 0) >= 12 and (o['opm'] or 0) > 0 else f"ROE≈{f(o['roe'])}%、營益率 {f(o['opm'])}%"),
  ('7 成長：今年累計營收年增 ≥ 0%', lambda o: None if (o['revCumYoY'] if o['revCumYoY'] is not None else -1) >= 0 else f"累計營收年增 {f(o['revCumYoY'])}%"),
  ('8 估值不過熱：本益比 ≤ 35（營收年增 > 25% 放寬到 45）', lambda o: None if o['pe'] <= (45 if (o['revCumYoY'] or 0) > 25 else 35) else f"本益比 {f(o['pe'])}"),
  ('9 長期趨勢：收盤 > 年線，季線 > 年線（多頭排列）', lambda o: None if (o['ma240'] or o['ma120']) and o['close'] > (o['ma240'] or o['ma120']) and o['ma60'] > (o['ma240'] or o['ma120']) else f"收 {o['close']}、季線 {f(o['ma60'])}、年線 {f(o['ma240'])}"),
  ('10 不追高：離季線乖離 ≤ 20%、日波動 ATR ≤ 4.5%', lambda o: None if (o['bias60'] or 99) <= 20 and (o['atrPct'] or 99) <= 4.5 else f"季線乖離 {f(o['bias60'])}%、ATR {f(o['atrPct'])}%"),
]
SHORT = [
  ('1 上市普通股、至少 60 日資料', lambda o: None if o['n'] >= 60 else f"只有 {o['n']} 日"),
  ('2 流動性：20 日均成交值 ≥ 10 億、昨日 ≥ 5 億（250 萬部位 ≤ 日均值 0.25%，滑價小）', lambda o: None if o['val20'] >= 10 and o['valToday'] >= 5 else f"20 日均值 {f(o['val20'])} 億、昨日 {f(o['valToday'])} 億"),
  ('3 價格 ≥ 30 元（升降單位相對小）', lambda o: None if o['close'] >= 30 else f"股價 {o['close']}"),
  ('4 交易規則：不在處置／注意清單、7 日內無除權息', lambda o: '處置中' if o['punish'] else '注意股' if o['notice'] else (f"除權息 {o['exdiv']}" if o['exdiv'] else None)),
  ('5 波動適中：ATR 2.5%–7%（夠走、又不會一天洗掉停損）', lambda o: None if o['atrPct'] and 2.5 <= o['atrPct'] <= 7 else f"ATR {f(o['atrPct'])}%"),
  ('6 短線趨勢：收 > 月線 > 季線、5 日線 > 月線', lambda o: None if o['ma60'] and o['close'] > o['ma20'] > o['ma60'] and o['ma5'] > o['ma20'] else f"收 {o['close']}／5日 {f(o['ma5'])}／月 {f(o['ma20'])}／季 {f(o['ma60'])}"),
  ('7 動能不過熱：RSI 55–78、月線乖離 ≤ 12%', lambda o: None if o['rsi'] and 55 <= o['rsi'] <= 78 and o['bias20'] <= 12 else f"RSI {f(o['rsi'])}、月線乖離 {f(o['bias20'])}%"),
  ('8 量能確認：5 日均量 ≥ 20 日均量', lambda o: None if o['vol5'] >= o['vol20'] else f"5 日量 / 20 日量 = {o['vol5']/o['vol20']:.2f}"),
  ('9 離 20 日高點 ≤ 6%（強勢整理或剛突破）', lambda o: None if o['close'] >= o['hi20'] * 0.94 else f"離 20 日高 {(o['close']/o['hi20']-1)*100:.1f}%"),
  ('10 籌碼：融資使用率 ≤ 25%（散戶槓桿不過熱）', lambda o: None if (o.get('marginUse') or 0) <= 25 else f"融資使用率 {f(o.get('marginUse'))}%"),
]
Lalive, Llog = run('long', LONG)
Salive, Slog = run('short', SHORT)
rank = lambda xs, k, rev=True: {o['code']: i / max(1, len(xs) - 1) for i, o in enumerate(sorted(xs, key=lambda o: (o[k] if o[k] is not None else -1e9), reverse=rev))}
def score(xs, ws):
    rs = {k: rank(xs, k, r) for k, (w, r) in ws.items()}
    for o in xs: o['score'] = round(100 - sum(w * rs[k][o['code']] for k, (w, r) in ws.items()) / sum(w for w, _ in ws.values()) * 100, 1)
    return sorted(xs, key=lambda o: -o['score'])
Lalive = score(Lalive, {'ret120': (3, True), 'roe': (2, True), 'revCumYoY': (2, True), 'atrPct': (1, False), 'dy': (1, True), 'pe': (1, False)})
Salive = score(Salive, {'ret20': (3, True), 'val20': (1, True), 'rsi': (1, True)})
json.dump(dict(date=DATE, days=len(days), universe=len(U), breadth20=breadth20, breadth60=breadth60,
               long=dict(log=Llog, pass_=Lalive), short=dict(log=Slog, pass_=Salive)), open(os.path.join(C, 'funnel.json'), 'w'), ensure_ascii=False, indent=1)
print('資料日', DATE, '交易日數', len(days), '樣本', len(U), f'寬度 月線上 {breadth20:.0f}% 季線上 {breadth60:.0f}%')
for nm, lg, al in (('長期', Llog, Lalive), ('短期', Slog, Salive)):
    print('==', nm); [print(f"  {x['layer']}: {x['inN']} → {x['outN']}") for x in lg]
    for o in al[:25]: print(f"   {o['code']} {o['name']} {o['ind']} 分{o['score']} 收{o['close']} 市值{f(o['mcap'],0)}億 值{f(o['val20'])}億 PE{f(o['pe'])} ROE{f(o['roe'])} 營收累{f(o['revCumYoY'])} 殖{f(o['dy'])} r20 {f((o['ret20'] or 0)*100)} r120 {f((o['ret120'] or 0)*100)} ATR{f(o['atrPct'])} RSI{f(o['rsi'])}")
