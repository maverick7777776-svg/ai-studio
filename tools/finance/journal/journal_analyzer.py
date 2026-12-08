#!/usr/bin/env python3
"""交易日誌分析器（當沖演練版）

概念來源：Threads「交易日誌分析器」貼文三技巧（情緒標籤、拆多空與市場、停利效率 MFE/MAE），
貼文成效自稱、無法驗證；這裡只取可計算、可驗證的部分。公式與量序 trade-journal-analytics.js 相同。

用法：
  python3 -I journal_analyzer.py <演練日誌.jsonl> [--bars <1分K資料夾>] [--segment 當沖] [--out 報告.md]

- 讀 blind_drill / live_paper 的演練日誌（每行一局，trades 內有 dir/entry/stop/exit/entry_t/exit_t/R/net/cost/why/exit_why）。
- 從 1 分 K 補每筆的 MFE（持有期間最有利價）與 MAE（最不利價），算停利效率與 MAE 佔停損幾成。
- 情緒標籤：紀錄有 emotion 欄就用；沒有就依行為自動推斷，並標「自動推斷」：
    不甘心凹單＝停損往不利方向移；手癢追高＝進場價離 VWAP 超過 1.5%（順方向）；
    提早落袋＝手動出場且只吃到最大浮盈不到一半；其他＝照紀律。
- 當沖只和當沖比：本工具預設 segment＝當沖，不讀短線、長線、融資、融券紀錄（Quan 2026-12-08 規則）。
"""
import argparse, json, math, os, statistics as st

TAGS = ['照紀律', '手癢追高', '不甘心凹單', '提早落袋', '報復單', '怕錯過', '未標記']


def bars_for(folder, sym, day):
    if not folder: return []
    p = os.path.join(folder, f'{sym}_1m.json')
    if not os.path.exists(p): return []
    return [b for b in json.load(open(p)).get('bars', []) if b['t'].startswith(day) and b.get('c')]


def excursion(t, bars, day):
    a, b = f"{day}T{t['entry_t']}", f"{day}T{t.get('exit_t') or '13:30'}"
    held = [x for x in bars if a <= x['t'] <= b]
    if not held: return None, None
    hi, lo = max(x['h'] for x in held), min(x['l'] for x in held)
    return (hi, lo) if t['dir'] > 0 else (lo, hi)


def auto_tag(t, actions):
    if t.get('emotion') in TAGS: return t['emotion'], False
    d = t['dir']; stops = [float(a['act'].split()[1]) for a in actions if a['act'].startswith('stop ')]
    s0 = t.get('stop_initial', t['stop'])
    prev = s0
    for s in stops:
        if d * (s - prev) < 0: return '不甘心凹單', True
        prev = s
    vw = (t.get('ctx') or {}).get('vwap')
    if vw and d * (t['entry'] - vw) / vw > 0.015: return '手癢追高', True
    if str(t.get('exit_why', '')).startswith('手動') and t.get('capture') is not None and 0 <= t['capture'] < 0.5 and t.get('R', 0) > 0:
        return '提早落袋', True
    return '照紀律', True


def block(rows):
    n = len(rows)
    if not n: return None
    Rs = [r['R'] for r in rows]; nets = [r['net'] for r in rows]
    w = [x for x in nets if x > 0]; l = [x for x in nets if x < 0]
    gw, gl = sum(w), -sum(l)
    sqn = math.sqrt(min(n, 100)) * st.mean(Rs) / st.stdev(Rs) if n >= 2 and st.stdev(Rs) > 0 else None
    eq = peak = 0; mdd = 0
    for x in Rs: eq += x; peak = max(peak, eq); mdd = min(mdd, eq - peak)
    caps = [r['capture'] for r in rows if r.get('capture') is not None]
    maes = [r['maeOfStop'] for r in rows if r.get('maeOfStop') is not None]
    return dict(n=n, win=round(len(w) / n, 3), pf=round(gw / gl, 2) if gl else None, expR=round(st.mean(Rs), 3),
                net=round(sum(nets)), sqn=round(sqn, 2) if sqn is not None else None, maxDDR=round(mdd, 2),
                capture=round(st.mean(caps), 2) if caps else None, maeOfStop=round(st.mean(maes), 2) if maes else None)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('journal'); ap.add_argument('--bars'); ap.add_argument('--segment', default='當沖'); ap.add_argument('--out')
    a = ap.parse_args()
    rows, games, skipped = [], 0, 0
    for line in open(a.journal):
        if not line.strip(): continue
        g = json.loads(line); games += 1
        if g.get('segment', '當沖') != a.segment: skipped += 1; continue
        if not g.get('trades'): continue
        for t in g['trades']:
            bars = bars_for(a.bars, g['sym'], g['day'])
            mfe, mae = excursion(t, bars, g['day'])
            d = t['dir']
            # 初始停損距離：risk_amt÷股數（blind_drill 的 risk_amt＝初始停損距離×股數）；沒有才用最後停損
            room = t['risk_amt'] / t['sh'] if t.get('risk_amt') and t.get('sh') else d * (t['entry'] - t['stop'])
            t = dict(t, stop_initial=t['entry'] - d * room)
            cap = mos = mfeR = None
            if mfe is not None:
                best = d * (mfe - t['entry'])
                cap = round(d * (t['exit'] - t['entry']) / best, 2) if best > 0 else None
                mos = round(d * (t['entry'] - mae) / room, 2) if room > 0 else None
                mfeR = round(best / room, 2) if room > 0 else None
            r = dict(sym=g['sym'], day=g['day'], dir='做多' if d > 0 else '做空', R=t.get('R', 0), net=t.get('net', 0), mfe=mfe, mae=mae,
                     capture=cap, maeOfStop=mos, mfeR=mfeR, exit_why=t.get('exit_why', ''), entry=t['entry'], exit=t['exit'])
            t2 = dict(t, capture=cap)
            r['emotion'], r['auto'] = auto_tag(t2, g.get('actions', []))
            rows.append(r)
    out = [f"# 交易日誌分析（{a.segment}）", '',
           f"來源：{os.path.basename(a.journal)}，{games} 局，{len(rows)} 筆成交；跳過其他分類 {skipped} 局。當沖不和短線、長線、融資、融券混算。", '']
    def table(title, groups):
        out.extend([f"## {title}", '', '| 組別 | 筆數 | 勝率 | 獲利因子 | 期望值R | SQN | 最大回撤R | 停利效率 | MAE/停損 | 淨損益 |', '|---|---|---|---|---|---|---|---|---|---|'])
        for k, g in groups:
            b = block(g)
            if b: out.append(f"| {k} | {b['n']} | {b['win']:.0%} | {b['pf'] if b['pf'] is not None else '∞'} | {b['expR']:+.3f} | {b['sqn']} | {b['maxDDR']} | {b['capture']} | {b['maeOfStop']} | {b['net']:+,} |")
        out.append('')
    table('全部', [('全部', rows)])
    table('分多空', [(k, [r for r in rows if r['dir'] == k]) for k in ('做多', '做空')])
    table('分情緒標籤（自動推斷者標＊）', [(k + ('＊' if any(r['auto'] for r in rows if r['emotion'] == k) else ''), [r for r in rows if r['emotion'] == k]) for k in TAGS])
    clean = [r for r in rows if r['emotion'] == '照紀律']
    table('只留照紀律單（砍掉情緒單後）', [('照紀律', clean)])
    out.extend(['## 每筆明細', '', '| 日期 | 代號 | 方向 | R | 最大浮盈R | 停利效率 | MAE/停損 | 情緒 | 出場 |', '|---|---|---|---|---|---|---|---|---|'])
    for r in rows:
        out.append(f"| {r['day']} | {r['sym']} | {r['dir']} | {r['R']:+.2f} | {r['mfeR']} | {r['capture']} | {r['maeOfStop']} | {r['emotion']}{'＊' if r['auto'] else ''} | {r['exit_why'][:30]} |")
    out.extend(['', '讀法：停利效率＝實際出場吃到最大浮盈的幾成（1＝出在最好價）；MAE/停損 >1 代表常被掃停損、<0.5 代表停損可能放太遠；',
                'SQN＝√筆數×平均R÷R標準差（筆數上限 100），少於 30 筆只當參考；＊＝沒有手動標記，依行為自動推斷（假設）。'])
    text = '\n'.join(out)
    if a.out: open(a.out, 'w').write(text + '\n')
    print(text)


if __name__ == '__main__':
    main()
