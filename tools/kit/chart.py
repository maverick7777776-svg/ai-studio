#!/usr/bin/env python3
"""CSV 畫成圖表（中文字型用 Noto CJK）。參數：csv x欄 y欄[,欄] 種類 輸出png 標題"""
import json, sys
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager
import pandas as pd

csv, x, ys, kind, png, title = sys.argv[1:7]
df = pd.read_csv(csv)
x = x or df.columns[0]
ys = [c for c in (ys.split(',') if ys else df.select_dtypes('number').columns.drop(x, errors='ignore')) if c]
missing = [c for c in [x, *ys] if c not in df.columns]
if missing:
    print(json.dumps({'ok': False, 'summary': f'找不到欄位：{"、".join(missing)}', 'body': '有的欄位：' + '、'.join(df.columns)}, ensure_ascii=False)); sys.exit(1)
for name in ['Noto Sans CJK TC', 'Noto Sans CJK JP', 'Microsoft JhengHei', 'PingFang TC']:
    if any(f.name == name for f in font_manager.fontManager.ttflist):
        plt.rcParams['font.family'] = name; break
plt.rcParams['axes.unicode_minus'] = False
fig, ax = plt.subplots(figsize=(9, 5), dpi=150)
df.plot(x=x, y=ys, kind='bar' if kind == 'bar' else 'line', ax=ax, color=['#7a5cc2', '#222222', '#c9a7f5', '#8a8a8a'][:len(ys)])
ax.set_title(title or f'{"、".join(ys)}（依 {x}）'); ax.grid(alpha=.25); ax.spines[['top', 'right']].set_visible(False)
fig.tight_layout(); fig.savefig(png)
try:
    desc = df[ys].describe().round(2).to_markdown()
except ImportError:  # 沒裝 tabulate
    desc = '```\n' + df[ys].describe().round(2).to_string() + '\n```'
print(json.dumps({'ok': True, 'summary': f'已輸出 {png}（{len(df)} 筆）', 'body': f'![]({png})\n\n{desc}'}, ensure_ascii=False))
