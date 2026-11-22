"""截圖量測（沿用鷺汀坡 web 版的定義）：
luma（0–255）p1/p50/p99/std；satS＝HSV S 平均（0–255）；orange＝在 S>50 且 V>30 的有色像素中，色相落在 345°–45° 的比例。
用法：python3 tools/stats.py shots/roof-r1-*.png"""
import sys
import numpy as np
from PIL import Image
print("| 截圖 | p1 | p50 | p99 | std | satS | orange |")
print("|---|---|---|---|---|---|---|")
for f in sys.argv[1:]:
    im = Image.open(f).convert("RGB"); a = np.asarray(im).astype(np.float32)
    y = .299 * a[..., 0] + .587 * a[..., 1] + .114 * a[..., 2]
    hsv = np.asarray(im.convert("HSV")).astype(np.float32); h = hsv[..., 0] * 360 / 255; s = hsv[..., 1]; v = hsv[..., 2]
    col = (s > 50) & (v > 30); org = col & ((h >= 345) | (h <= 45))
    p1, p50, p99 = np.percentile(y, [1, 50, 99])
    print(f"| {f.split('/')[-1]} | {p1:.0f} | {p50:.0f} | {p99:.0f} | {y.std():.0f} | {s.mean():.0f} | {100 * org.sum() / max(1, col.sum()):.0f}% |")
