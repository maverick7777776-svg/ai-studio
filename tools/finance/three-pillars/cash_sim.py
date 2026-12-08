"""賽局層驗證：「抽屜永遠留一半現金、恐慌分批進貨、狂熱分批出貨」在台股是否成立。
python3 -I cash_sim.py <long_dir> <out.json>
long_dir 內要有 Yahoo 日線 JSON：0050.TW.json、^TWII.json、^VIX.json、^SOX.json（period1=2000 起）。資料不進 repo。
成本：買 0.1425%、賣 0.1425%＋ETF 證交稅 0.1%（加權指數當代理時用 0.3%）；現金年息 1%（假設，待核對各銀行牌告）。
"""
import sys, json, os
import numpy as np, pandas as pd

D, OUT = sys.argv[1], sys.argv[2]
def load(name, adj=False):
    r = json.load(open(os.path.join(D, name)))['chart']['result'][0]
    tz = 8 if name in ('0050.TW.json', '^TWII.json') else -5
    idx = pd.to_datetime(np.array(r['timestamp']) + tz * 3600, unit='s').normalize()
    v = r['indicators']['adjclose'][0]['adjclose'] if adj else r['indicators']['quote'][0]['close']
    s = pd.Series(v, index=idx, dtype=float).dropna()
    return s[~s.index.duplicated(keep='last')]

etf = load('0050.TW.json', adj=True)
# Yahoo 0050 還原價錯誤：2025-06 一拆四的調整只套到 2014-01-02 以後，之前少除 4（2013-12-31 37.19 → 2014-01-02 9.27）；
# 2009-01、02 另有兩筆單日 +12%、+17% 超過當年 7% 漲跌幅的錯價。修正：2014 前除 4，並從 2009-03 起算。
etf.loc[:'2013-12-31'] = etf.loc[:'2013-12-31'] / 4
etf = etf.loc['2009-03-02':]
assert etf.pct_change().abs().max() < 0.11, '0050 還原價仍有異常跳動'
twii = load('^TWII.json')
vix, sox = load('^VIX.json'), load('^SOX.json')
def lag_us(s, idx):
    return s.reindex(s.index.union(idx - pd.Timedelta(days=1))).ffill().reindex(idx - pd.Timedelta(days=1)).values

def panic_gate(idx):
    tw = twii.reindex(idx).ffill()
    v = pd.Series(lag_us(vix, idx), index=idx); v5 = pd.Series(lag_us(vix.pct_change(5), idx), index=idx)
    s5 = pd.Series(lag_us(sox.pct_change(5), idx), index=idx)
    return ((v >= 30) | (v5 >= 0.3) | (s5 <= -0.07) | (tw.pct_change(5) <= -0.05)).fillna(False)

def run(px, mode, base=0.5, tax=0.001, cash_rate=0.01, cooldown=20):
    idx = px.index; gate = panic_gate(idx)
    hi250 = px.rolling(250, min_periods=60).max(); ma200 = px.rolling(200, min_periods=120).mean()
    dd = px / hi250 - 1; bias = px / ma200 - 1
    eq = 1.0; w_target = 1.0 if mode == 'BH' else base
    sh = eq * w_target * (1 - 0.001425) / px.iloc[0]; cash = eq * (1 - w_target)
    curve, trades, last_act, rungs, ws = [], 0, -999, set(), []
    dcr = (1 + cash_rate) ** (1 / 245) - 1
    for i, (d, p) in enumerate(px.items()):
        cash *= 1 + dcr
        val = sh * p + cash; w = sh * p / val
        tgt = None
        if mode in ('FIX',):
            if i % 21 == 0 and abs(w - base) > 0.10: tgt = base
        elif mode in ('GROCER', 'GROCER_GATE'):
            if mode == 'GROCER':
                for k, lvl in enumerate((-0.10, -0.20, -0.30)):
                    if dd.iloc[i] <= lvl and k not in rungs:
                        rungs.add(k); tgt = min(1.0, w + (1 - base) / 3)
            elif gate.iloc[i] and i - last_act >= cooldown and w < 0.99:
                tgt = min(1.0, w + (1 - base) / 3)
            if tgt is None and w > base + 0.02 and bias.iloc[i] >= 0.15 and i - last_act >= cooldown:
                tgt = max(base, w - (1 - base) / 3)           # 狂熱：分批出貨，一次 1/3，最多回到基準
            if tgt is None and dd.iloc[i] >= -0.02: rungs.clear()   # 回到高點附近，進貨階梯重置
        if tgt is not None and abs(tgt - w) > 0.005:
            dv = (tgt - w) * val
            if dv > 0: sh += dv * (1 - 0.001425) / p; cash -= dv
            else: sh -= -dv / p; cash += -dv * (1 - 0.001425 - tax)
            trades += 1; last_act = i
        curve.append(sh * p + cash); ws.append(sh * p / (sh * p + cash))
    c = pd.Series(curve, index=idx); r = c.pct_change().dropna()
    yrs = (idx[-1] - idx[0]).days / 365.25
    mdd = (c / c.cummax() - 1).min()
    cagr = c.iloc[-1] ** (1 / yrs) - 1
    return dict(CAGR=round(cagr * 100, 2), MDD=round(mdd * 100, 2), 年化波動=round(r.std() * np.sqrt(245) * 100, 2),
                Sharpe=round((r.mean() * 245 - 0.01) / (r.std() * np.sqrt(245)), 2), Calmar=round(cagr / -mdd, 2), 平均持股=round(np.mean(ws) * 100, 1), 交易次數=trades)

res = {}
for label, px, tax in [('0050含息 2009/03–2026', etf, 0.001), ('加權價格 2000–2026（不含息，保守）', twii, 0.003)]:
    for per, a, b in [('全期', None, None), ('前半', None, '2017-12-31'), ('後半', '2018-01-01', None)]:
        s = px.loc[a:b]
        rows = {'全持有100%': run(s, 'BH', tax=tax), '固定85%（長期企劃留15%）': run(s, 'FIX', base=0.85, tax=tax),
                '固定50%（永遠留一半）': run(s, 'FIX', base=0.5, tax=tax),
                '固定70%（對照：和雜貨店平均持股相近）': run(s, 'FIX', base=0.7, tax=tax),
                '雜貨店50%：回檔-10/-20/-30%分批進、乖離+15%分批出': run(s, 'GROCER', base=0.5, tax=tax),
                '雜貨店50%：恐慌閘觸發分批進': run(s, 'GROCER_GATE', base=0.5, tax=tax),
                '雜貨店70%：回檔分批進': run(s, 'GROCER', base=0.7, tax=tax)}
        res[f'{label}｜{per}'] = rows

# 恐慌閘事件研究：觸發當天收盤後，之後 N 日加權報酬 vs 全部日子
idx = twii.index; g = panic_gate(idx)
ev = []; last = -999
for i in np.where(g.values)[0]:
    if i - last >= 20: ev.append(i)
    last = i if i - last >= 20 else last
fw = {}
for n in (5, 20, 60, 120, 250):
    f = twii.shift(-n) / twii - 1
    e = f.iloc[ev].dropna(); u = f.dropna()
    fw[f'{n}日'] = dict(事件數=len(e), 事件平均=round(e.mean() * 100, 2), 事件中位=round(e.median() * 100, 2), 事件上漲比例=round((e > 0).mean() * 100, 1),
                       全部平均=round(u.mean() * 100, 2), 全部上漲比例=round((u > 0).mean() * 100, 1))
low20 = [(twii.iloc[i:i + 21].min() / twii.iloc[i] - 1) for i in ev if i + 21 < len(twii)]
fw['觸發後20日內再跌'] = dict(平均=round(np.mean(low20) * 100, 2), 最差=round(min(low20) * 100, 2), 再跌超過5pct比例=round(np.mean(np.array(low20) <= -0.05) * 100, 1))
res['恐慌閘事件研究（加權，2000–2026，事件間隔≥20交易日）'] = fw
json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
for k, v in res.items():
    print('==', k); print(pd.DataFrame(v).T.to_string())
