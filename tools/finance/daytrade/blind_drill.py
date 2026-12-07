#!/usr/bin/env python3
"""盲測當沖演練機（給 Claude 自己練當沖用；研究與模擬，不下單）

一局＝隨機抽一檔「當天盤前量化篩選符合條件」的股票的一天，代號與日期蓋住，只看得到「當下以前」的盤面。
我（交易者）每次看盤面決定：買、賣（先賣後買）、平倉、或等待；每個動作都要寫理由。
成交、成本、風控與 dtlab 相同：下一分鐘開盤成交再滑 1 檔；停損碰到即出；手續費 0.1425%×折扣＋當沖稅 0.15%；
單筆風險本金 0.5%（有效風險＝停損距離×1.3）；13:20 強制平倉。結束才揭曉代號、日期，並和隨機對照組比。

指令（狀態存在 --state 檔）：
  new  --data 1m資料夾 [--day 日期] [--sym 代號] [--seed N] [--start 09:15]
  show [--n 20]                     看盤：最近 n 根 1 分 K、VWAP、量比、開盤區間、大盤、寬度、部位
  buy|short --stop 價 [--target 價] --why 理由     下一分鐘開盤進場（股數依風險自動算）
  flat --why 理由                    下一分鐘開盤平倉
  stop|target 價 --why 理由          改停損／停利
  wait 分鐘 [--above 價] [--below 價]   往前播；碰到提醒價、停損或停利會提早停
  end --lesson 心得                  收盤平倉、揭曉、寫進日誌（--journal JSONL）
"""
import argparse, json, os, random, statistics as st, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dtlab as L

def qd_check(entry, stop, target, sh, disc, d):
    """每筆進場都過量化平台（量序 workflow.calculateRisk，當沖池、稅 0.15%）。量序只算買進方向，空單標待核。"""
    if d < 0: return {'status': '待核', 'reason': '量序只算買進方向，先賣後買的成本與資格待核'}
    import subprocess
    tg = target or entry + (entry - stop) * 2
    inp = dict(trades=[dict(id='t', entry=entry, stop=stop, target=tg, shares=sh, liquidity=sh, budget=10_000_000)], capital=10_000_000,
               commission=0.001425 * disc)
    try:
        r = subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'qd_bridge.mjs')], input=json.dumps(inp),
                           capture_output=True, text=True, timeout=60)
        o = json.loads(r.stdout); t = o['trades']['t']; t['quantdesk'] = o['quantdesk']['commit']; return t
    except Exception as e:
        return {'status': '無法呼叫', 'reason': str(e)[:80]}

def save(S, p): json.dump(S, open(p, 'w'), ensure_ascii=False)

def hm(m): m += 540; return f'{m // 60:02d}:{m % 60:02d}'

def ctx_load(S):
    data = L.load_folder(S['data'])
    b = data[S['sym']]['days'][S['day']]; f = L.daily_features(data[S['sym']]['daily'], S['day'])
    T = L.tape(b, f)
    idx = data.get('^TWII'); ib = idx['days'].get(S['day']) if idx else None
    ipc = L.daily_features(idx['daily'], S['day'])['prev_close'] if ib else None
    return data, b, f, T, ib, ipc

def breadth_at(S, data, m):
    if 'breadth' not in S:
        br = {}; cnt = {}; tot = {}
        for r in L.screen(data, S['day']):
            if not r['ok'] or S['day'] not in data[r['sym']]['days']: continue
            bb = data[r['sym']]['days'][S['day']]; T = L.tape(bb, L.daily_features(data[r['sym']]['daily'], S['day']))
            for x, t in zip(bb, T): tot[x['m']] = tot.get(x['m'], 0) + 1; cnt[x['m']] = cnt.get(x['m'], 0) + (x['c'] > t['vwap'])
        S['breadth'] = {str(k): round(cnt[k] / tot[k], 3) for k in tot if tot[k] >= 5}
    ks = [int(k) for k in S['breadth'] if int(k) <= m]
    return S['breadth'][str(max(ks))] if ks else None

def cur_i(b, m):
    return max(i for i, x in enumerate(b) if x['m'] <= m)

def show(S, n=20):
    data, b, f, T, ib, ipc = ctx_load(S); i = cur_i(b, S['m']); x = b[i]; pc = f['prev_close']
    OR = [y for y in b if y['m'] < 15]
    print(f"== {hm(S['m'])}  第 {S['game']} 局（代號日期蓋住）  昨收 {pc}  日波動(ATR) {f['atr']:.2f}（{f['atr_pct']:.1f}%）  20日均量 {f['avg_vol20'] / 1000:.0f} 張")
    print(f"現價 {x['c']}（{(x['c'] / pc - 1) * 100:+.2f}%）開 {b[0]['o']} 高 {T[i]['hi']} 低 {T[i]['lo']}  VWAP {T[i]['vwap']:.2f}  量比 {T[i]['vol_ratio']:.2f}  "
          f"累積量 {sum(y['v'] for y in b[:i + 1]) / 1000:.0f} 張  開盤區間 {max(y['h'] for y in OR) if OR else '-'}／{min(y['l'] for y in OR) if OR else '-'}")
    if ib:
        ii = [y for y in ib if y['m'] <= S['m']]
        if ii:
            ms = L.market_state([dict(y, pc=ipc) for y in ii], None)
            br = breadth_at(S, data, S['m'])
            print(f"大盤：加權 {ii[-1]['c']:.0f}（{(ii[-1]['c'] / ipc - 1) * 100:+.2f}%，開盤後 {(ii[-1]['c'] / ii[0]['o'] - 1) * 100:+.2f}%）"
                  f"  大盤燈(不含寬度) {['空', '震盪', '多'][ms[ii[-1]['m']] + 1]}  候選股站上VWAP {br * 100 if br is not None else float('nan'):.0f}%")
    print('時間   開     高     低     收     量(張) 量倍  VWAP')
    for y, t in list(zip(b, T))[max(0, i - n + 1):i + 1]:
        print(f"{hm(y['m'])} {y['o']:>6} {y['h']:>6} {y['l']:>6} {y['c']:>6} {y['v'] / 1000:>7.0f} {t['bar_rel']:>4.1f} {t['vwap']:.2f}")
    P = S.get('pos')
    if P:
        un = (x['c'] - P['entry']) * P['dir'] * P['sh']
        print(f"部位：{'多' if P['dir'] > 0 else '空'} {P['sh'] // 1000} 張 @ {P['entry']}  停損 {P['stop']}  停利 {P.get('target')}  未實現 {un:+,.0f}")
    else:
        print('部位：空手')
    print(f"本局已實現（費後） {S['realized']:+,.0f}")
    save(S, S['_path'])

def fill_px(b, i, d, slip=1):
    o = b[i]['o']; return L.rt(o + d * slip * L.tick(o), d > 0)

def close_pos(S, b, j, px, why):
    P = S['pos']; d = P['dir']; sh = P['sh']; disc = S['disc']
    buy, sell = (P['entry'], px) if d > 0 else (px, P['entry'])
    cost = L.fee(buy * sh, disc) + L.fee(sell * sh, disc) + sell * sh * L.TAX
    net = (sell - buy) * sh - cost
    S['realized'] += net
    S['trades'].append(dict(P, exit=px, exit_t=hm(b[j]['m']), exit_why=why, net=round(net), cost=round(cost), R=round(net / P['risk_amt'], 3)))
    S['pos'] = None
    print(f"平倉 {hm(b[j]['m'])} @ {px}（{why}）淨 {net:+,.0f}，{net / P['risk_amt']:+.2f}R")

def step_to(S, b, f, T, m_end, above=None, below=None):
    """往前播到 m_end（含），處理停損停利，碰提醒價提早停。"""
    flat = 13 * 60 + 20 - 540
    for j, x in enumerate(b):
        if x['m'] <= S['m']: continue
        if x['m'] > m_end: break
        S['m'] = x['m']; P = S.get('pos')
        if P:
            d = P['dir']
            if x['m'] >= flat or j == len(b) - 1:
                close_pos(S, b, j, L.rt(x['c'] - d * L.tick(x['c']), d < 0), '13:20 強制平倉'); return 'flat'
            if (x['l'] <= P['stop']) if d > 0 else (x['h'] >= P['stop']):
                p = min(P['stop'], x['o']) if d > 0 else max(P['stop'], x['o'])
                close_pos(S, b, j, L.rt(p - d * L.tick(p), d < 0), '停損'); return 'stop'
            tg = P.get('target')
            if tg and ((x['h'] >= tg + L.tick(tg)) if d > 0 else (x['l'] <= tg - L.tick(tg))):
                close_pos(S, b, j, tg, '停利'); return 'target'
        elif x['m'] >= flat:
            return 'flat'
        if above and x['h'] >= above: print(f'提醒：{hm(x["m"])} 碰到 {above}'); return 'alert'
        if below and x['l'] <= below: print(f'提醒：{hm(x["m"])} 碰到 {below}'); return 'alert'
    return 'time'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('cmd'); ap.add_argument('arg', nargs='?')
    ap.add_argument('--state', default='/tmp/blind_state.json'); ap.add_argument('--journal', default=None)
    ap.add_argument('--data'); ap.add_argument('--day'); ap.add_argument('--sym'); ap.add_argument('--seed', type=int)
    ap.add_argument('--start', default='09:15'); ap.add_argument('--n', type=int, default=20); ap.add_argument('--disc', type=float, default=0.3)
    ap.add_argument('--stop', type=float); ap.add_argument('--target', type=float); ap.add_argument('--why', default='')
    ap.add_argument('--above', type=float); ap.add_argument('--below', type=float); ap.add_argument('--lesson', default='')
    ap.add_argument('--exclude', default='', help='已練過的 代號:日期，逗號分隔')
    a = ap.parse_args()
    if a.cmd == 'new':
        data = L.load_folder(a.data); rng = random.Random(a.seed)
        days = sorted({k for s, d in data.items() if not s.startswith('^') for k in d['days']})[1:]
        ex = set(a.exclude.split(',')) if a.exclude else set()
        pool = []
        for day in ([a.day] if a.day else days):
            for r in L.screen(data, day):
                if r['ok'] and day in data[r['sym']]['days'] and (not a.sym or r['sym'] == a.sym) and f"{r['sym']}:{day}" not in ex:
                    pool.append((r['sym'], day))
        sym, day = rng.choice(pool)
        prev = json.load(open(a.state)) if os.path.exists(a.state) else {}
        S = dict(data=os.path.abspath(a.data), sym=sym, day=day, m=int(a.start[:2]) * 60 + int(a.start[3:]) - 540, pos=None, realized=0.0,
                 trades=[], actions=[], disc=a.disc, game=prev.get('game', 0) + 1, _path=a.state, equity=10_000_000, risk_pct=0.005)
        save(S, a.state); show(S, a.n); return
    S = json.load(open(a.state)); S['_path'] = a.state
    data, b, f, T, ib, ipc = ctx_load(S); i = cur_i(b, S['m'])
    if a.cmd in ('buy', 'short'):
        if S.get('pos'): print('已有部位'); return
        if a.stop is None: print('先設停損才能進場'); return
        d = 1 if a.cmd == 'buy' else -1
        if i + 1 >= len(b): print('沒有下一根了'); return
        entry = fill_px(b, i + 1, d)
        min_dist = max(0.15 * f['atr'], 4 * L.tick(entry))
        stop = a.stop
        if (entry - stop) * d < min_dist: stop = entry - d * min_dist; print(f'停損太近，拉到最小距離 {L.rt(stop, d < 0)}')
        stop = L.rt(stop, d < 0); risk = (entry - stop) * d
        if risk <= 0: print('停損在錯的一邊'); return
        eff = risk * 1.3 + entry * (2 * L.FEE * S['disc'] + L.TAX)
        lots = int(S['equity'] * S['risk_pct'] / eff // 1000)
        recent = sum(x['v'] for x in b if b[i]['m'] - 30 < x['m'] <= b[i]['m'])
        lots = min(lots, int(S['equity'] // (entry * 1000)), int(recent * 0.1 // 1000))
        if lots < 1: print('部位算出來不到 1 張（風險或流動性），不進場'); return
        S['m'] = b[i + 1]['m']
        S['pos'] = dict(dir=d, entry=entry, stop=stop, target=a.target, sh=lots * 1000, entry_t=hm(b[i + 1]['m']), why=a.why,
                        risk_amt=round(risk * lots * 1000), ctx=dict(vwap=round(T[i]['vwap'], 2), vol_ratio=round(T[i]['vol_ratio'], 2), bar_rel=round(T[i]['bar_rel'], 2)))
        S['actions'].append(dict(t=hm(b[i]['m']), act=a.cmd, why=a.why))
        S['pos']['qd'] = qd_check(entry, stop, a.target, lots * 1000, S['disc'], d)
        print('量序風險檢查：', S['pos']['qd'])
        print(f"{'買進' if d > 0 else '放空'} {lots} 張 @ {entry}（{hm(b[i + 1]['m'])}），停損 {stop}，風險 {risk * lots * 1000:,.0f} 元")
        # 進場那根也要檢查停損
        x = b[i + 1]
        if (x['l'] <= stop) if d > 0 else (x['h'] >= stop):
            p = stop; close_pos(S, b, i + 1, L.rt(p - d * L.tick(p), d < 0), '停損（進場那分鐘）')
    elif a.cmd == 'flat':
        if not S.get('pos'): print('空手'); return
        d = S['pos']['dir']; S['m'] = b[i + 1]['m']; S['actions'].append(dict(t=hm(b[i]['m']), act='flat', why=a.why))
        close_pos(S, b, i + 1, fill_px(b, i + 1, -d), '手動：' + a.why)
    elif a.cmd in ('stop', 'target'):
        if not S.get('pos'): print('空手'); return
        S['pos'][a.cmd] = float(a.arg); S['actions'].append(dict(t=hm(b[i]['m']), act=f'{a.cmd} {a.arg}', why=a.why)); print('已改', a.cmd, a.arg)
    elif a.cmd == 'wait':
        r = step_to(S, b, f, T, S['m'] + int(a.arg), a.above, a.below); print('停在', hm(S['m']), r)
    elif a.cmd == 'end':
        step_to(S, b, f, T, 999)
        if S.get('pos'): close_pos(S, b, len(b) - 1, b[-1]['c'], '收盤')
        rng = random.Random(7); rnd = []
        for k in range(200):
            sg = L.S_random(b, T, dict(rng=rng, f=f))
            t = L.run_trade(b, T, sg[0], f, dict(L.CFG, disc=S['disc'], risk_pct=S['risk_pct'])) if sg else None
            if t and 'skip' not in t: rnd.append(t['net'])
        rnd.sort(); beat = sum(1 for x in rnd if x < S['realized']) / max(1, len(rnd)) * 100
        R = S['realized'] / (S['equity'] * S['risk_pct'])
        print(f"揭曉：{S['sym']} {S['day']}；本局淨 {S['realized']:+,.0f}（{R:+.2f}R，以 0.5% 本金為 1R），{len(S['trades'])} 筆；贏過隨機猴 {beat:.0f}%")
        rec = dict(game=S['game'], sym=S['sym'], day=S['day'], net=round(S['realized']), R=round(R, 3), beat_random=round(beat), trades=S['trades'], actions=S['actions'], lesson=a.lesson)
        if a.journal:
            with open(a.journal, 'a') as fh: fh.write(json.dumps(rec, ensure_ascii=False) + '\n')
        S['ended'] = True
        save(S, a.state); return
    save(S, a.state); show(S, a.n if a.cmd == 'show' else 8)

if __name__ == '__main__':
    main()
