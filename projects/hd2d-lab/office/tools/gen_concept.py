"""屋頂花園 2D 構圖色稿：400x225 低解析繪製，最近鄰放大 4 倍（1600x900）。
只定構圖、分層、主光方向與色盤，原創設計。用法：python3 tools/gen_concept.py roof-concept.png"""
import math, random, sys
from PIL import Image, ImageDraw, ImageFont
W, H = 400, 225
random.seed(1122)
img = Image.new("RGB", (W, H)); px = img.load(); d = ImageDraw.Draw(img)
def lerp(a, b, t): t = max(0, min(1, t)); return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
def shade(c, f): return tuple(max(0, min(255, int(v * f))) for v in c)
BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
HOR = 58  # 天空看板的海平線
# 1 天空：天頂藍紫 → 粉紫 → 海平線桃橘（太陽在左上，逆光）
ramp = [(0, (54, 58, 112)), (.45, (122, 92, 150)), (.75, (206, 134, 150)), (1, (240, 176, 128))]
def sky(t):
    for i in range(1, len(ramp)):
        if t <= ramp[i][0]: a, b = ramp[i - 1], ramp[i]; return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0]))
    return ramp[-1][1]
for y in range(HOR):
    for x in range(W):
        t = y / HOR + (BAY[(y & 3) * 4 + (x & 3)] / 16 - .5) * .08; c = sky(round(t * 9) / 9)
        g = math.exp(-((x - 70) ** 2 / 2600 + (y - 30) ** 2 / 500)); c = lerp(c, (255, 214, 170), round(g * 5) / 5 * .8)
        px[x, y] = c
d.ellipse([64, 25, 76, 37], fill=(255, 236, 200))
for cy, th in [(18, 3), (34, 2), (44, 2)]:  # 細長晚霞雲帶
    for x in range(0, W, 2):
        n = math.sin(x * .05 + cy) + math.sin(x * .13 + cy * 2) * .5
        if n > .2: d.rectangle([x, cy + int(n * 2), x + 1, cy + int(n * 2) + th], fill=(250, 190, 160) if x < 200 else (176, 116, 150))
# 海與港（左）、柴山剪影、遠方城市帶與高塔
for y in range(HOR, HOR + 10):
    for x in range(W): px[x, y] = lerp((150, 110, 140), (92, 80, 120), (y - HOR) / 10)
for y in range(HOR, HOR + 10, 2): d.line([66 - (y - HOR), y, 74 + (y - HOR), y], fill=(255, 210, 160))
d.polygon([(0, HOR), (10, 44), (34, 40), (52, 48), (64, HOR)], fill=(84, 70, 112))
for x in range(60, W, 3):
    h = random.randint(2, 9); d.rectangle([x, HOR - h + 4, x + 2, HOR + 6], fill=(92, 82, 124))
    if random.random() < .3: px[x + 1, HOR + 2] = (255, 214, 150)
d.rectangle([286, 22, 291, HOR], fill=(88, 78, 120)); d.rectangle([284, 18, 293, 24], fill=(96, 86, 128)); px[288, 16] = (255, 80, 70)
for cx in (96, 112): d.line([cx, HOR, cx, 46], fill=(80, 74, 110)); d.line([cx - 6, 46, cx + 8, 46], fill=(80, 74, 110))
# 2 中景城市：兩層逆光樓（冷紫剪影，頂緣暖光，零星窗燈）
for layer, (y0, col) in enumerate([(64, (78, 70, 108)), (74, (58, 52, 86))]):
    x = -10
    while x < W:
        w = random.randint(14, 36); top = y0 + random.randint(-10 + layer * 4, 6)
        d.rectangle([x, top, x + w, 96], fill=col); d.line([x, top, x + w, top], fill=(230, 160, 130))
        for wy in range(top + 3, 96, 5):
            for wx in range(x + 2, x + w - 1, 4):
                if random.random() < .12: d.rectangle([wx, wy, wx + 1, wy + 1], fill=(255, 200, 130))
        x += w + random.randint(1, 4)
# 3 屋頂地面（濕的防水漆＋步道磚），女兒牆
for y in range(92, H):
    for x in range(W):
        t = (y - 92) / (H - 92); px[x, y] = lerp((96, 104, 100), (70, 80, 78), t)
d.rectangle([0, 90, W, 95], fill=(170, 160, 146)); d.line([0, 90, W, 90], fill=(214, 196, 170))
for y in range(150, 162, 4): d.line([0, y, W, y], fill=(120, 116, 108))
# 水窪：倒映粉紫天空
for (cx, cy, rx, ry) in [(150, 176, 34, 7), (250, 186, 40, 8), (60, 196, 26, 6), (330, 170, 22, 5), (200, 208, 30, 6)]:
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(150, 116, 150)); d.line([cx - rx + 6, cy - 1, cx + rx - 8, cy - 1], fill=(214, 160, 160))
# 4 後排：太陽能板（左，冷色反光）、水泥蓄水塔（中右）、冷氣與樓梯間（右）
for i in range(6):
    x = 40 + i * 24; d.polygon([(x, 104), (x + 22, 104), (x + 20, 96), (x + 2, 96)], fill=(70, 86, 132)); d.line([x + 2, 97, x + 20, 97], fill=(170, 170, 210))
d.rectangle([196, 70, 232, 98], fill=(150, 144, 132)); d.rectangle([196, 70, 232, 73], fill=(176, 168, 152)); d.rectangle([200, 98, 204, 108], fill=(110, 104, 96)); d.rectangle([224, 98, 228, 108], fill=(110, 104, 96))
for y in range(74, 108, 3): d.line([228, y, 231, y], fill=(80, 76, 72))
d.line([150, 84, 198, 84], fill=(60, 60, 60))
for i, c in enumerate([(240, 240, 230), (240, 200, 90), (150, 190, 220)]): d.rectangle([160 + i * 12, 84, 167 + i * 12, 94], fill=c)
for i in range(3): d.rectangle([250 + i * 22, 92, 268 + i * 22, 104], fill=(214, 206, 186)); d.ellipse([254 + i * 22, 94, 264 + i * 22, 102], fill=(70, 70, 76))
d.rectangle([330, 66, 400, 104], fill=(176, 168, 150)); d.rectangle([346, 80, 358, 104], fill=(90, 70, 60)); d.rectangle([370, 78, 384, 88], fill=(120, 140, 150))
d.rectangle([314, 60, 320, 100], fill=(170, 176, 180))
for k in range(6): d.ellipse([310 + k * 3, 52 - k * 6, 322 + k * 4, 60 - k * 6], fill=(196, 180, 190))
d.rectangle([272, 86, 282, 92], fill=(30, 28, 34))  # 冷氣上的賓士貓
# 5 中景：藤架＋九重葛（左）、角色（左三分點）、菜箱與波斯菊（中右）
d.rectangle([40, 96, 44, 140], fill=(96, 74, 58)); d.rectangle([118, 96, 122, 140], fill=(96, 74, 58)); d.rectangle([36, 94, 126, 99], fill=(120, 92, 70))
for k in range(60):
    x, y = random.randint(30, 132), random.randint(84, 104); r = random.randint(3, 7)
    d.ellipse([x - r, y - r // 2, x + r, y + r // 2], fill=random.choice([(52, 86, 52), (70, 110, 60), (196, 58, 120), (226, 92, 150)]))
d.rectangle([60, 128, 100, 132], fill=(130, 100, 76))
for (x, y) in [(30, 110), (126, 120), (24, 140)]:
    d.ellipse([x - 9, y - 18, x + 9, y + 4], fill=(48, 84, 50))
d.rectangle([150, 128, 196, 140], fill=(122, 92, 66)); d.rectangle([206, 128, 252, 140], fill=(122, 92, 66))
for k in range(40):
    x = random.randint(150, 252); y = random.randint(118, 130); d.ellipse([x - 3, y - 2, x + 3, y + 2], fill=random.choice([(60, 110, 60), (90, 140, 70), (120, 70, 110)]))
d.rectangle([270, 126, 340, 138], fill=(146, 92, 76))
for k in range(30):
    x = random.randint(272, 338); y = random.randint(104, 124); d.line([x, y, x, 126], fill=(70, 110, 60)); d.rectangle([x - 1, y - 1, x + 1, y + 1], fill=random.choice([(240, 150, 190), (250, 236, 240), (210, 70, 140)]))
# 角色：白襯衫、綠圍裙、澆水壺（2 頭身）
cx, cy = 134, 140
d.ellipse([cx - 8, cy - 34, cx + 8, cy - 18], fill=(240, 196, 160)); d.chord([cx - 9, cy - 36, cx + 9, cy - 20], 180, 360, fill=(42, 36, 50))
d.rectangle([cx - 6, cy - 18, cx + 6, cy - 6], fill=(240, 238, 230)); d.rectangle([cx - 4, cy - 14, cx + 5, cy - 3], fill=(62, 122, 100))
d.rectangle([cx - 4, cy - 6, cx - 1, cy], fill=(100, 110, 136)); d.rectangle([cx + 1, cy - 6, cx + 4, cy], fill=(100, 110, 136))
d.rectangle([cx + 7, cy - 13, cx + 14, cy - 8], fill=(60, 154, 140)); d.line([cx + 14, cy - 11, cx + 19, cy - 8], fill=(60, 154, 140))
for k in range(5): px[cx + 19 + k % 2, cy - 6 + k] = (190, 220, 240)
d.line([cx - 6, cy - 34, cx - 8, cy - 22], fill=(255, 200, 150))  # 逆光邊緣光
d.ellipse([cx - 9, cy - 1, cx + 9, cy + 3], fill=(48, 54, 56))
# 6 體積光：從左上逆光斜射向右下（穿過藤架）
ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
for k, (x0, w) in enumerate([(40, 8), (70, 6), (100, 10)]):
    od.polygon([(x0, 96), (x0 + w, 96), (x0 + w + 90, H), (x0 + 70, H)], fill=(255, 200, 150, 34))
img = Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB"); d = ImageDraw.Draw(img); px = img.load()
# 7 前景失焦：左下花箱與狼尾草、左上垂下的九重葛（大色塊）
d.rectangle([0, 196, 110, H], fill=(46, 44, 42))
for k in range(22):
    x = random.randint(0, 110); d.line([x, 196, x + random.randint(-8, 8), 160 + random.randint(0, 20)], fill=(64, 72, 46), width=3)
    if k % 3 == 0: d.ellipse([x - 4, 156, x + 6, 170], fill=(230, 206, 170))
for k in range(16):
    x, y = random.randint(0, 80), random.randint(0, 34); d.ellipse([x - 9, y - 6, x + 9, y + 6], fill=random.choice([(34, 52, 36), (150, 44, 96)]))
# 8 色盤
pal = [((54, 58, 112), "天頂藍紫"), ((206, 134, 150), "晚霞粉"), ((240, 176, 128), "桃橘"), ((96, 104, 100), "防水漆灰綠"), ((196, 58, 120), "九重葛"), ((60, 154, 140), "點綴青綠")]
big = img.resize((W * 4, H * 4), Image.NEAREST); bd = ImageDraw.Draw(big)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc", 20)
except Exception: font = ImageFont.load_default()
for i, (c, n) in enumerate(pal):
    x = 1600 - 6 * 120 + i * 120 - 10; bd.rectangle([x, 820, x + 100, 860], fill=c, outline=(20, 18, 24), width=2); bd.text((x, 864), n, fill=(240, 232, 220), font=font)
for (x, y, t) in [(250, 40, "主光：低角度夕陽（左上逆光）"), (720, 190, "天空看板＋遠景高塔／港口"), (720, 300, "中景城市兩層剪影"), (160, 430, "藤架＋九重葛"), (560, 590, "角色（左三分點）澆花"), (900, 690, "雨後水窪反射"), (20, 760, "失焦前景")]:
    bd.text((x + 2, y + 2), t, fill=(0, 0, 0), font=font); bd.text((x, y), t, fill=(255, 246, 230), font=font)
big.save(sys.argv[1] if len(sys.argv) > 1 else "roof-concept.png")
