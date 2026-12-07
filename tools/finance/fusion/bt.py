"""融合策略回測（第一輪：貼文原版各關拆開測）：三指標過濾（貼文原版）vs 融合版，台股 10 年日線。
用法：python3 -I bt.py <data_dir>
資料：Yahoo 日線（調整除權息），進場隔日開盤，費稅滑價計入。
"""
import json, os, sys, math
import numpy as np, pandas as pd

D = sys.argv[1] if len(sys.argv) > 1 else 'yh'
FEE, TAX, SLIP = 0.001425, 0.003, 0.001

def load(f):
    r = json.load(open(f))['chart']['result'][0]
    q = r['indicators']['quote'][0]
    adj = r['indicators'].get('adjclose', [{}])[0].get('adjclose')
    df = pd.DataFrame({'o': q['open'], 'h': q['high'], 'l': q['low'], 'c': q['close'], 'v': q['volume']},
                      index=pd.to_datetime(np.array(r['timestamp']) + 28800, unit='s').normalize())
    if adj is not None:
        df['a'] = adj
    df = df.dropna()
    df = df[(df.v > 0) & (df.c > 0)]
    df = df[~df.index.duplicated(keep='last')]
    if 'a' in df:
        k = df.a / df.c
        for col in 'ohlc':
            df[col] = df[col] * k
    return df

def ema(x, n):
    return x.ewm(span=n, adjust=False).mean()

def indicators(df):
    c, h, l, v = df.c, df.h, df.l, df.v
    df['dif'] = ema(c, 12) - ema(c, 26)
    df['dea'] = ema(df.dif, 9)
    df['osc'] = df.dif - df.dea
    # 台股 KD 9,3,3
    lo9, hi9 = l.rolling(9).min(), h.rolling(9).max()
    rsv = ((c - lo9) / (hi9 - lo9).replace(0, np.nan) * 100).fillna(50).values
    K = np.full(len(df), 50.0); Dd = np.full(len(df), 50.0)
    for i in range(1, len(df)):
        K[i] = K[i-1] * 2/3 + rsv[i] / 3
        Dd[i] = Dd[i-1] * 2/3 + K[i] / 3
    df['k'], df['d'] = K, Dd
    # RSI14 Wilder
    ch = c.diff()
    up = ch.clip(lower=0).ewm(alpha=1/14, adjust=False).mean()
    dn = (-ch.clip(upper=0)).ewm(alpha=1/14, adjust=False).mean()
    df['rsi'] = 100 - 100 / (1 + up / dn.replace(0, np.nan))
    tr = pd.concat([h - l, (h - c.shift()).abs(), (l - c.shift()).abs()], axis=1).max(axis=1)
    df['atr'] = tr.ewm(alpha=1/14, adjust=False).mean()
    df['ma20'] = c.rolling(20).mean()
    df['ma60'] = c.rolling(60).mean()
    df['v5'] = v.rolling(5).mean()
    df['v20'] = v.rolling(20).mean()
    df['val20'] = (c * v).rolling(20).mean()  # 近似成交值
    # RSI 頂背離：收盤接近 20 日新高，但 RSI 明顯低於前 20 日 RSI 高點
    df['topdiv'] = (c >= c.shift(1).rolling(20).max() * 0.99) & (df.rsi < df.rsi.shift(1).rolling(20).max() - 3)
    df['kup'] = (df.k > df.d) & (df.k.shift() <= df.d.shift())
    df['mup'] = (df.dif > df.dea) & (df.dif.shift() <= df.dea.shift())
    # 鈍化：K>80 連 3 天以上，期間收盤沒破 MA20
    hi = (df.k > 80).astype(int)
    run = hi.groupby((hi != hi.shift()).cumsum()).cumsum()
    df['dull_end'] = (df.k <= 80) & (df.k.shift() > 80) & (run.shift() >= 3)
    df['ret1'] = c.pct_change()
    df['lockdn'] = (df.h - df.l < 1e-9) & (df.ret1 < -0.09)
    return df

def signals(df, mkt):
    s = {}
    m_ok = mkt.reindex(df.index).ffill()
    s['B0_任意MACD金叉'] = df.mup
    s['B1_零軸下金叉(搶反彈)'] = df.mup & (df.dif < 0)
    s['P1_零軸上金叉'] = df.mup & (df.dif > 0) & (df.dea > 0)
    # 貼文主組合：MACD 零軸上且柱體為正 + K 在 50 附近金叉 + 無 RSI 頂背離
    core = (df.dif > 0) & (df.osc > 0) & df.kup & df.k.between(40, 65) & ~df.topdiv
    s['P2_三指標同向(隔日進)'] = core
    # 等拉回：訊號後 1-2 天內出現收黑/收跌＋量縮才進，沒拉回就放棄
    pull = (df.c < df.c.shift()) & (df.v < df.v5)
    sig_recent = core.shift(1, fill_value=False) | core.shift(2, fill_value=False)
    s['P2b_三指標＋等拉回量縮'] = sig_recent & pull & (df.dif > 0)
    # KD 高檔鈍化後第一次跌出 80，10 天內量縮站回 MA20 上方
    watch = df.dull_end.astype(int).rolling(10, min_periods=1).max().astype(bool)
    s['P3_鈍化後拉回量縮站回均線'] = watch & (df.v < df.v5) & (df.c > df.ma20) & (df.l <= df.ma20 * 1.02) & (df.dif > 0) & ~df.topdiv
    p23 = s['P2b_三指標＋等拉回量縮'] | s['P3_鈍化後拉回量縮站回均線']
    s['P23_貼文完整版(兩路合併)'] = p23
    # 融合版：貼文過濾 + 大盤閘門 + 流動性 + 乖離 + 族群/個股相對強
    gate = m_ok.fillna(False).astype(bool)
    liq = df.val20 >= 2e8
    bias = (df.c / df.ma20 - 1) <= 0.08
    rs = df.c / df.c.shift(60) > 1.0
    s['F1_融合(大盤+流動+乖離)'] = p23 & gate & liq & bias
    s['F2_融合+相對強'] = p23 & gate & liq & bias & rs
    return s

def simulate(df, sig, stop_atr=2.0, trail_atr=3.0, maxhold=15, stop_pct=None, idle=None):
    """訊號日收盤判斷→隔日開盤進；停損/移動停損以收盤前盤中價觸發，跳空則以開盤成交。"""
    o, h, l, c, atr, lock = df.o.values, df.h.values, df.l.values, df.c.values, df.atr.values, df.lockdn.values
    idx = np.flatnonzero(sig.values)
    trades = []; nxt = 0
    for i in idx:
        if i + 1 >= len(df) or i < nxt or not np.isfinite(atr[i]):
            continue
        e = i + 1
        entry = o[e] * (1 + SLIP)
        stop = o[e] * (1 - stop_pct) if stop_pct else o[e] - stop_atr * atr[i]
        stop0 = stop
        risk = entry * (1 + FEE) - stop * (1 - FEE - TAX - SLIP)
        if risk <= 0:
            continue
        hi_close = o[e]; exit_px = None; j = e; why = ''
        while j < len(df):
            if j > e:
                if o[j] <= stop:
                    exit_px, why = o[j], '跳空停損'
                elif l[j] <= stop:
                    exit_px, why = stop, '停損'
            else:
                if l[j] <= stop:
                    exit_px, why = stop, '停損'
            if exit_px is not None and lock[j]:
                exit_px = None  # 跌停鎖死，賣不掉，順延
            if exit_px is not None:
                break
            hi_close = max(hi_close, c[j])
            stop = max(stop, hi_close - trail_atr * atr[j])
            if idle and j - e + 1 == idle and c[j] < entry + 0.5 * (entry - stop0):
                if j + 1 < len(df):
                    j += 1; exit_px, why = o[j], '沒發動'
                    break
            if j - e + 1 >= maxhold:
                if j + 1 < len(df):
                    j += 1; exit_px, why = o[j], '到期'
                else:
                    exit_px, why = c[j], '到期'
                break
            j += 1
        if exit_px is None:
            j = len(df) - 1; exit_px, why = c[j], '未平'
        if j > e and np.diff(df.index[e:j + 1].values).max() > np.timedelta64(12, 'D'):
            nxt = j + 1; continue  # 資料中斷（停牌/轉市場），丟棄
        net = exit_px * (1 - FEE - TAX - SLIP) - entry * (1 + FEE)
        trades.append(dict(date=df.index[e], exit=df.index[j], R=net / risk, ret=net / (entry * (1 + FEE)),
                           days=j - e + 1, why=why, risk_pct=risk / entry, entry=entry, stop0=stop0, exit_px=exit_px, atr=atr[i], val20=df.val20.values[i], ei=e, xi=j))
        nxt = j + 1
    return trades

def stats(t):
    if not len(t):
        return dict(n=0)
    R = t.R.values
    w = R[R > 0].sum(); ls = -R[R < 0].sum()
    return dict(n=len(R), 勝率=round((R > 0).mean() * 100, 1), 平均R=round(R.mean(), 3), 中位R=round(np.median(R), 2),
                獲利因子=round(w / ls, 2) if ls else None, 平均報酬pct=round(t.ret.mean() * 100, 2),
                平均天數=round(t.days.mean(), 1), 虧超過15R_pct=round((R < -1.5).mean() * 100, 2), 最差R=round(R.min(), 2),
                單筆風險中位pct=round(t.risk_pct.median() * 100, 1))

def main():
    mk = load(os.path.join(D, '^TWII.json'))
    mk['ma60'] = mk.c.rolling(60).mean(); mk['ma20'] = mk.c.rolling(20).mean()
    mgate = (mk.c > mk.ma60) & (mk.ma20 >= mk.ma20.shift(5))
    allt = []
    for f in sorted(os.listdir(D)):
        if f.startswith('^'):
            continue
        df = load(os.path.join(D, f))
        if len(df) < 300:
            continue
        df = indicators(df)
        for name, sg in signals(df, mgate).items():
            tr = simulate(df, sg.fillna(False))
            for t in tr:
                t['sym'] = f[:-5]; t['strat'] = name
            allt += tr
    T = pd.DataFrame(allt)
    T = T[T.date >= '2017-06-01']  # 指標暖機
    T.to_csv('trades.csv', index=False)
    rows = []
    for s, g in T.groupby('strat', sort=False):
        rows.append(dict(策略=s, **stats(g)))
    print('== 全期 2017-06～2026-12 ==')
    print(pd.DataFrame(rows).to_string(index=False))
    print('\n== 樣本內 2017-06～2021-12 / 樣本外 2022-01～2026-12 平均R ==')
    for s, g in T.groupby('strat', sort=False):
        a = stats(g[g.date < '2022-01-01']); b = stats(g[g.date >= '2022-01-01'])
        print(f"{s:28s} IS n={a.get('n')} R={a.get('平均R')} 勝率={a.get('勝率')} | OOS n={b.get('n')} R={b.get('平均R')} 勝率={b.get('勝率')}")
    print('\n== 逐年平均R ==')
    T['yr'] = T.date.dt.year
    print(T.pivot_table(index='strat', columns='yr', values='R', aggfunc='mean').round(2).to_string())
    print('\n== 極端行情：進場落在崩跌窗口 ==')
    W = {'2018-10 美中貿易戰': ('2018-09-20', '2018-10-31'), '2020-03 疫情': ('2020-02-10', '2020-03-31'),
         '2021-05 本土疫情': ('2021-04-20', '2021-05-20'), '2022 升息空頭': ('2022-01-01', '2022-10-31'),
         '2024-07/08 日圓套利平倉': ('2024-07-10', '2024-08-10'), '2025-04 對等關稅': ('2025-03-20', '2025-04-15'),
         '2026-11 本次回檔': ('2026-10-20', '2026-12-04')}
    for k, (a, b) in W.items():
        g = T[(T.date >= a) & (T.date <= b)]
        out = []
        for s, gg in g.groupby('strat', sort=False):
            out.append(f"{s.split('_')[0]}:n={len(gg)},R={gg.R.mean():.2f},最差={gg.R.min():.2f}")
        print(k, ' | '.join(out))

if __name__ == '__main__':
    main()
