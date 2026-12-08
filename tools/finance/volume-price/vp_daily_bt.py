"""量價口訣日線回測（飆哥 18 條口訣 → 可測規則）
用法：python3 -I vp_daily_bt.py <yahoo日線資料夾> <輸出json> [位階回看天數=250]
- 進場：訊號日 t 收盤後決定，t+1 開盤進；出場：t+H 收盤（H=5/10/20）。
- 成本：手續費 0.1425% 不打折 ×2（買賣）＋證交稅 0.3% = 0.585%。
- 對照：同一檔、同一年度「任意一天進場」的平均淨報酬（隨機對照組），報超額。
- t 值：先把同一天的訊號平均，再對日期做 t 檢定（避免同日多檔重複計算）。
- 樣本內 2016-2021、樣本外 2022-2026。股票池＝目前成交值大的台股（有倖存者偏差，所有數字偏樂觀，只看超額）。
"""
import json, os, sys, math
import numpy as np, pandas as pd

D = sys.argv[1]; OUT = sys.argv[2]; LB = int(sys.argv[3]) if len(sys.argv) > 3 else 250
COST = 0.001425 * 2 + 0.003
HS = (5, 10, 20)

def load(f):
    r = json.load(open(f))['chart']['result'][0]
    q = r['indicators']['quote'][0]; adj = r['indicators']['adjclose'][0]['adjclose']
    df = pd.DataFrame({'t': pd.to_datetime(r['timestamp'], unit='s') + pd.Timedelta(hours=8),
                       'o': q['open'], 'h': q['high'], 'l': q['low'], 'c': q['close'], 'v': q['volume'], 'ac': adj})
    df = df.dropna(); df = df[(df.v > 0) & (df.c > 0)].reset_index(drop=True)
    f_ = df.ac / df.c
    for k in 'ohlc': df[k] = df[k] * f_      # 還原權息後的價格
    df['date'] = df.t.dt.normalize()
    return df

def feats(d):
    c, v, h, l, o = d.c, d.v, d.h, d.l, d.o
    d['r'] = c.pct_change()
    d['vr'] = v / v.shift(1).rolling(20).mean()                       # 量比（對前 20 日均量）
    hi, lo = h.rolling(LB).max(), l.rolling(LB).min()
    d['pos'] = (c - lo) / (hi - lo)                                    # 位階 0=區間底 1=區間頂
    d['ma20'], d['ma60'] = c.rolling(20).mean(), c.rolling(60).mean()
    d['hi60p'] = h.shift(1).rolling(60).max()
    d['lo250p'] = l.shift(1).rolling(LB).min()
    d['vmax250'] = v.shift(1).rolling(LB).max(); d['vmin120'] = v.shift(1).rolling(120).min()
    d['turn'] = v.rolling(20).mean() / v.shift(20).rolling(250).median()  # 換手代理：20 日均量 ÷ 一年中位量（沒有股本資料）
    d['rng5'] = (h.rolling(5).max() - l.rolling(5).min()) / c
    d['vr5'] = d.vr.rolling(5).mean(); d['vr3'] = d.vr.rolling(3).mean()
    d['r3'] = c / c.shift(3) - 1; d['r5'] = c / c.shift(5) - 1
    e12, e26 = c.ewm(span=12).mean(), c.ewm(span=26).mean(); m = e12 - e26; s = m.ewm(span=9).mean()
    d['gx'] = (m > s) & (m.shift(1) <= s.shift(1))
    # 低位放量長紅（之後 10 天內的拉回）
    big = (d.pos.shift(0) < 0.3) & (d.r >= 0.04) & (d.vr >= 2) & ((c - l) / (h - l + 1e-9) > 0.7)
    d['big'] = big
    bc = c.where(big).ffill(limit=10); bo = o.where(big).ffill(limit=10)
    d['pull_after_big'] = (~big) & bc.notna() & (c < bc) & (c > (bc + bo) / 2) & (d.vr <= 1.0)
    # 先放量再縮量：10~20 天前有量比≥2 的上漲日，最近 5 天均量比≤0.7，價格守住該日收盤 95%
    vb = ((d.vr >= 2) & (d.r > 0)); vbc = c.where(vb).shift(6).rolling(15, min_periods=1).max()
    d['settle'] = (vb.astype(float).shift(6).rolling(15).max().fillna(0) > 0) & (d.vr5 <= 0.7) & (c >= 0.95 * vbc)
    # 縮量回調後第一次補量
    pb = (c > d.ma60) & (d.ma20 > d.ma20.shift(5)) & (d.r3 < -0.03) & (d.vr3 <= 0.7)
    d['pullback'] = pb
    d['refill'] = (pb.astype(float).shift(1).rolling(5).max().fillna(0) > 0) & (d.vr >= 1.5) & (d.r > 0.01)
    # 前瞻報酬：t+1 開盤進，t+H 收盤出（扣成本）
    for H in HS:
        d[f'f{H}'] = c.shift(-H) * (1 - 0.001425 - 0.003) / (o.shift(-1) * (1 + 0.001425)) - 1  # 買進手續費、賣出手續費＋稅
    return d

def rules(d):
    r, vr, pos = d.r, d.vr, d.pos
    LOW, HIGH = pos < 0.2, pos > 0.8
    up, dn, flat = r > 0.01, r < -0.01, r.abs() <= 0.005
    big, small, none, norm = vr >= 1.5, vr <= 0.7, vr <= 0.5, (vr > 0.8) & (vr < 1.25)
    return {
        '01 低位無量（等）': LOW & none,
        '02 高位無量（抱）': HIGH & none,
        '03 低位放量（跟）': LOW & (vr >= 2) & (r > 0),
        '03b 低位放量但收黑': LOW & (vr >= 2) & (r < 0),
        '04 高位放量（跑）': HIGH & (vr >= 2),
        '04a 高位放量收紅': HIGH & (vr >= 2) & (r > 0),
        '04b 高位放量收黑': HIGH & (vr >= 2) & (r < 0),
        '05 高位縮量橫盤（不急賣）': HIGH & (d.vr5 <= 0.7) & (d.rng5 <= 0.05),
        '06 高位縮量下跌（假跌）': (pos > 0.7) & dn & small,
        '06c 對照：高位放量下跌': (pos > 0.7) & dn & big,
        '07 低位快速破新低（黃金坑）': (d.c < d.lo250p) & (d.r5 < -0.10),
        '08 低位放量長紅後拉回（上車）': d.pull_after_big,
        '09a 量縮價漲（續抱）': up & small,
        '09b 量增價漲（偏多）': up & big,
        '10a 量增價跌（離場）': dn & big,
        '10b 量增價平（可能轉強）': flat & big,
        '11a 量縮價平（觀望）': flat & small,
        '11b 量縮價跌（少動）': dn & small,
        '12a 量平價跌（偏空）': dn & norm,
        '12b 量平價漲（續抱）': up & norm,
        '13a 地量地價（分批）': LOW & (d.v <= d.vmin120),
        '13b 天量天價（減碼）': (pos > 0.95) & (d.v >= d.vmax250),
        '14a 低位低換手（洗盤）': LOW & (d.turn < 0.6),
        '14b 高位高換手（出貨）': HIGH & (d.turn > 2),
        '15a MACD金叉＋有量': d.gx & (vr >= 1.2),
        '15b MACD金叉＋沒量': d.gx & (vr < 0.8),
        '16a 縮量回調（不怕）': d.pullback,
        '16b 回調後補量轉強': d.refill,
        '17a 先放量再縮量（沉澱）': d.settle,
        '17b 放量突破60日高': (d.c > d.hi60p) & (vr >= 1.5),
        '18 價漲無量突破（假突破）': (d.c > d.hi60p) & (vr < 0.8),
        '00 全部日子（基準）': pd.Series(True, index=d.index),
    }

rows = []; allf = []
for f in sorted(os.listdir(D)):
    if f.startswith('^') or not f.endswith('.json'): continue
    d = load(os.path.join(D, f))
    if len(d) < LB + 60: continue
    d = feats(d); d['sym'] = f.split('.')[0]; d['yr'] = d.t.dt.year
    rs = rules(d)
    allf.append(d.loc[d.f20.notna(), ['date'] + [f'f{H}' for H in HS]])
    base = d[[f'f{H}' for H in HS] + ['yr']].groupby('yr').transform('mean')
    for name, m in rs.items():
        m = m.fillna(False) & d.f20.notna() & d.pos.notna()
        if not m.any(): continue
        sub = d.loc[m, ['date', 'sym', 'yr'] + [f'f{H}' for H in HS]].copy()
        for H in HS: sub[f'x{H}'] = sub[f'f{H}'] - base.loc[m, f'f{H}']
        sub['rule'] = name; rows.append(sub)

A = pd.concat(rows)
A = A[A.date >= '2016-01-01']
# 第二種對照：同一天全部股票的平均（橫斷面，無未來資訊）
XB = pd.concat(allf).groupby('date').mean()
for H in HS: A[f'y{H}'] = A[f'f{H}'] - A.date.map(XB[f'f{H}'])

def stat(g, H):
    daily = g.groupby('date')[f'x{H}'].mean(); d2 = g.groupby('date')[f'y{H}'].mean()
    t2 = d2.mean() / (d2.std(ddof=1) / math.sqrt(len(d2))) if len(d2) > 2 and d2.std(ddof=1) > 0 else float('nan')
    n = len(daily); mu = daily.mean(); sd = daily.std(ddof=1) if n > 1 else float('nan')
    t = mu / (sd / math.sqrt(n)) if n > 2 and sd > 0 else float('nan')
    return dict(n=int(len(g)), days=n, net=round(g[f'f{H}'].mean() * 100, 2), win=round((g[f'f{H}'] > 0).mean() * 100, 1),
                ex=round(mu * 100, 2), t=round(t, 2), ex2=round(d2.mean() * 100, 2), t2=round(t2, 2))

res = {}
for name, g in A.groupby('rule'):
    res[name] = {}
    for per, gg in (('IS', g[g.date < '2022-01-01']), ('OOS', g[g.date >= '2022-01-01']), ('ALL', g)):
        res[name][per] = {H: stat(gg, H) for H in HS} if len(gg) else {}
yearly = {}
for name, g in A.groupby('rule'):
    yearly[name] = {int(y): round(gg.groupby('date')['y10'].mean().mean() * 100, 2) for y, gg in g.groupby(g.date.dt.year)}
json.dump({'yearly_ex2_10d': yearly, 'lookback': LB, 'cost': COST, 'stocks': int(A.sym.nunique()), 'res': res}, open(OUT, 'w'), ensure_ascii=False, indent=1)
print('檔數', A.sym.nunique(), '位階回看', LB)
print(f"{'規則':<26}{'期':<4}{'筆數':>7}{'10日淨%':>8}{'勝率%':>7}{'同股年超額':>7}{'t':>6}{'同日超額':>7}{'t':>6} | {'20日同股年':>8}{'t':>6}{'20日同日':>7}{'t':>6}")
for name in sorted(res):
    for per in ('IS', 'OOS'):
        s = res[name].get(per)
        if not s: continue
        a, b = s[10], s[20]
        print(f"{name:<26}{per:<4}{a['n']:>7}{a['net']:>8}{a['win']:>7}{a['ex']:>7}{a['t']:>6}{a['ex2']:>7}{a['t2']:>6} | {b['ex']:>8}{b['t']:>6}{b['ex2']:>7}{b['t2']:>6}")
