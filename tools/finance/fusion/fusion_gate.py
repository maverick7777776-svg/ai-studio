#!/usr/bin/env python3
"""融合閘門（ABC+H × 三指標過濾 × 交易心法）：給一個代號，檢查它在雙帳戶規則下能不能做、怎麼做才合規。

用法：
  python3 -I tools/finance/fusion/fusion_gate.py 8027 \
      [--equity 帳戶資產] [--risk 0.01] \
      [--plan "109.5:0.10,102.5:0.10,130:0.20" --stop 98] \
      [--scen "0.25:192.5,0.5:100,0.2:75,0.05:50"]

做的事（每一項都用公開日線重算，不抄外部圖卡的數字）：
  1. 技術閘：回測定稿版 H1 的條件（MACD 零軸上且柱體正、K 在 40–65 金叉、無 RSI 頂背離、
     訊號後 1–2 天收跌且量縮才進、乖離 MA20 ≤ 8%），列出每一關過不過。
  2. 流動性閘：短期帳戶 20 日均成交值 ≥ 10 億、長期 ≥ 5 億、單檔 ≤ 20 日均值 0.5%。
  3. 停損與股數：2.5 ATR 停損、以「壓力退出價（停損再低 1 ATR）」算股數。
  4. H 方分批計畫的風險加總：每一批到停損的虧損合計 ÷ 帳戶，對照單筆 1% 與組合 2% 防火牆。
  5. 情境期望值：各情境機率 × 價格，對照現價（> 現價才有正期望，還沒扣時間與折現）。
只研究、不下單；帳戶金額只從參數讀，不寫進任何檔案。
"""
import argparse, json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, pandas as pd
from bt import indicators, FEE, TAX, SLIP

def yahoo(code):
    for suf in ('.TW', '.TWO'):
        r = subprocess.run(['curl', '-s', '-m', '40', '-A', 'Mozilla/5.0',
                            f'https://query1.finance.yahoo.com/v8/finance/chart/{code}{suf}?range=2y&interval=1d'],
                           capture_output=True, text=True)
        try:
            res = json.loads(r.stdout)['chart']['result'][0]
        except Exception:
            continue
        q = res['indicators']['quote'][0]
        df = pd.DataFrame({'o': q['open'], 'h': q['high'], 'l': q['low'], 'c': q['close'], 'v': q['volume']},
                          index=pd.to_datetime(np.array(res['timestamp']) + 28800, unit='s').normalize()).dropna()
        df = df[(df.v > 0)]
        return df[~df.index.duplicated(keep='last')], suf
    raise SystemExit(f'抓不到 {code} 的日線')

def pairs(s):
    out = []
    for part in (s or '').split(','):
        if part.strip():
            a, b = part.split(':'); out.append((float(a), float(b)))
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('code'); ap.add_argument('--equity', type=float); ap.add_argument('--risk', type=float, default=0.01)
    ap.add_argument('--plan'); ap.add_argument('--stop', type=float); ap.add_argument('--scen')
    a = ap.parse_args()
    df, suf = yahoo(a.code); df = indicators(df); t = df.iloc[-1]; p = df.iloc[-2]; pp = df.iloc[-3]
    date = df.index[-1].date()
    print(f'# 融合閘門｜{a.code}{suf}｜資料日 {date}（Yahoo 未調整日線；正式數字以證交所／櫃買為準）')
    print(f'收盤 {t.c:.2f}｜MA20 {t.ma20:.2f}｜ATR14 {t.atr:.2f}（{t.atr/t.c*100:.1f}%）｜DIF {t.dif:.2f} DEA {t.dea:.2f} 柱 {t.osc:.2f}｜K {t.k:.1f} D {t.d:.1f}｜RSI14 {t.rsi:.1f}')
    core = lambda r: (r.dif > 0) and (r.osc > 0) and bool(r.kup) and 40 <= r.k <= 65 and not bool(r.topdiv)
    rows = [
        ('MACD 在零軸上（DIF>0）', t.dif > 0, '零軸下的金叉在回測裡跟零軸上差不多，但定稿版只做零軸上'),
        ('MACD 柱體為正', t.osc > 0, ''),
        ('近 1–2 天出現三指標同向訊號', core(p) or core(pp), 'K 40–65 金叉＋MACD 零軸上＋無 RSI 頂背離'),
        ('今天收跌且量縮（等拉回）', (t.c < p.c) and (t.v < t.v5), '回測：等拉回比隔日直接進，平均 R 由 0.11 升到 0.15'),
        ('乖離 MA20 ≤ 8%', t.c / t.ma20 - 1 <= 0.08, f'目前 {(t.c/t.ma20-1)*100:+.1f}%'),
        ('沒有 RSI 頂背離', not bool(t.topdiv), ''),
    ]
    print('\n## 1. 技術閘（短期帳戶進場條件，全部過才算訊號）')
    for name, ok, note in rows:
        print(f"- {'✅' if ok else '❌'} {name}{'｜' + note if note else ''}")
    tech_ok = all(ok for _, ok, _ in rows)
    val20 = float((df.c * df.v).tail(20).mean())
    print('\n## 2. 流動性閘')
    print(f'- 20 日均成交值約 {val20/1e8:.2f} 億（Yahoo 量×收盤近似）')
    print(f"- 短期帳戶（≥ 10 億）：{'✅' if val20 >= 10e8 else '❌'}｜長期帳戶（≥ 5 億）：{'✅' if val20 >= 5e8 else '❌'}")
    print(f'- 單檔上限（≤ 20 日均值 0.5%）：約 {val20*0.005/1e4:.0f} 萬元')
    stop = t.c - 2.5 * t.atr; stress = stop - t.atr
    print('\n## 3. 停損與股數（定稿版：2.5 ATR 停損、壓力價算股數）')
    print(f'- 參考停損 {stop:.2f}（-{(1-stop/t.c)*100:.1f}%）｜壓力退出價 {stress:.2f}（模擬跳空再低 1 ATR）')
    if a.equity:
        per = t.c * (1 + FEE) - stress * (1 - FEE - TAX - SLIP)
        sh = int(a.equity * a.risk / per)
        cap = min(a.equity * 0.25, val20 * 0.005) / t.c
        print(f'- 帳戶 × {a.risk*100:.1f}% ＝ {a.equity*a.risk/1e4:.1f} 萬風險 → 最多 {sh:,} 股；流動性與 25% 上限再壓到 {int(min(sh, cap)):,} 股')
    if a.plan and a.stop:
        print('\n## 4. 分批計畫的風險加總（以帳戶比例計）')
        tot = 0.0
        for price, w in pairs(a.plan):
            loss = w * (price * (1 + FEE) - a.stop * (1 - FEE - TAX - SLIP)) / price
            tot += loss; print(f'- 在 {price:g} 投入 {w*100:.0f}% → 到停損 {a.stop:g} 虧帳戶 {loss*100:.2f}%')
        gap = sum(w * max(0.0, (price - (a.stop - t.atr)) / price) for price, w in pairs(a.plan))
        print(f"- 合計 {tot*100:.2f}%（跳空再低 1 ATR：{gap*100:.2f}%）｜單筆 1%：{'✅' if tot <= 0.01 else '❌'}｜組合 2%：{'✅' if tot <= 0.02 else '❌'}")
        if tot > 0.01:
            k = 0.01 / tot
            print(f'- 合規做法：所有批次部位乘 {k:.2f}（或把突破批的停損上移到突破點下方 1 ATR）')
    if a.scen:
        sc = pairs(a.scen); ps = sum(p_ for p_, _ in sc); ev = sum(p_ * x for p_, x in sc) / ps
        print('\n## 5. 情境期望值')
        print(f'- 機率加權價格 {ev:.2f} vs 現價 {t.c:.2f} → {ev/t.c-1:+.1%}（未折現；機率合計 {ps:.2f}）')
    print('\n## 結論')
    verdict = '可列短期候選' if tech_ok and val20 >= 10e8 else '不進短期帳戶'
    print(f'- 短期帳戶：{verdict}；長期帳戶：另需通過長期漏斗（市值、獲利、ROE、估值），本工具只檢查流動性。')
    print('- 本工具只研究，不構成買賣建議，也不會下單。')

if __name__ == '__main__':
    main()
