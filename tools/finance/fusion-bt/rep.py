import pandas as pd
def st(g):
    """每組交易的統計：筆數、勝率、平均 R、中位 R、獲利因子、最差 R、跳空停損比例、平均持有天數。"""
    w=g.R>0
    return pd.Series(dict(n=len(g),win=w.mean(),avgR=g.R.mean(),medR=g.R.median(),pf=g.R[w].sum()/-g.R[~w].sum(),worstR=g.R.min(),gapLoss=(g.why=='gap').mean(),avgDays=g.days.mean(),retAvg=g.ret.mean()))
