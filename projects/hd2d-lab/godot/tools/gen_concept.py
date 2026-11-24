"""鷺汀坡 2D 構圖色稿：以 400x225 低解析度繪製，再最近鄰放大 4 倍（1600x900）。
只是構圖／分層／主光方向／色盤的關鍵畫面草稿，原創設計。"""
import random, math, sys
from PIL import Image, ImageDraw, ImageFilter
W, H = 400, 225
random.seed(7)
img = Image.new("RGB", (W, H))
px = img.load()
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
# 1 天空：上方藍紫 → 中段粉橘 → 地平線暖金
for y in range(H):
    t = y / 110
    if t < 0.5: c = lerp((58, 64, 112), (196, 120, 128), t / 0.5)
    else: c = lerp((196, 120, 128), (250, 196, 128), min(1, (t - 0.5) / 0.5))
    for x in range(W): px[x, y] = c
d = ImageDraw.Draw(img)
# 晚霞雲（柔和塊狀）
for i in range(26):
    cx, cy = random.randint(0, W), random.randint(8, 70)
    for k in range(6):
        r = random.randint(5, 14)
        ox, oy = cx + random.randint(-18, 18), cy + random.randint(-4, 4)
        d.ellipse([ox - r * 1.6, oy - r * .6, ox + r * 1.6, oy + r * .6], fill=(244, 170, 150) if oy < 40 else (252, 208, 160))
        d.ellipse([ox - r * 1.5, oy, ox + r * 1.5, oy + r * .6], fill=(170, 108, 132))
# 2 遠山（兩層，空氣透視）
def ridge(base, amp, col, seed, freq):
    random.seed(seed)
    ph = [random.random() * 6 for _ in range(3)]
    pts = [(0, H)]
    for x in range(0, W + 1, 2):
        y = base - amp * (0.5 * math.sin(x * freq + ph[0]) + 0.3 * math.sin(x * freq * 2.3 + ph[1]) + 0.2 * math.sin(x * freq * 5.1 + ph[2]))
        pts.append((x, int(y)))
    pts.append((W, H)); d.polygon(pts, fill=col)
ridge(92, 14, (178, 128, 150), 1, 0.012)
ridge(104, 10, (132, 100, 136), 2, 0.02)
# 3 坡頂屋列剪影＋電線桿＋檳榔樹
for i in range(14):
    x = i * 30 + random.randint(-6, 6); w = random.randint(18, 28); h = random.randint(10, 18)
    d.rectangle([x, 112 - h, x + w, 120], fill=(92, 72, 104))
    d.polygon([(x - 2, 112 - h), (x + w // 2, 104 - h), (x + w + 2, 112 - h)], fill=(70, 56, 88))
    if random.random() < .6: d.rectangle([x + 5, 114 - h + 4, x + 7, 114 - h + 6], fill=(255, 200, 110))
for x in (150, 260, 345):
    d.line([x, 70, x, 120], fill=(54, 44, 70), width=2); d.line([x - 6, 76, x + 6, 76], fill=(54, 44, 70))
for x0, x1 in ((150, 260), (260, 345), (0, 150), (345, 400)):
    for k in range(2):
        pts = [(x0 + (x1 - x0) * t / 20, 77 + k * 3 + 6 * math.sin(math.pi * t / 20)) for t in range(21)]
        d.line(pts, fill=(54, 44, 70))
for x in (200, 214, 312):
    d.line([x, 66, x + 1, 118], fill=(70, 66, 80)); 
    for a in range(7):
        ang = a / 7 * math.pi * 2
        d.line([x, 66, x + 9 * math.cos(ang), 66 + 4 * math.sin(ang) + 2], fill=(60, 84, 70), width=2)
# 4 中景：紅磚老屋＋木騎樓＋鐵皮雨棚
d.rectangle([150, 100, 250, 182], fill=(156, 72, 56))
for y in range(100, 182, 3):
    for x in range(150 + (y // 3 % 2) * 3, 250, 6): d.point((x, y), fill=(120, 54, 48))
d.polygon([(142, 102), (200, 78), (258, 102)], fill=(40, 40, 54))
for y in range(82, 102, 3): d.line([(200 - (y - 78) * 2.3, y), (200 + (y - 78) * 2.3, y)], fill=(58, 58, 74))
d.rectangle([170, 112, 186, 128], fill=(255, 196, 110)); d.rectangle([214, 112, 230, 128], fill=(255, 176, 90))
d.line([178, 112, 178, 128], fill=(90, 56, 40)); d.line([170, 120, 186, 120], fill=(90, 56, 40))
d.rectangle([188, 150, 204, 182], fill=(72, 48, 40)); d.rectangle([218, 152, 236, 166], fill=(220, 150, 80))
d.polygon([(212, 146), (242, 146), (246, 152), (208, 152)], fill=(132, 120, 116))
d.rectangle([250, 130, 300, 182], fill=(112, 76, 52)); d.polygon([(246, 132), (304, 124), (306, 130), (246, 138)], fill=(150, 132, 120))
for x in (252, 298): d.rectangle([x, 130, x + 2, 182], fill=(82, 54, 38))
d.line([254, 144, 296, 144], fill=(70, 50, 40))
for x, c in ((260, (90, 140, 200)), (272, (240, 230, 210)), (284, (220, 110, 90))): d.rectangle([x, 145, x + 7, 155], fill=c)
d.rectangle([262, 168, 284, 180], outline=(40, 50, 60))  # 腳踏車示意
for x, c in ((160, (70, 140, 60)), (168, (120, 160, 90)), (238, (200, 60, 40))): d.rectangle([x, 176, x + 6, 182], fill=(150, 80, 50)); d.ellipse([x - 2, 168, x + 8, 177], fill=c)
d.rectangle([180, 182, 184, 183], fill=(60, 90, 200)); d.rectangle([186, 182, 190, 183], fill=(60, 90, 200))
d.rectangle([224, 92, 230, 102], fill=(130, 64, 54))
for k in range(5): d.ellipse([222 - k * 3, 84 - k * 6, 232 - k * 2, 90 - k * 6], fill=(200, 180, 190))
# 5 地面：濕石板＋水窪反射
d.rectangle([0, 182, W, H], fill=(76, 66, 80))
for y in range(184, H, 6):
    for x in range((y // 6 % 2) * 7, W, 14): d.rectangle([x, y, x + 12, y + 4], fill=(88, 78, 92))
d.ellipse([160, 196, 230, 206], fill=(240, 170, 130)); d.ellipse([170, 199, 214, 205], fill=(255, 200, 120))
# 6 右側水圳
d.polygon([(300, 182), (330, 182), (360, 225), (316, 225)], fill=(150, 110, 140))
for k in range(10):
    y = 186 + k * 4; d.line([(304 + k * 2, y), (324 + k * 3, y)], fill=(250, 190, 140) if k % 3 == 0 else (110, 90, 130))
d.line([(326, 190), (330, 200)], fill=(255, 210, 120))
# 7 左：大榕樹＋石階＋光束
d.polygon([(100, 182), (128, 182), (150, 130), (138, 130)], fill=(120, 110, 112))
for k in range(12): y = 182 - k * 4.4; d.line([(100 + k * 3.2, y), (128 + k * 1.8, y)], fill=(150, 136, 130))
d.rectangle([60, 110, 78, 182], fill=(84, 66, 58)); d.polygon([(56, 182), (82, 182), (78, 168), (60, 168)], fill=(84, 66, 58))
random.seed(3)
for i in range(240):
    a = random.random() * math.pi * 2; r = random.random() ** .5
    x = 66 + math.cos(a) * r * 80; y = 70 + math.sin(a) * r * 42
    c = random.choice([(46, 84, 60), (62, 104, 66), (90, 132, 70), (36, 62, 54)])
    if x < 40 and y < 70: c = (150, 168, 80)
    d.ellipse([x - 7, y - 5, x + 7, y + 5], fill=c)
for i in range(16):
    x = 20 + i * 8 + random.randint(-3, 3); d.line([x, 96, x + random.randint(-2, 2), 96 + random.randint(18, 60)], fill=(70, 58, 52))
over = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(over)
for k, (x0, w) in enumerate(((40, 10), (70, 7), (100, 12), (130, 6))):
    od.polygon([(x0, 60), (x0 + w, 60), (x0 + w + 130, 190), (x0 + 110, 190)], fill=(255, 210, 140, 52))
over = over.filter(ImageFilter.GaussianBlur(3)); img.paste(over, (0, 0), over); d = ImageDraw.Draw(img)
# 8 角色：2 頭身，草帽＋斜背書包＋黃雨鞋，站在石階下（左三分點）
cx, by = 134, 186
d.ellipse([cx - 9, by - 27, cx + 9, by - 22], fill=(226, 190, 100))  # 帽簷
d.rectangle([cx - 5, by - 31, cx + 5, by - 25], fill=(214, 176, 90))
d.rectangle([cx - 5, by - 24, cx + 5, by - 16], fill=(246, 206, 170))
d.rectangle([cx - 6, by - 16, cx + 6, by - 6], fill=(70, 130, 140)); d.line([cx - 6, by - 16, cx + 6, by - 8], fill=(150, 80, 50))
d.rectangle([cx - 4, by - 6, cx - 1, by], fill=(240, 196, 40)); d.rectangle([cx + 1, by - 6, cx + 4, by], fill=(240, 196, 40))
d.line([cx - 9, by - 27, cx - 6, by - 16], fill=(255, 220, 150))  # 邊緣光
d.ellipse([cx - 8, by - 1, cx + 10, by + 2], fill=(52, 44, 64))
# 9 前景失焦：芒草、野薑花、竹籬（模糊）
fg = Image.new("RGBA", (W, H), (0, 0, 0, 0)); fd = ImageDraw.Draw(fg)
for i in range(60):
    x = random.randint(-10, 120) if i < 40 else random.randint(330, 410)
    h = random.randint(30, 70); fd.line([x, H, x + random.randint(-12, 12), H - h], fill=(54, 78, 52, 255), width=3)
    if random.random() < .5: fd.ellipse([x - 4, H - h - 6, x + 6, H - h + 4], fill=(230, 214, 190, 255))
for x in range(340, 400, 7): fd.rectangle([x, 160, x + 4, H], fill=(140, 120, 70, 255))
fd.rectangle([336, 176, 400, 180], fill=(120, 100, 60, 255))
for i in range(8): x = random.randint(10, 90); fd.ellipse([x, 190, x + 9, 197], fill=(250, 248, 236, 255))
fg = fg.filter(ImageFilter.GaussianBlur(2.2)); img.paste(fg, (0, 0), fg)
# 白鷺
d = ImageDraw.Draw(img)
for x, y in ((280, 52), (296, 58)): d.line([x - 5, y - 2, x, y, x + 5, y - 2], fill=(250, 246, 240), width=1)
# 暗角
vig = Image.new("L", (W, H), 0); vd = ImageDraw.Draw(vig); vd.ellipse([-60, -50, W + 60, H + 50], fill=255)
vig = vig.filter(ImageFilter.GaussianBlur(30)); dark = Image.new("RGB", (W, H), (30, 20, 46)); img = Image.composite(img, dark, vig)
img = img.resize((W * 4, H * 4), Image.NEAREST)
out = sys.argv[1] if len(sys.argv) > 1 else "concept-2d.png"
img.save(out); print("saved", out)
