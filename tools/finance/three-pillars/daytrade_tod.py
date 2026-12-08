"""心理層「時間到就收工」驗證：當沖各進場時段的平均 R（Colab 當沖大量回測 trades.csv，去掉參數重複）。
python3 -I daytrade_tod.py <trades.csv>
"""
import sys
import pandas as pd
T = pd.read_csv(sys.argv[1], encoding='utf-8-sig')
T = T[T.strat != 'random'].drop_duplicates(['strat', 'day', 'sym', 'et', 'dir'])
t = pd.to_datetime(T.et); m = t.dt.hour * 60 + t.dt.minute
b = pd.cut(m, [540, 570, 600, 660, 720, 750, 810], right=False,
           labels=['09:00-09:30', '09:30-10:00', '10:00-11:00', '11:00-12:00', '12:00-12:30', '12:30後'])
g = T.groupby(b, observed=True).R.agg(筆數='count', 平均R='mean', 勝率=lambda x: (x > 0).mean() * 100)
print(g.round(3).to_string()); print('合計', len(T), '筆，', T.strat.nunique(), '種手法，', T.day.nunique(), '天')
