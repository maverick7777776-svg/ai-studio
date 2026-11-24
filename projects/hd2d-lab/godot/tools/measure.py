"""量測截圖：亮度 p1/p50/p99、標準差、HSV 飽和度平均、最暗 10% 平均 RGB（與審查代理同算法）。
用法：python3 tools/measure.py shots/round2-*.png"""
import sys
import numpy as np
from PIL import Image
print("| 圖 | p1 | p50 | p99 | 標準差 | 飽和度 | 暗部色 RGB |")
print("|---|---|---|---|---|---|---|")
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert("RGB")).astype(np.float32)
    y = .299 * a[..., 0] + .587 * a[..., 1] + .114 * a[..., 2]
    s = np.asarray(Image.open(f).convert("HSV"))[..., 1].astype(np.float32)
    p1, p50, p99 = np.percentile(y, [1, 50, 99])
    thr = np.percentile(y, 10)
    dark = a[y <= thr].mean(axis=0)
    name = f.split("/")[-1]
    print(f"| {name} | {p1:.0f} | {p50:.0f} | {p99:.0f} | {y.std():.0f} | {s.mean():.0f} | ({dark[0]:.0f}, {dark[1]:.0f}, {dark[2]:.0f}) |")
