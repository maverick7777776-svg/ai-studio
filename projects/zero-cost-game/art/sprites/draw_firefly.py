"""畫螢火蟲像素動畫的 6 張原稿（32×32），交給 LibreSprite 組成 .ase 與精靈表。

跑法：python3 projects/zero-cost-game/art/sprites/draw_firefly.py 輸出資料夾
之後：libresprite -b 資料夾/firefly_0.png --save-as firefly.ase（LibreSprite 會把 0～5 自動當成同一段動畫）
彩圖師要手修就直接用 LibreSprite 開 firefly.ase。
"""
import math
import os
import sys

from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
os.makedirs(OUT, exist_ok=True)
N = 6
INK = (34, 28, 40, 255)
WING = (215, 235, 255, 215)
WING_EDGE = (120, 160, 220, 255)
GLOW = [(255, 250, 190), (230, 255, 120), (160, 240, 90), (90, 200, 80)]

for f in range(N):
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    px = im.load()
    pulse = 0.5 + 0.5 * math.sin(f / N * 2 * math.pi)
    cx, cy = 16, 17
    # 光暈：一圈圈往外淡，亮度跟著呼吸
    for y in range(32):
        for x in range(32):
            d = math.hypot(x - cx, (y - cy - 2) * 1.1)
            for k, (r, g, b) in enumerate(GLOW):
                rad = 2 + k * 1.7 + pulse * 1.2
                if d < rad:
                    a = int((240, 150, 85, 40)[k] * (0.5 + 0.5 * pulse))
                    if px[x, y][3] < a:
                        px[x, y] = (r, g, b, a)
                    break
    # 翅膀：上下拍
    up = f % 2 == 0
    for (sx, s) in ((-1, 'L'), (1, 'R')):
        for i in range(8):
            for j in range(4 - i // 3):
                x = cx + sx * (2 + i)
                y = cy - 3 - j - (i // 2 if up else -(i // 3))
                if 0 <= x < 32 and 0 <= y < 32:
                    px[x, y] = WING_EDGE if j == 0 or i == 7 else WING
    # 身體與頭
    for y in range(cy - 5, cy + 1):
        for x in range(cx - 1, cx + 1):
            px[x, y] = INK
    for (x, y) in ((cx - 1, cy - 6), (cx, cy - 6), (cx - 2, cy - 7), (cx + 1, cy - 7), (cx - 3, cy - 8), (cx + 2, cy - 8)):
        px[x, y] = INK
    # 發光的尾巴
    for y in range(cy + 1, cy + 4):
        for x in range(cx - 1, cx + 1):
            px[x, y] = (255, 255, 210, 255)
    im.save(os.path.join(OUT, f'firefly_{f}.png'))
print(f'FIREFLY_FRAMES {N} → {OUT}')
