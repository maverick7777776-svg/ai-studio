"""數學層驗證：期望值、凱利、連敗機率、破產／回撤機率（以短期帳戶現行規則的歷史 R 序列做自助抽樣）。
python3 -I math_sim.py <trades.csv> <out.json>
「切 1,000 份」＝每筆風險 0.1%；對照 0.25%（季線下試跑）、0.5%（試跑）、1%（上限）、2%、半凱利、全凱利。
"""
import sys, json
import numpy as np, pandas as pd
T = pd.read_csv(sys.argv[1]); R = T.R.values; n = len(R)
rng = np.random.default_rng(20261208)
m, s = R.mean(), R.std(ddof=1); se = s / np.sqrt(n)
win = (R > 0).mean()
# 凱利：最大化 E[log(1+f·R)]（f＝每筆拿帳戶幾 % 當 1R 風險），用實際 R 分布而不是公式 p-q/b
fs = np.linspace(0.0005, 0.6, 1200)
def growth(Rs, f): x = 1 + f * Rs; return -np.inf if (x <= 0).any() else np.log(x).mean()
g = np.array([growth(R, f) for f in fs]); kelly = fs[g.argmax()]
R_low = R - m + (m - 1.96 * se)          # 期望值打到 95% 下緣（平移）
gl = np.array([growth(R_low, f) for f in fs]); kelly_low = fs[gl.argmax()] if gl.max() > 0 else 0.0
# 自助抽樣：每年筆數依歷史（含所有標的），模擬 3 年
per_year = n / ((pd.to_datetime(T.date).max() - pd.to_datetime(T.date).min()).days / 365.25)
N = int(round(per_year * 3)); SIMS = 20000
def mc(f, Rs=R, nn=N):
    eq = np.ones(SIMS); peak = eq.copy(); mdd = np.zeros(SIMS); streak = np.zeros(SIMS); maxst = np.zeros(SIMS)
    draws = rng.choice(Rs, size=(SIMS, nn), replace=True)
    for k in range(nn):
        r = draws[:, k]; eq = eq * (1 + f * r); eq = np.maximum(eq, 0)
        peak = np.maximum(peak, eq); mdd = np.minimum(mdd, eq / peak - 1)
        streak = np.where(r < 0, streak + 1, 0); maxst = np.maximum(maxst, streak)
    return dict(三年中位報酬pct=round((np.median(eq) - 1) * 100, 1), 三年5pct最差報酬pct=round((np.percentile(eq, 5) - 1) * 100, 1),
                回撤中位pct=round(np.median(mdd) * 100, 1), 回撤95pct=round(np.percentile(mdd, 5) * 100, 1),
                回撤超過10pct機率=round((mdd <= -0.10).mean() * 100, 1), 回撤超過20pct機率=round((mdd <= -0.20).mean() * 100, 1),
                腰斬機率=round((mdd <= -0.50).mean() * 100, 2), 三年內出現連虧10筆機率=round((maxst >= 10).mean() * 100, 1))
sizes = {'0.1%（切1000份）': 0.001, '0.25%（季線下試跑）': 0.0025, '0.5%（試跑）': 0.005, '1%（單筆上限）': 0.01, '2%': 0.02,
         f'半凱利 {kelly/2*100:.1f}%': kelly / 2, f'全凱利 {kelly*100:.1f}%': kelly}
res = {'樣本': dict(筆數=n, 期間=f'{T.date.min()}～{T.date.max()}', 每年筆數=round(per_year, 1), 模擬筆數_三年=N,
                   勝率pct=round(win * 100, 1), 平均R=round(m, 3), 平均R_95區間=[round(m - 1.96 * se, 3), round(m + 1.96 * se, 3)],
                   平均贏R=round(R[R > 0].mean(), 2), 平均輸R=round(R[R <= 0].mean(), 2), 最差R=round(R.min(), 2),
                   超過3R佔比pct=round((R > 3).mean() * 100, 1), 歷史最長連虧=int(max(len(x) for x in ''.join('L' if r < 0 else 'W' for r in R).split('W'))),
                   全凱利pct=round(kelly * 100, 1), 期望值打到95下緣的凱利pct=round(kelly_low * 100, 1))}
res['每筆風險比較（3年自助抽樣，2萬次）'] = {k: mc(f) for k, f in sizes.items()}
# 連虧機率（理論值，獨立假設）：N 筆內至少一次連虧 k 筆
def p_streak(q, nn, k):
    # 動態規劃：狀態＝目前連虧長度（<k）
    st = np.zeros(k); st[0] = 1.0; hit = 0.0
    for _ in range(nn):
        new = np.zeros(k); new[0] = st.sum() * (1 - q)
        new[1:] = st[:-1] * q; hit += st[-1] * q; st = new
    return hit
q = 1 - win
res['連虧機率（理論，獨立假設）'] = {f'{nn}筆內至少一次連虧{k}筆': round(p_streak(q, nn, k) * 100, 1)
                              for nn in (50, 100, 200) for k in (5, 8, 10)}
# 連錯十次會虧多少：(1-f)^10，加有效風險倍數（跳空／滑價：實際平均輸 R）
avg_loss = -R[R <= 0].mean(); worst_loss = -np.percentile(R[R <= 0], 5)
res['連錯十次的帳戶虧損pct'] = {k: dict(照計畫1R=round((1 - (1 - f) ** 10) * 100, 2), 照歷史平均輸R=round((1 - (1 - f * avg_loss) ** 10) * 100, 2),
                                     照最差5pct輸R=round((1 - (1 - f * worst_loss) ** 10) * 100, 2)) for k, f in list(sizes.items())[:5]}
# 照真實時間順序（依出場日排序，保留同時段一起虧的群聚），算各風險比例的實際最大回撤
Tc = T.sort_values('exit'); Rc = Tc.R.values
def path(f):
    eq = np.cumprod(1 + f * Rc); pk = np.maximum.accumulate(np.r_[1.0, eq])[1:]
    return round((eq / pk - 1).min() * 100, 1), round((eq[-1] - 1) * 100, 1)
st = ''.join('L' if r < 0 else 'W' for r in Rc); runs = sorted((len(x) for x in st.split('W')), reverse=True)[:3]
res['真實時間順序'] = {k: dict(最大回撤pct=path(f)[0], 累計報酬pct=path(f)[1]) for k, f in sizes.items()}
res['樣本']['依出場日最長連虧前三'] = runs
# 自我控制規則：連虧後減碼 vs 帳戶回撤 5% 後減半（真實順序）
def ctrl(f, rule):
    eq = pk = 1.0; mdd = 0.0; ls = 0; sc = 1.0
    for r in Rc:
        eq *= 1 + f * sc * r; pk = max(pk, eq); mdd = min(mdd, eq / pk - 1); ls = ls + 1 if r < 0 else 0
        if rule == '連虧3筆減半到下次賺': sc = 0.5 if ls >= 3 else (1.0 if r > 0 else sc)
        if rule == '回撤5%減半、回到高點恢復': sc = 0.5 if eq / pk - 1 <= -0.05 else 1.0
    return dict(最大回撤pct=round(mdd * 100, 1), 累計報酬pct=round((eq - 1) * 100, 1))
res['自我控制規則（真實順序）'] = {f'{int(f*1000)/10}%｜{r}': ctrl(f, r) for f in (0.005, 0.01) for r in ('不調整', '連虧3筆減半到下次賺', '回撤5%減半、回到高點恢復')}
res['樣本']['超過3R的單佔總R倍數'] = round(R[R > 3].sum() / R.sum(), 2)
json.dump(res, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
for k, v in res.items():
    print('==', k)
    print(pd.DataFrame(v).T.to_string() if isinstance(next(iter(v.values())), dict) else json.dumps(v, ensure_ascii=False))
