#!/usr/bin/env python3
"""盤中即時紙上當沖（只限台股；只模擬，不下單、不保證獲利）

Quan 2026-12-08：「每天開盤實時盯盤，以真實的大盤個股來進行操作買賣；先用量化篩選當沖個股；
跟著篩選後的個股做，不是跟著大盤」。這支程式是 Claude 自己練當沖用的紙上交易台：
看的是當下真的盤（Yahoo 1 分 K，約延遲 1～2 分），下的是紙上單，成交規則與 dtlab 回放一致，
所以盤中成績可以和回放、隨機對照組直接比較。

指令（狀態存在 --dir，預設 /mnt/project-files/ai-studio/finance/當沖資料/live/<日期>/）
  plan   --data <1m 資料夾> --names universe.json [--top 15]   盤前：量化篩選，存觀察名單與關鍵價
  look   [--sym 2330 ...] [--bars 6]                           盤中：抓即時 1 分 K，處理委託／停損停利，印盤面
  buy / short SYM --stop P [--target P] --why "..."            下紙上單：下一根 1 分 K 開盤成交＋滑 1 檔
  exit SYM --why "..."                                          市價出場（下一根開盤－滑 1 檔）
  stop SYM P                                                    移動停損（只能往有利方向）
  note "..."                                                     盤中筆記（讀盤想法、為什麼不做）
  report [--journal 演練日誌.jsonl]                             收盤：每筆 R、成本、和 200 次隨機進場比較，寫 report.md

成交規則（同 dtlab.run_trade）：委託後下一根 1 分 K 開盤＋滑 1 檔成交；停損碰到即出（跳空用開盤價）再滑 1 檔；
停利要穿過 1 檔；同一根同時碰停損與停利算停損；13:20 強制平倉。手續費 0.1425%（無折扣，Quan 12/07 實單）
＋現股當沖稅 0.15%。單筆風險本金 0.5%（有效風險＝停損距離×1.3＋來回成本），同時持倉風險 ≤1.5%，日虧 2% 停手，
股數 ≤ 進場前 30 分鐘成交量 10%，每檔一天一次。做空（先賣後買）照算但標「待核」：要先賣資格，量序也只算買進方向。
"""
import argparse, concurrent.futures as cf, datetime as dt, json, os, random, statistics as st, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dtlab as L
import fetch_intraday as FI

TZ = dt.timezone(dt.timedelta(hours=8))
ROOT = '/mnt/project-files/ai-studio/finance/當沖資料/live'
CFG = dict(L.CFG, disc=1.0)          # Quan 實單手續費不打折
MIS_DIR = ROOT
FLAT = 260                            # 13:20 = 第 260 分鐘


def now():
    return dt.datetime.now(TZ)


def sdir(a):
    return a.dir or os.path.join(ROOT, a.day)


def load(a):
    p = os.path.join(sdir(a), 'state.json')
    if not os.path.exists(p): sys.exit(f'沒有 {p}，先跑 plan')
    return json.load(open(p))


def save(a, S):
    os.makedirs(sdir(a), exist_ok=True)
    json.dump(S, open(os.path.join(sdir(a), 'state.json'), 'w'), ensure_ascii=False, indent=1)


def log(a, S, text):
    line = f"{now():%H:%M:%S} {text}"
    S.setdefault('log', []).append(line)
    with open(os.path.join(sdir(a), 'log.md'), 'a') as f: f.write('- ' + line + '\n')
    print(line)


# ------------------------------------------------------------ 即時資料
def fetch_today(sym, day):
    try:
        suf, r = FI.get(sym, '1m', '1d')
    except Exception:
        r = None
    q = r['indicators']['quote'][0] if r else None; out = []
    for i, t in enumerate((r or {}).get('timestamp') or []):
        if q['open'][i] is None or q['close'][i] is None: continue
        ts = dt.datetime.fromtimestamp(t, TZ)
        if ts.strftime('%Y-%m-%d') != day: continue
        m = (ts.hour - 9) * 60 + ts.minute
        if m < 0 or m > 270: continue
        out.append(dict(t=ts.strftime('%Y-%m-%dT%H:%M'), m=m, o=round(q['open'][i], 2), h=round(q['high'][i], 2),
                        l=round(q['low'][i], 2), c=round(q['close'][i], 2), v=q['volume'][i] or 0))
    # Yahoo 台股 1 分 K 延遲約 20 分鐘（12/14 實測：10:06 只到 09:46）→ 之後的分鐘用 mis_poll.py
    # 以證交所 MIS 即時報價組的 1 分 K 接上（Yahoo 有的分鐘以 Yahoo 為準，MIS 起始合成 K 在 Yahoo 有資料時丟掉）
    p = os.path.join(MIS_DIR, day, 'mis_1m', f'{sym}.json')
    if os.path.exists(p):
        try:
            mis = [dict(b) for b in json.load(open(p))]
        except Exception:
            mis = []
        last = out[-1]['m'] if out else -1
        out += [b for b in mis if b['m'] > last and not (out and b.get('seed'))]
    # Yahoo 最後一根常是還在形成中的分鐘：只用「已收完」的 K 棒，避免偷看
    cur = now(); cm = (cur.hour - 9) * 60 + cur.minute
    if cur.strftime('%Y-%m-%d') == day: out = [b for b in out if b['m'] < cm]
    return out


def fetch_all(syms, day):
    with cf.ThreadPoolExecutor(8) as ex:
        return dict(zip(syms, ex.map(lambda s: fetch_today(s, day), syms)))


# ------------------------------------------------------------ 盤前
def cmd_plan(a):
    data = L.load_folder(a.data)
    names = {u['sym']: u['name'] for u in json.load(open(a.names))} if a.names else {}
    rows = [r for r in L.screen(data, a.day) if r['ok']]
    watch = {}
    for r in rows[:a.top]:
        d = data[r['sym']]; prev = [k for k in sorted(d['days']) if k < a.day]
        pb = d['days'][prev[-1]] if prev else []
        pc = r['prev_close']
        watch[r['sym']] = dict(name=names.get(r['sym'], ''), score=r['score'], prev_close=pc, atr=r['atr'],
                               atr_pct=r['atr_pct'], avg_vol20=r['avg_vol20'], ret5=r['ret5'], bias20=r['bias20'],
                               prev_hi=max((b['h'] for b in pb), default=None), prev_lo=min((b['l'] for b in pb), default=None),
                               lim_up=L.rt(pc * 1.1, False), lim_dn=L.rt(pc * 0.9, True))
    S = dict(day=a.day, created=now().isoformat(), equity=CFG['equity'], watch=watch, orders=[], trades=[], log=[],
             screened=len(rows), rules='跟篩選個股做；大盤只當背景（Quan 12/08）')
    save(a, S)
    print(f'{a.day} 量化篩選符合 {len(rows)} 檔，觀察前 {len(watch)} 檔：')
    for s, w in watch.items():
        print(f"  {s} {w['name']:<6} 分數 {w['score']:>5}  昨收 {w['prev_close']:>8}  日ATR {w['atr_pct']:.1f}%  "
              f"昨高 {w['prev_hi']} 昨低 {w['prev_lo']}  漲停 {w['lim_up']} 跌停 {w['lim_dn']}")


# ------------------------------------------------------------ 成交與持倉管理
def size(S, w, entry, stop, d, bars_before):
    risk = (entry - stop) * d
    if risk <= 0: return 0, 'stop 方向錯'
    eff = risk * CFG['eff_mult'] + entry * (2 * L.FEE * CFG['disc'] + L.TAX)
    lots = int(S['equity'] * CFG['risk_pct'] / eff // 1000)
    m = bars_before[-1]['m'] if bars_before else 0
    recent = sum(x['v'] for x in bars_before if m - 30 < x['m'] <= m)
    lots = min(lots, int(S['equity'] // (entry * 1000)), int(recent * CFG['bar_vol_pct'] // 1000))
    return lots, ''


def realized(S):
    return sum(t['net'] for t in S['trades'] if t.get('status') == 'closed')


def open_risk(S):
    return sum(t['risk_amt'] for t in S['trades'] if t.get('status') == 'open')


def close_trade(t, px, reason, bar):
    d = t['dir']; sh = t['lots'] * 1000
    buy, sell = (t['entry'], px) if d > 0 else (px, t['entry'])
    cost = L.fee(buy * sh, CFG['disc']) + L.fee(sell * sh, CFG['disc']) + sell * sh * L.TAX
    net = (sell - buy) * sh - cost
    t.update(status='closed', exit=px, xt=bar['t'], exit_reason=reason, cost=round(cost), net=round(net),
             R=round(net / (t['risk0'] * sh), 3))


def process(a, S, B):
    """用新收完的 K 棒推進委託與持倉。每檔記住處理到哪一分鐘（seen），不重複處理。"""
    seen = S.setdefault('seen', {})
    for sym, bars in B.items():
        last = seen.get(sym, -1)
        for b in bars:
            if b['m'] <= last: continue
            # 1) 待成交委託：委託時間之後的第一根開盤成交
            for o in [o for o in S['orders'] if o['sym'] == sym and o['status'] == 'pending']:
                if b['m'] < o['fill_from']: continue
                w = S['watch'].get(sym, {}); d = o['dir']; sl = CFG['slip']
                if o['kind'] == 'entry':
                    entry = L.rt(b['o'] + d * sl * L.tick(b['o']), d > 0); stop = o['stop']
                    min_dist = max(CFG['min_stop_atr'] * w.get('atr', 0), CFG['min_stop_ticks'] * L.tick(entry))
                    widened = (entry - stop) * d < min_dist
                    if widened: stop = L.rt(entry - d * min_dist, d < 0)
                    lots, err = size(S, w, entry, stop, d, [x for x in bars if x['m'] < b['m']])
                    risk = (entry - stop) * d
                    if lots < 1 or risk <= 0:
                        why = '停損在成交價另一邊' if risk <= 0 else (err or '風險或流動性算出來不到 1 張')
                        o['status'] = 'rejected'; log(a, S, f'✗ {sym} 委託作廢：成交價 {entry}，停損 {stop}，{why}'); continue
                    ra = round(risk * lots * 1000 * CFG['eff_mult'])
                    if open_risk(S) + ra > S['equity'] * CFG['max_open_risk']:
                        o['status'] = 'rejected'; log(a, S, f'✗ {sym} 同時持倉風險超過 1.5%，不成交'); continue
                    tg = o.get('target') or entry + d * risk * CFG['rr']
                    t = dict(sym=sym, dir=d, et=b['t'], entry=entry, stop=stop, stop0=stop, target=tg, lots=lots,
                             risk0=risk, risk_amt=ra, why=o['why'], status='open', widened=widened, ei_m=b['m'])
                    S['trades'].append(t); o['status'] = 'filled'
                    log(a, S, f"✓ {'買進' if d > 0 else '放空(待核)'} {sym} {lots} 張 @{entry}（{b['t'][11:]}），停損 {stop}"
                              f"{'（太近，已放寬到最小停損）' if widened else ''}，目標 {tg:.2f}，風險 {ra:,} 元")
                else:  # 手動出場
                    for t in S['trades']:
                        if t['sym'] == sym and t['status'] == 'open':
                            px = L.rt(b['o'] - t['dir'] * sl * L.tick(b['o']), t['dir'] < 0)
                            close_trade(t, px, '手動出場：' + o['why'], b); o['status'] = 'filled'
                            log(a, S, f"⇠ 出場 {sym} @{px}，{t['R']:+.2f}R，淨 {t['net']:+,} 元")
            # 2) 持倉：停損、停利、13:20 平倉
            for t in S['trades']:
                if t['sym'] != sym or t['status'] != 'open' or b['m'] < t['ei_m']: continue
                d = t['dir']; sl = CFG['slip']
                if b['m'] >= FLAT:
                    px = L.rt(b['c'] - d * sl * L.tick(b['c']), d < 0); close_trade(t, px, '13:20 收盤前平倉', b)
                    log(a, S, f"⏱ 平倉 {sym} @{px}，{t['R']:+.2f}R，淨 {t['net']:+,} 元"); continue
                if (b['l'] <= t['stop']) if d > 0 else (b['h'] >= t['stop']):
                    p = min(t['stop'], b['o']) if d > 0 else max(t['stop'], b['o'])
                    px = L.rt(p - d * sl * L.tick(p), d < 0); close_trade(t, px, '停損', b)
                    log(a, S, f"✗ 停損 {sym} @{px}（{b['t'][11:]}），{t['R']:+.2f}R，淨 {t['net']:+,} 元"); continue
                tg = t['target']
                if (b['h'] >= tg + L.tick(tg)) if d > 0 else (b['l'] <= tg - L.tick(tg)):
                    px = L.rt(tg, d < 0); close_trade(t, px, '停利', b)
                    log(a, S, f"✓ 停利 {sym} @{px}（{b['t'][11:]}），{t['R']:+.2f}R，淨 {t['net']:+,} 元")
            seen[sym] = b['m']
    if realized(S) <= -S['equity'] * CFG['day_stop'] and not S.get('halted'):
        S['halted'] = True; log(a, S, '■ 日虧達 2%，今天停手，不再開新倉')


# ------------------------------------------------------------ 盤面
def snapshot(sym, w, bars):
    if not bars: return None
    pc = w['prev_close']; f = dict(avg_vol20=w['avg_vol20'])
    T = L.tape(bars, f); b = bars[-1]; t = T[-1]
    OR = [x for x in bars if x['m'] < 15]
    orh = max(x['h'] for x in OR) if OR else None; orl = min(x['l'] for x in OR) if OR else None
    o = bars[0]['o']
    n13 = ''
    b13 = [x for x in bars if x['m'] < 13]
    if b['m'] >= 13 and b13:  # 量序手寫當沖筆記 NOTE-L/S：09:13 前開盤價上下 0.6% 內來回 → 不做
        if max(x['h'] for x in b13) <= o * 1.006 and min(x['l'] for x in b13) >= o * 0.994: n13 = '開平盤整(筆記:不做)'
        else: n13 = '09:13站上開盤' if b13[-1]['c'] > o else '09:13跌破開盤'
    return dict(sym=sym, t=b['t'][11:], c=b['c'], chg=(b['c'] / pc - 1) * 100, o=o, gap=(o / pc - 1) * 100,
                vwap=t['vwap'], vs_vwap=(b['c'] / t['vwap'] - 1) * 100, vr=t['vol_ratio'], br=t['bar_rel'], clv=t['clv'],
                hi=t['hi'], lo=t['lo'], orh=orh, orl=orl, n13=n13, to_up=(w['lim_up'] / b['c'] - 1) * 100,
                atr_used=(t['hi'] - t['lo']) / w['atr'] if w['atr'] else 0)


def cmd_look(a):
    S = load(a); syms = a.sym or list(S['watch'])
    syms = list(dict.fromkeys(syms + [t['sym'] for t in S['trades'] if t['status'] == 'open']
                              + [o['sym'] for o in S['orders'] if o['status'] == 'pending']))
    B = fetch_all(syms, S['day'])
    process(a, S, B)
    print(f"\n{now():%H:%M:%S} 盤面（只用已收完的 1 分 K；大盤只當背景）")
    idx = fetch_today('^TWII', S['day'])
    if idx:
        ipc = S.get('idx_prev') or idx[0]['o']
        print(f"  [背景] 加權 {idx[-1]['c']:.0f}（開 {idx[0]['o']:.0f}，日內 {min(x['l'] for x in idx):.0f}～{max(x['h'] for x in idx):.0f}）")
    print('  代號    名稱    時間    價    漲跌%   開跳%  離VWAP%  量比  單根量 收盤位  日高    日低   開盤區間(15)   用掉ATR  離漲停%  13分筆記')
    for s in syms:
        w = S['watch'].get(s) or {}; sn = snapshot(s, w, B.get(s) or []) if w else None
        if not sn: print(f'  {s} 無資料'); continue
        orr = f"{sn['orl']}～{sn['orh']}" if sn['orh'] else '—'
        print(f"  {s:<7} {w.get('name', '')[:4]:<4} {sn['t']} {sn['c']:>7} {sn['chg']:+6.2f} {sn['gap']:+6.2f} {sn['vs_vwap']:+7.2f} "
              f"{sn['vr']:5.2f} {sn['br']:6.1f} {sn['clv']:+5.2f} {sn['hi']:>7} {sn['lo']:>7}  {orr:<14} {sn['atr_used']:5.2f}  {sn['to_up']:6.2f}  {sn['n13']}")
        if a.bars:
            for x in (B.get(s) or [])[-a.bars:]:
                print(f"      {x['t'][11:]} o{x['o']} h{x['h']} l{x['l']} c{x['c']} v{x['v'] // 1000}張")
    op = [t for t in S['trades'] if t['status'] == 'open']
    for t in op:
        last = (B.get(t['sym']) or [{}])[-1].get('c')
        ur = ((last - t['entry']) * t['dir'] / t['risk0']) if last else 0
        print(f"  持倉 {t['sym']} {'多' if t['dir'] > 0 else '空'} {t['lots']} 張 @{t['entry']} 停損 {t['stop']} 目標 {t['target']:.2f} 現 {last}（{ur:+.2f}R）")
    print(f"  已實現 {realized(S):+,} 元｜持倉風險 {open_risk(S):,} 元｜{'今日停手' if S.get('halted') else '可交易'}")
    save(a, S)


def cmd_order(a, d):
    S = load(a)
    if S.get('halted'): sys.exit('今天已停手（日虧 2%）')
    if a.sym not in S['watch']: sys.exit(f'{a.sym} 不在今天量化篩選的觀察名單，不做（跟篩選個股做）')
    if any(t['sym'] == a.sym for t in S['trades']): sys.exit(f'{a.sym} 今天做過了（每檔一天一次）')
    if not a.why: sys.exit('要寫 --why（個股訊號是什麼）')
    c = now(); fm = (c.hour - 9) * 60 + c.minute + 1    # 下一根（還沒開始的那分鐘）開盤成交
    S['orders'].append(dict(sym=a.sym, dir=d, kind='entry', stop=a.stop, target=a.target, why=a.why, at=c.isoformat(),
                            fill_from=fm, status='pending'))
    log(a, S, f"委託 {'買進' if d > 0 else '放空(待核)'} {a.sym} 停損 {a.stop} 目標 {a.target or '2R'}｜理由：{a.why}")
    save(a, S)


def cmd_exit(a):
    S = load(a); c = now()
    S['orders'].append(dict(sym=a.sym, dir=0, kind='exit', why=a.why or '', at=c.isoformat(),
                            fill_from=(c.hour - 9) * 60 + c.minute + 1, status='pending'))
    log(a, S, f'委託出場 {a.sym}｜{a.why}'); save(a, S)


def cmd_stop(a):
    S = load(a)
    for t in S['trades']:
        if t['sym'] == a.sym and t['status'] == 'open':
            if (a.price - t['stop']) * t['dir'] < 0: sys.exit('停損只能往有利方向移動')
            log(a, S, f"移動停損 {a.sym} {t['stop']} → {a.price}"); t['stop'] = a.price
    save(a, S)


def cmd_note(a):
    S = load(a); log(a, S, '📝 ' + a.text); save(a, S)


# ------------------------------------------------------------ 收盤
def random_compare(bars, w, t, n=200, seed=0):
    """同一檔同一天，隨機時間進場（方向同我），停損距離同我的初始停損距離，看我贏過幾成。"""
    f = dict(avg_vol20=w['avg_vol20'], atr=w['atr']); T = L.tape(bars, f); rng = random.Random(seed); rs = []
    cfg = dict(CFG, rr=(abs(t['target'] - t['entry']) / t['risk0']) if t['risk0'] else 2)
    for _ in range(n):
        i = rng.randrange(5, max(6, len(bars) - 40))
        e = bars[i]['c']; sig = (i, t['dir'], e - t['dir'] * t['risk0'], 'random')
        r = L.run_trade(bars, T, sig, f, cfg)
        if r and 'skip' not in r: rs.append(r['R'])
    if not rs: return None
    return dict(n=len(rs), mean=round(st.mean(rs), 3), beat=round(sum(1 for x in rs if x < t['R']) / len(rs), 2))


def cmd_report(a):
    S = load(a); syms = list(S['watch'])
    B = fetch_all(syms, S['day']); process(a, S, B)
    for t in S['trades']:
        if t['status'] == 'open':  # 資料沒到 13:20 就用最後一根平倉
            bars = B.get(t['sym']) or []
            if bars: close_trade(t, bars[-1]['c'], '收盤結算', bars[-1])
    L2 = [f"# {S['day']} 盤中即時紙上當沖（Claude 自己練習，只模擬）", '',
          f"量化篩選符合 {S['screened']} 檔，觀察 {len(S['watch'])} 檔。規則：{S['rules']}。手續費不打折＋當沖稅 0.15%。", '',
          '## 成交', '', '| 代號 | 方向 | 進 | 價 | 張 | 停損 | 出 | 價 | 原因 | R | 淨損益 | 隨機 200 次平均 R | 贏過隨機 | 理由 |',
          '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
    J = []
    for t in S['trades']:
        rc = random_compare(B.get(t['sym']) or [], S['watch'][t['sym']], t) if t['status'] == 'closed' else None
        t['random'] = rc
        L2.append(f"| {t['sym']} | {'多' if t['dir'] > 0 else '空(待核)'} | {t['et'][11:]} | {t['entry']} | {t['lots']} | {t['stop0']} | "
                  f"{t.get('xt', '')[11:]} | {t.get('exit')} | {t.get('exit_reason')} | {t.get('R', 0):+.2f} | {t.get('net', 0):+,} | "
                  f"{rc['mean'] if rc else '—'} | {f'{rc[chr(98)+chr(101)+chr(97)+chr(116)]:.0%}' if rc else '—'} | {t['why']} |")
        J.append(dict(mode='live', day=S['day'], sym=t['sym'], dir=t['dir'], entry=t['entry'], exit=t.get('exit'), et=t['et'],
                      xt=t.get('xt'), R=t.get('R'), net=t.get('net'), why=t['why'], exit_reason=t.get('exit_reason'),
                      random=rc))
    Rs = [t['R'] for t in S['trades'] if 'R' in t]
    L2 += ['', f"**合計**：{len(Rs)} 筆，總 {sum(Rs):+.2f}R，淨 {realized(S):+,} 元，勝 {sum(1 for r in Rs if r > 0)} 筆。" if Rs else '**今天沒有出手**（空手也是一種結果）。',
           '', '## 盤中紀錄', ''] + ['- ' + x for x in S.get('log', [])]
    L2 += ['', '## 沒做的篩選股收盤樣子（回頭看錯過什麼）', '', '| 代號 | 開跳% | 收漲跌% | 日內振幅(ATR) | 收在 VWAP 上? |', '|---|---|---|---|---|']
    for s in syms:
        if any(t['sym'] == s for t in S['trades']): continue
        sn = snapshot(s, S['watch'][s], B.get(s) or [])
        if sn: L2.append(f"| {s} | {sn['gap']:+.2f} | {sn['chg']:+.2f} | {sn['atr_used']:.2f} | {'是' if sn['vs_vwap'] > 0 else '否'} |")
    open(os.path.join(sdir(a), 'report.md'), 'w').write('\n'.join(L2) + '\n')
    if a.journal:
        with open(a.journal, 'a') as f:
            for j in J: f.write(json.dumps(j, ensure_ascii=False) + '\n')
    save(a, S); print('\n'.join(L2))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--day', default=now().strftime('%Y-%m-%d')); ap.add_argument('--dir')
    sp = ap.add_subparsers(dest='cmd', required=True)
    p = sp.add_parser('plan'); p.add_argument('--data', required=True); p.add_argument('--names'); p.add_argument('--top', type=int, default=15)
    p = sp.add_parser('look'); p.add_argument('--sym', nargs='*'); p.add_argument('--bars', type=int, default=0)
    for k in ('buy', 'short'):
        p = sp.add_parser(k); p.add_argument('sym'); p.add_argument('--stop', type=float, required=True)
        p.add_argument('--target', type=float); p.add_argument('--why', required=True)
    p = sp.add_parser('exit'); p.add_argument('sym'); p.add_argument('--why', default='')
    p = sp.add_parser('stop'); p.add_argument('sym'); p.add_argument('price', type=float)
    p = sp.add_parser('note'); p.add_argument('text')
    p = sp.add_parser('report'); p.add_argument('--journal')
    a = ap.parse_args()
    {'plan': cmd_plan, 'look': cmd_look, 'buy': lambda a: cmd_order(a, 1), 'short': lambda a: cmd_order(a, -1),
     'exit': cmd_exit, 'stop': cmd_stop, 'note': cmd_note, 'report': cmd_report}[a.cmd](a)


if __name__ == '__main__':
    main()
