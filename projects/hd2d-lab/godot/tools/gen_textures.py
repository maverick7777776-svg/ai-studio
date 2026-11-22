"""鷺汀坡：程式生成所有像素材質（原創）。
像素密度統一：24 texel / 公尺（場景裡用 uv 縮放或 pixel_size=1/24 對齊）。
用法：python3 tools/gen_textures.py assets/tex
"""
import math, os, random, sys
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else "assets/tex"
os.makedirs(OUT, exist_ok=True)
R = random.Random(20261119)


def save(img, name):
    img.save(os.path.join(OUT, name + ".png"))


def jitter(c, a=10, r=R):
    return tuple(max(0, min(255, int(v + r.randint(-a, a)))) for v in c[:3]) + tuple(c[3:])


def mix(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(len(a)))


def vnoise(w, h, cell, seed):
    rr = random.Random(seed)
    gw, gh = w // cell + 2, h // cell + 2
    g = [[rr.random() for _ in range(gw)] for _ in range(gh)]
    out = [[0.0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            fx, fy = x / cell, y / cell
            ix, iy = int(fx), int(fy)
            tx, ty = fx - ix, fy - iy
            tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
            # 平鋪：取模
            a = g[iy % (gh - 1)][ix % (gw - 1)]; b = g[iy % (gh - 1)][(ix + 1) % (gw - 1)]
            c = g[(iy + 1) % (gh - 1)][ix % (gw - 1)]; d = g[(iy + 1) % (gh - 1)][(ix + 1) % (gw - 1)]
            out[y][x] = (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty
    return out


# ---------- 建築材質 ----------
def brick():
    w = h = 48
    img = Image.new("RGB", (w, h)); p = img.load()
    mortar = (150, 132, 116)
    n = vnoise(w, h, 12, 1)
    reds = [(150, 62, 48), (162, 74, 54), (138, 56, 46), (170, 86, 62), (126, 52, 44)]
    for y in range(h):
        for x in range(w):
            p[x, y] = mortar
    for row in range(h // 4):
        off = 4 if row % 2 else 0
        for col in range(-1, w // 8 + 1):
            base = R.choice(reds)
            for yy in range(row * 4, row * 4 + 3):
                for xx in range(col * 8 + off, col * 8 + off + 7):
                    if 0 <= xx < w:
                        c = jitter(base, 6)
                        if yy == row * 4: c = mix(c, (200, 120, 90), .25)  # 頂緣受光
                        p[xx % w, yy] = c
    for y in range(h):  # 苔與水漬（下方綠、髒）
        for x in range(w):
            if n[y][x] > .72:
                p[x, y] = mix(p[x, y], (74, 92, 56), .45)
            elif n[y][x] < .2:
                p[x, y] = mix(p[x, y], (60, 44, 46), .3)
    save(img, "brick")


def roof_tile():
    w = h = 48
    img = Image.new("RGB", (w, h)); p = img.load()
    for y in range(h):
        for x in range(w):
            ry = y % 6; col = (x + (y // 6 % 2) * 3) % 6
            v = 44 + (5 - ry) * 4 - (8 if col in (0, 5) else 0)
            c = (v, v, v + 10)
            if ry == 0: c = (78, 78, 92)
            if ry == 5: c = (26, 26, 34)
            p[x, y] = jitter(c, 4)
    for i in range(14):  # 落葉與青苔斑
        x, y = R.randrange(w), R.randrange(h)
        p[x, y] = R.choice([(86, 104, 60), (120, 112, 60), (70, 90, 58)])
    save(img, "roof_tile")


def wood(name, base, dark, vertical=True):
    w = h = 48
    img = Image.new("RGB", (w, h)); p = img.load()
    for x in range(w):
        plank = x // 6
        pc = jitter(base, 10)
        for y in range(h):
            c = pc
            if x % 6 == 0: c = dark
            elif (y * 3 + plank * 17) % 23 < 2: c = mix(pc, dark, .5)  # 木紋
            p[x, y] = jitter(c, 3)
    if not vertical: img = img.rotate(90)
    save(img, name)


def metal():
    w = h = 48
    img = Image.new("RGB", (w, h)); p = img.load()
    n = vnoise(w, h, 8, 3)
    for y in range(h):
        for x in range(w):
            v = [150, 168, 142, 112][x % 4]
            c = (v - 6, v - 4, v)
            if n[y][x] > .6: c = mix(c, (150, 82, 46), (n[y][x] - .6) * 2.2)  # 鏽
            p[x, y] = jitter(c, 4)
    save(img, "metal")


def plaster(name, base):
    w = h = 48
    img = Image.new("RGB", (w, h)); p = img.load()
    n = vnoise(w, h, 10, hash(name) % 99)
    for y in range(h):
        for x in range(w):
            c = mix(base, (base[0] - 40, base[1] - 38, base[2] - 30), n[y][x] * .6)
            if y > 40: c = mix(c, (80, 84, 60), .3)
            p[x, y] = jitter(c, 4)
    for i in range(3):  # 裂縫
        x, y = R.randrange(w), R.randrange(h)
        for k in range(8):
            p[x % w, y % h] = (96, 88, 80); x += R.choice([-1, 0, 1]); y += 1
    save(img, name)


def stone_path():
    """石板路：96x96（4m），石縫有草與苔；另出 roughness/水窪遮罩（R=水窪 G=石縫）。"""
    w = h = 96
    img = Image.new("RGB", (w, h)); p = img.load()
    mask = Image.new("RGB", (w, h)); m = mask.load()
    n = vnoise(w, h, 24, 5); n2 = vnoise(w, h, 6, 6)
    y = 0
    rows = []
    while y < h:
        rh = R.choice([10, 12, 14]); rh = min(rh, h - y); rows.append((y, rh)); y += rh
    for (y0, rh) in rows:
        x = R.randrange(0, 12)
        while x < w + 12:
            sw = R.choice([14, 16, 18, 22])
            base = R.choice([(108, 100, 104), (96, 92, 100), (118, 108, 104), (90, 88, 94), (112, 104, 96)])
            for yy in range(y0, y0 + rh):
                for xx in range(x, x + sw):
                    X = xx % w
                    edge = yy == y0 or xx == x or yy == y0 + rh - 1 or xx == x + sw - 1
                    if edge:
                        c = R.choice([(50, 62, 46), (60, 74, 50), (44, 48, 46)])
                        m[X, yy] = (0, 255, 0)
                    else:
                        c = jitter(base, 5)
                        if yy == y0 + 1 or xx == x + 1: c = mix(c, (150, 140, 130), .35)
                        c = mix(c, (70, 66, 74), n2[yy][X] * .35)
                        m[X, yy] = (0, 0, 0)
                    p[X, yy] = c
            x += sw
    for yy in range(h):
        for xx in range(w):
            if n[yy][xx] > .5:
                r, g, b = m[xx, yy]; m[xx, yy] = (255, g, b)
    save(img, "stone_path"); save(mask, "stone_path_mask")


def steps():
    w = h = 48
    img = Image.new("RGB", (w, h)); p = img.load()
    for y in range(h):
        for x in range(w):
            c = (120, 114, 108) if (x // 12 + y // 6) % 2 else (128, 120, 112)
            if x % 12 == 0 or y % 6 == 0: c = (70, 78, 60)
            p[x, y] = jitter(c, 6)
    save(img, "stone_block")


def soil_grass():
    w = h = 48
    img = Image.new("RGB", (w, h)); p = img.load()
    n = vnoise(w, h, 12, 9)
    for y in range(h):
        for x in range(w):
            c = mix((58, 92, 52), (96, 120, 58), n[y][x])
            if R.random() < .08: c = (120, 140, 70)
            if R.random() < .03: c = (86, 70, 50)
            p[x, y] = c
    save(img, "grass_ground")


def bark():
    w, h = 24, 48
    img = Image.new("RGB", (w, h)); p = img.load()
    for x in range(w):
        for y in range(h):
            v = 86 + int(14 * math.sin(x * 1.3 + math.sin(y * .3) * 2))
            c = (v, v - 14, v - 26)
            if (x + y // 7) % 5 == 0: c = (60, 50, 44)
            p[x, y] = jitter(c, 5)
    save(img, "bark")


# ---------- 植物（RGBA 卡片） ----------
def leaf_clump(i, palette):
    s = 32
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0)); p = img.load()
    rr = random.Random(100 + i)
    for k in range(34):
        cx, cy = rr.gauss(16, 6), rr.gauss(16, 6)
        L = rr.randint(2, 4)
        ang = rr.random() * math.pi
        for t in range(-L, L + 1):
            for wv in (-1, 0, 1):
                x = int(cx + math.cos(ang) * t - math.sin(ang) * wv * .8)
                y = int(cy + math.sin(ang) * t + math.cos(ang) * wv * .8)
                if 0 <= x < s and 0 <= y < s:
                    shade = palette[min(len(palette) - 1, int((y / s) * len(palette) * .8 + rr.random() * 1.2))]
                    if wv == -1: shade = mix(shade, (210, 220, 130), .25)
                    p[x, y] = shade + (255,)
    save(img, f"leaf_clump{i}")


def roots():
    w, h = 16, 72
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = img.load()
    for r in range(5):
        x = R.randint(1, w - 2); L = R.randint(30, h)
        for y in range(L):
            if R.random() < .25: x += R.choice([-1, 1])
            x = max(0, min(w - 1, x))
            p[x, y] = jitter((96, 76, 62), 8) + (255,)
    save(img, "roots")


def grass_tuft():
    w, h = 24, 14
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = img.load()
    for b in range(16):
        x = R.uniform(2, w - 3); lean = R.uniform(-.5, .5); L = R.randint(5, 14)
        col = R.choice([(70, 110, 54), (94, 132, 60), (56, 90, 50), (120, 150, 70)])
        for t in range(L):
            X, Y = int(x + lean * t), h - 1 - t
            if 0 <= X < w and Y >= 0: p[X, Y] = mix(col, (190, 200, 110), t / L * .5) + (255,)
    save(img, "grass_tuft")


def pampas():
    """芒草：細長葉＋銀紫穗。"""
    w, h = 24, 48
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = img.load()
    for b in range(9):
        x = R.uniform(6, 18); lean = R.uniform(-.35, .35); L = R.randint(26, 46)
        for t in range(L):
            X, Y = int(x + lean * t + .004 * t * t * (1 if lean > 0 else -1)), h - 1 - t
            if 0 <= X < w and Y >= 0:
                if t > L - 10:  # 穗
                    c = mix((200, 180, 170), (238, 226, 214), R.random())
                    p[X, Y] = c + (255,)
                    if X + 1 < w and R.random() < .6: p[X + 1, Y] = (214, 196, 190, 255)
                else:
                    p[X, Y] = mix((70, 100, 60), (150, 150, 80), t / L) + (255,)
    save(img, "pampas")


def ginger_lily():
    """野薑花：寬葉＋白色蝴蝶狀花。"""
    w, h = 24, 40
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = img.load()
    d = ImageDraw.Draw(img)
    for k in range(3):
        x = 6 + k * 6
        d.line([x, h, x + R.randint(-2, 2), 10], fill=(64, 104, 58, 255))
        for j in range(3):
            y = R.randint(16, 34); dx = R.choice([-1, 1])
            d.polygon([(x, y), (x + dx * 7, y - 6), (x + dx * 3, y - 2)], fill=(80, 128, 62, 255))
    for k in range(4):
        cx, cy = R.randint(5, 18), R.randint(4, 12)
        for (ox, oy) in ((0, 0), (-2, -1), (2, -1), (0, -2), (-1, 1), (1, 1)):
            if 0 <= cx + ox < w and 0 <= cy + oy < h: p[cx + ox, cy + oy] = (250, 250, 240, 255)
        p[cx, cy] = (236, 214, 120, 255)
    save(img, "ginger_lily")


def flowers():
    w, h = 16, 16
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = img.load()
    for k in range(6):
        x = R.randint(1, 14); y0 = R.randint(4, 10)
        for y in range(y0, h): p[x, y] = (70, 110, 56, 255)
        c = R.choice([(240, 120, 150), (250, 220, 90), (250, 250, 240), (180, 130, 220)])
        for (ox, oy) in ((0, 0), (-1, 0), (1, 0), (0, -1)):
            if 0 <= x + ox < w: p[x + ox, y0 + oy] = c + (255,)
    save(img, "flowers")


def potted(name, leaf, accent=None):
    w, h = 16, 24
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img); p = img.load()
    d.polygon([(3, 15), (12, 15), (11, 23), (4, 23)], fill=(168, 90, 58, 255))
    d.line([3, 15, 12, 15], fill=(196, 120, 80, 255)); d.line([4, 22, 11, 22], fill=(120, 60, 44, 255))
    for k in range(40):
        x, y = int(R.gauss(7.5, 3)), int(R.gauss(9, 3.4))
        if 0 <= x < w and 0 <= y < 15: p[x, y] = jitter(leaf, 16) + (255,)
    if accent:
        for k in range(6):
            x, y = R.randint(3, 12), R.randint(3, 12)
            p[x, y] = accent + (255,)
    save(img, name)


def orchid():
    w, h = 16, 24
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img); p = img.load()
    d.rectangle([4, 17, 11, 23], fill=(70, 96, 120, 255)); d.line([4, 17, 11, 17], fill=(110, 140, 160, 255))
    d.polygon([(7, 17), (1, 13), (6, 15)], fill=(60, 110, 60, 255)); d.polygon([(8, 17), (14, 12), (9, 15)], fill=(70, 120, 64, 255))
    d.line([8, 16, 9, 6, 12, 3], fill=(80, 100, 60, 255))
    for (x, y) in ((9, 6), (11, 4), (13, 3), (10, 8)):
        for (ox, oy) in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)):
            if 0 <= x + ox < w: p[x + ox, y + oy] = (236, 210, 240, 255)
        p[x, y] = (200, 90, 160, 255)
    save(img, "pot_orchid")


# ---------- 角色（原創：草帽小孩、斜背書包、黃雨鞋） ----------
def character():
    """20x30。2 頭身：頭 ~14px、身 ~16px。另出 normal map（依輪廓鼓起）。"""
    w, h = 20, 30
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = img.load()
    O = (44, 34, 48, 255)
    rows = {}
    def put(x, y, c):
        if 0 <= x < w and 0 <= y < h: p[x, y] = c if len(c) == 4 else c + (255,)
    hat, hat_d, hat_b = (226, 188, 98), (182, 140, 70), (150, 70, 60)
    skin, skin_d = (246, 206, 170), (214, 162, 136)
    hair = (60, 44, 46)
    shirt, shirt_d = (236, 240, 232), (186, 196, 200)
    shorts = (64, 118, 140); bag = (184, 98, 54); bag_d = (140, 70, 40)
    boot, boot_d = (246, 196, 52), (200, 150, 30)
    # 帽頂
    for x in range(6, 14):
        for y in range(1, 5): put(x, y, hat if y > 1 else hat_d)
    for x in range(6, 14): put(x, 4, hat_b)  # 帽帶
    for x in range(2, 18): put(x, 5, hat); put(x, 6, hat_d)
    put(1, 6, hat_d); put(18, 6, hat_d)
    # 臉＋頭髮
    for y in range(7, 14):
        for x in range(4, 16):
            put(x, y, skin)
    for x in range(4, 16): put(x, 7, hair)
    for y in range(7, 12): put(4, y, hair); put(15, y, hair)
    put(5, 8, hair); put(14, 8, hair)
    put(7, 10, O); put(12, 10, O)  # 眼
    put(6, 11, (240, 150, 140)); put(13, 11, (240, 150, 140))  # 腮紅
    put(9, 12, skin_d); put(10, 12, skin_d)
    for x in range(5, 15): put(x, 13, skin_d)
    # 身體：白上衣
    for y in range(14, 21):
        for x in range(5, 15): put(x, y, shirt if x > 6 else shirt_d)
    for y in range(15, 20): put(4, y, skin); put(15, y, skin)  # 手臂
    put(4, 20, skin_d); put(15, 20, skin_d)
    # 斜背書包帶（右肩到左腰）＋書包
    for t in range(7):
        put(13 - t, 14 + t, bag_d)
    for y in range(19, 23):
        for x in range(3, 8): put(x, y, bag if y > 19 else bag_d)
    put(5, 21, (240, 220, 120))  # 釦
    # 短褲
    for y in range(21, 24):
        for x in range(6, 14): put(x, y, shorts)
    put(10, 22, (40, 80, 100)); put(10, 23, (40, 80, 100))
    # 腿＋雨鞋
    for y in range(24, 25):
        for x in (7, 8, 11, 12): put(x, y, skin)
    for y in range(25, 30):
        for x in (6, 7, 8, 11, 12, 13): put(x, y, boot if y < 29 else boot_d)
    put(6, 25, boot_d); put(13, 25, boot_d)
    # 外框
    src = img.copy(); sp = src.load()
    for y in range(h):
        for x in range(w):
            if sp[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    X, Y = x + dx, y + dy
                    if 0 <= X < w and 0 <= Y < h and sp[X, Y][3] > 0 and sp[X, Y][:3] != O[:3]:
                        p[x, y] = O; break
    save(img, "character")
    # idle 動畫：3 格（0 原樣、1 眨眼、2 草帽帶與衣角飄），每格 22px 寬、左右各留 1px 透明避免取樣滲色
    sheet = Image.new("RGBA", (66, h), (0, 0, 0, 0))
    f1 = img.copy(); q1 = f1.load()
    for x in (6, 7, 8, 11, 12, 13):
        if q1[x, 10][3] > 0: q1[x, 10] = skin + (255,)
    q1[7, 10] = (150, 100, 90, 255); q1[12, 10] = (150, 100, 90, 255)
    f2 = img.copy(); q2 = f2.load()
    q2[14, 5] = hat_b + (255,); q2[15, 4] = hat_b + (255,); q2[16, 4] = hat_b + (255,); q2[17, 3] = O
    q2[15, 20] = shirt_d + (255,); q2[14, 21] = shirt_d + (255,)
    for i, f in enumerate((img, f1, f2)):
        sheet.paste(f, (i * 22 + 1, 0))
    save(sheet, "character_sheet")
    # normal map：以距離輪廓的距離做鼓起
    a = [[1 if p[x, y][3] > 0 else 0 for x in range(w)] for y in range(h)]
    dist = [[0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if a[y][x]:
                dmin = 4
                for dy in range(-4, 5):
                    for dx in range(-4, 5):
                        X, Y = x + dx, y + dy
                        if not (0 <= X < w and 0 <= Y < h) or not a[Y][X]:
                            dmin = min(dmin, math.hypot(dx, dy))
                dist[y][x] = dmin
    nm = Image.new("RGB", (w, h), (128, 128, 255)); q = nm.load()
    for y in range(h):
        for x in range(w):
            if a[y][x]:
                gx = (dist[y][min(w - 1, x + 1)] - dist[y][max(0, x - 1)]) * .5
                gy = (dist[min(h - 1, y + 1)][x] - dist[max(0, y - 1)][x]) * .5
                nx, ny, nz = -gx, gy, 1.0
                L = math.sqrt(nx * nx + ny * ny + nz * nz)
                q[x, y] = (int((nx / L * .5 + .5) * 255), int((ny / L * .5 + .5) * 255), int((nz / L * .5 + .5) * 255))
    save(nm, "character_n")
    nsheet = Image.new("RGB", (66, h), (128, 128, 255))
    for i in range(3): nsheet.paste(nm, (i * 22 + 1, 0))
    save(nsheet, "character_sheet_n")


# ---------- 小物 ----------
def bicycle():
    w, h = 40, 24
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    fr = (56, 110, 96, 255); tire = (36, 34, 40, 255); chrome = (200, 200, 196, 255)
    for cx in (9, 30):
        d.ellipse([cx - 8, 7, cx + 8, 23], outline=tire); d.ellipse([cx - 7, 8, cx + 7, 22], outline=(70, 70, 76, 255))
        d.point((cx, 15), fill=chrome)
    d.line([9, 15, 18, 15, 26, 7, 14, 7, 9, 15], fill=fr); d.line([18, 15, 14, 5], fill=fr); d.line([26, 7, 30, 15], fill=fr)
    d.line([25, 7, 27, 2, 31, 2], fill=chrome); d.rectangle([11, 3, 16, 4], fill=(70, 50, 40, 255))
    d.rectangle([28, 4, 34, 7], outline=(120, 90, 60, 255))  # 菜籃
    save(img, "bicycle")


def slippers():
    w, h = 12, 6
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for x0 in (0, 6):
        d.rectangle([x0, 1, x0 + 4, 5], fill=(240, 240, 236, 255)); d.line([x0, 2, x0 + 4, 2], fill=(50, 90, 200, 255))
        d.line([x0 + 1, 3, x0 + 3, 3], fill=(50, 90, 200, 255))
    save(img, "slippers")


def cat():
    w, h = 16, 12
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img); p = img.load()
    c, cd = (230, 150, 70, 255), (180, 100, 50, 255)
    d.ellipse([3, 4, 13, 11], fill=c); d.rectangle([1, 2, 6, 7], fill=c)
    p[1, 1] = c; p[5, 1] = c; p[2, 4] = (40, 40, 40, 255); p[4, 4] = (40, 40, 40, 255)
    d.line([13, 9, 15, 5], fill=cd); d.line([6, 7, 11, 7], fill=cd)
    save(img, "cat")


def laundry():
    for name, col, shape in (("cloth_shirt", (110, 160, 210), "shirt"), ("cloth_towel", (240, 236, 220), "towel"),
                             ("cloth_pants", (200, 110, 90), "pants"), ("cloth_dress", (240, 200, 90), "towel")):
        w, h = 16, 20
        img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
        dark = tuple(int(v * .8) for v in col) + (255,)
        if shape == "shirt":
            d.polygon([(0, 2), (5, 0), (10, 0), (15, 2), (15, 6), (12, 6), (12, 17), (3, 17), (3, 6), (0, 6)], fill=col + (255,))
            d.line([7, 1, 7, 16], fill=dark)
        elif shape == "pants":
            d.polygon([(2, 0), (13, 0), (14, 19), (9, 19), (8, 6), (7, 6), (6, 19), (1, 19)], fill=col + (255,))
        else:
            d.rectangle([2, 0, 13, 16 if name == "cloth_towel" else 18], fill=col + (255,))
            for y in range(2, 16, 4): d.line([2, y, 13, y], fill=dark)
        save(img, name)


def windows():
    # 木格窗：亮（窗內暖燈）與暗。24x24 = 1m
    for name, glass in (("window_lit", (255, 196, 110)), ("window_dark", (40, 52, 70))):
        w = h = 24
        img = Image.new("RGBA", (w, h)); d = ImageDraw.Draw(img); p = img.load()
        d.rectangle([0, 0, w - 1, h - 1], fill=(96, 64, 44, 255))
        d.rectangle([2, 2, w - 3, h - 3], fill=glass + (255,))
        if name == "window_lit":
            for y in range(2, h - 2):
                for x in range(2, w - 2):
                    t = math.hypot(x - 12, y - 10) / 12
                    p[x, y] = mix((255, 226, 160), (220, 140, 70), min(1, t)) + (255,)
            d.rectangle([3, 3, 9, 12], fill=(200, 120, 70, 255))  # 窗簾
            d.rectangle([14, 13, 20, 21], fill=(150, 90, 60, 255))  # 室內剪影（櫃子）
        for x in (8, 15): d.line([x, 2, x, h - 3], fill=(76, 50, 36, 255))
        d.line([2, 12, w - 3, 12], fill=(76, 50, 36, 255))
        save(img, name)
    # 窗戶發光遮罩（emission）
    w = h = 24
    img = Image.new("RGB", (w, h), (0, 0, 0)); d = ImageDraw.Draw(img)
    d.rectangle([2, 2, w - 3, h - 3], fill=(255, 255, 255))
    for x in (8, 15): d.line([x, 2, x, h - 3], fill=(0, 0, 0))
    d.line([2, 12, w - 3, 12], fill=(0, 0, 0))
    save(img, "window_emit")


def door():
    w, h = 32, 56
    img = Image.new("RGB", (w, h), (84, 56, 40)); d = ImageDraw.Draw(img)
    d.rectangle([1, 1, 15, 54], outline=(60, 40, 30)); d.rectangle([16, 1, 30, 54], outline=(60, 40, 30))
    for y in (8, 28, 46): d.rectangle([4, y, 12, y + 12], outline=(110, 76, 52)); d.rectangle([19, y, 27, y + 12], outline=(110, 76, 52))
    d.rectangle([2, 0, 29, 2], fill=(180, 50, 40))  # 春聯橫批色塊
    d.rectangle([12, 26, 13, 28], fill=(210, 180, 90)); d.rectangle([18, 26, 19, 28], fill=(210, 180, 90))
    save(img, "door")


def sign():
    # 小招牌（抽象字形，非真字）
    w, h = 12, 30
    img = Image.new("RGB", (w, h), (196, 40, 40)); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w - 1, h - 1], outline=(240, 210, 120))
    for k, y in enumerate((4, 12, 20)):
        d.line([3, y, 8, y], fill=(250, 236, 180)); d.line([5, y - 1, 5, y + 4], fill=(250, 236, 180))
        d.line([3, y + 3, 8, y + 5 - k], fill=(250, 236, 180))
    save(img, "sign")


def chime():
    w, h = 8, 16
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.ellipse([1, 0, 6, 5], fill=(120, 200, 210, 255)); d.line([3, 5, 3, 10], fill=(220, 220, 220, 255))
    d.rectangle([1, 10, 5, 15], fill=(250, 236, 210, 255)); d.line([1, 12, 5, 12], fill=(220, 60, 60, 255))
    save(img, "chime")


def palm_crown():
    w, h = 40, 28
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = img.load()
    for k in range(9):
        ang = math.pi * (0.05 + 0.9 * k / 8)
        for t in range(19):
            x = int(20 + math.cos(ang) * t); y = int(10 - math.sin(ang) * t * .5 + (t * t) * .028)
            if 0 <= x < w and 0 <= y < h:
                p[x, y] = mix((54, 92, 58), (110, 140, 70), t / 19) + (255,)
                if y + 1 < h and t > 3: p[x, y + 1] = (46, 76, 50, 255)
    for x in range(18, 23):
        for y in range(10, 14): p[x, y] = (110, 120, 60, 255)
    save(img, "palm_crown")


def mountains():
    for name, w, h, seed, base, top in (("mtn_far", 256, 40, 11, (150, 120, 150), (190, 160, 176)),
                                       ("mtn_near", 256, 48, 12, (96, 92, 116), (130, 120, 140))):
        rr = random.Random(seed)
        img = Image.new("RGBA", (w, h), (0, 0, 0, 0)); p = img.load()
        ph = [rr.random() * 6 for _ in range(4)]
        for x in range(w):
            t = x / w * math.pi * 2
            y0 = h * (0.45 - 0.25 * math.sin(t * 2 + ph[0]) - 0.12 * math.sin(t * 5 + ph[1]) - 0.05 * math.sin(t * 13 + ph[2]))
            for y in range(max(0, int(y0)), h):
                c = mix(top, base, (y - y0) / h)
                if (x * 7 + y * 3) % 11 == 0: c = mix(c, (80, 100, 90), .3)
                p[x, y] = c + (255,)
        save(img, name)


# ---------- 粒子 ----------
def particles():
    # 落葉 4 格（2x2 atlas，8x8）
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); p = img.load()
    cols = [(196, 186, 80), (150, 170, 70), (210, 150, 60), (120, 150, 60)]
    for i in range(4):
        ox, oy = (i % 2) * 8, (i // 2) * 8
        for (x, y) in ((3, 1), (2, 2), (3, 2), (4, 2), (2, 3), (3, 3), (4, 3), (5, 3), (3, 4), (4, 4), (4, 5), (5, 6)):
            p[ox + x, oy + y] = cols[i] + (255,)
        p[ox + 3, oy + 2] = mix(cols[i], (255, 255, 200), .4) + (255,)
    save(img, "p_leaf")
    # 蝴蝶 2 格（翅開／翅合）8x8 each
    img = Image.new("RGBA", (16, 8), (0, 0, 0, 0)); p = img.load()
    y_ = (250, 230, 120, 255); o = (60, 40, 30, 255)
    for (x, y) in ((1, 2), (2, 1), (2, 2), (2, 3), (1, 4), (2, 4), (5, 1), (5, 2), (6, 2), (5, 3), (5, 4), (6, 4)): p[x, y] = y_
    for y in range(1, 6): p[3, y] = o; p[4, y] = o
    for (x, y) in ((3, 1), (4, 1), (3, 2), (4, 2), (3, 3), (4, 3)): p[8 + x, y] = y_
    for y in range(2, 6): p[8 + 3, y + 1] = o
    save(img, "p_butterfly")
    # 白鷺 2 格 16x10 each
    img = Image.new("RGBA", (32, 10), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    W_ = (250, 248, 242, 255); B = (230, 180, 60, 255)
    d.line([1, 2, 5, 5, 8, 5, 12, 5, 15, 2], fill=W_); d.line([4, 3, 7, 5], fill=W_); d.line([12, 3, 9, 5], fill=W_)
    d.line([8, 5, 8, 6], fill=W_); d.line([5, 6, 2, 8], fill=(60, 60, 60, 255))
    d.line([9, 5, 12, 4], fill=W_); d.point((13, 4), fill=B)
    d.line([16 + 1, 6, 16 + 5, 5, 16 + 8, 5, 16 + 12, 5, 16 + 15, 7], fill=W_); d.line([16 + 4, 6, 16 + 8, 4], fill=W_)
    d.line([16 + 9, 5, 16 + 12, 4], fill=W_); d.point((16 + 13, 4), fill=B)
    save(img, "p_egret")
    # 塵埃（2x2 實心＋十字光）
    img = Image.new("RGBA", (4, 4), (0, 0, 0, 0)); p = img.load()
    for (x, y) in ((1, 1), (2, 1), (1, 2), (2, 2)): p[x, y] = (255, 240, 200, 255)
    save(img, "p_dust")
    # 雨絲 2x16
    img = Image.new("RGBA", (2, 16), (0, 0, 0, 0)); p = img.load()
    for y in range(16): p[0, y] = (220, 230, 255, int(40 + 180 * y / 15))
    save(img, "p_rain")
    # 煙（柔和圓，像素化 16x16）
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); p = img.load()
    for y in range(16):
        for x in range(16):
            dd = math.hypot(x - 7.5, y - 7.5) / 7.5
            if dd < 1: p[x, y] = (255, 255, 255, int(255 * (1 - dd) ** 1.5 // 32 * 32))
    save(img, "p_smoke")
    # 水花 4x4
    img = Image.new("RGBA", (6, 4), (0, 0, 0, 0)); p = img.load()
    for (x, y) in ((0, 3), (1, 2), (2, 1), (3, 1), (4, 2), (5, 3)): p[x, y] = (230, 236, 255, 230)
    save(img, "p_splash")


def ui_icons():
    s = 12
    icons = {}
    sun = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(sun)
    d.ellipse([3, 3, 8, 8], fill=(255, 220, 110, 255))
    for (a, b, c, e) in ((5, 0, 6, 1), (5, 10, 6, 11), (0, 5, 1, 6), (10, 5, 11, 6)): d.rectangle([a, b, c, e], fill=(255, 220, 110, 255))
    icons["ui_day"] = sun
    dusk = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(dusk)
    d.pieslice([2, 3, 9, 10], 180, 360, fill=(255, 150, 90, 255)); d.line([0, 7, 11, 7], fill=(255, 200, 150, 255)); d.line([2, 9, 9, 9], fill=(200, 120, 140, 255))
    icons["ui_dusk"] = dusk
    moon = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(moon)
    d.ellipse([2, 1, 10, 9], fill=(230, 230, 255, 255)); d.ellipse([5, 0, 12, 7], fill=(0, 0, 0, 0))
    icons["ui_night"] = moon
    rain = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(rain)
    d.ellipse([1, 1, 10, 6], fill=(200, 210, 230, 255))
    for x in (3, 6, 9): d.line([x, 8, x - 1, 11], fill=(140, 180, 255, 255))
    icons["ui_rain"] = rain
    auto = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(auto)
    d.ellipse([1, 1, 10, 10], outline=(230, 230, 230, 255)); d.line([5, 5, 5, 2], fill=(230, 230, 230, 255)); d.line([5, 5, 8, 6], fill=(230, 230, 230, 255))
    icons["ui_auto"] = auto
    for k, v in icons.items(): save(v, k)


def noise_tex():
    """平鋪噪聲（水面法線、雲用）64x64 灰階。"""
    for name, cell, seed in (("noise_a", 8, 21), ("noise_b", 16, 22)):
        n1 = vnoise(64, 64, cell, seed); n2 = vnoise(64, 64, cell // 2, seed + 7)
        img = Image.new("L", (64, 64)); p = img.load()
        for y in range(64):
            for x in range(64): p[x, y] = int(255 * (n1[y][x] * .65 + n2[y][x] * .35))
        save(img, name)


brick(); roof_tile(); metal(); stone_path(); steps(); soil_grass(); bark()
wood("wood", (132, 92, 62), (84, 56, 40)); wood("wood_dark", (92, 64, 46), (60, 42, 32))
plaster("plaster", (214, 204, 186)); plaster("plaster_b", (196, 206, 196)); plaster("plaster_c", (224, 196, 168))
for i, pal in enumerate([[(110, 150, 70), (76, 120, 62), (52, 92, 56), (38, 70, 50)],
                         [(140, 168, 80), (96, 136, 66), (66, 106, 58), (44, 80, 52)],
                         [(90, 130, 66), (60, 100, 58), (44, 78, 52), (32, 58, 48)]]):
    leaf_clump(i, pal)
roots(); grass_tuft(); pampas(); ginger_lily(); flowers()
potted("pot_basil", (70, 128, 60)); potted("pot_chili", (60, 110, 56), (220, 40, 30)); orchid()
character(); bicycle(); slippers(); cat(); laundry(); windows(); door(); sign(); chime(); palm_crown(); mountains()
particles(); ui_icons(); noise_tex()


# ---------- 第 2 輪新增：貼花、台灣元素、四格白鷺 ----------
def egret4():
    """白鷺 4 格拍翅（每格 24x12）。"""
    img = Image.new("RGBA", (96, 12), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    W_ = (252, 250, 244, 255); S = (200, 204, 214, 255); B = (236, 186, 60, 255); K = (50, 50, 56, 255)
    wings = [(-5, -4), (-2, -5), (2, 1), (-1, -2)]
    for i, (a, b) in enumerate(wings):
        ox = i * 24
        d.line([ox + 6, 7, ox + 15, 7], fill=W_); d.line([ox + 7, 8, ox + 14, 8], fill=S)  # 身
        d.line([ox + 15, 7, ox + 18, 5, ox + 20, 5], fill=W_); d.line([ox + 21, 5, ox + 23, 6], fill=B)  # 頸、喙
        d.line([ox + 6, 8, ox + 1, 10], fill=K)  # 腳
        d.line([ox + 9, 7, ox + 6 + a, 6 + b], fill=W_); d.line([ox + 12, 7, ox + 10 + a, 6 + b], fill=W_)
        d.line([ox + 10, 7, ox + 8 + a, 7 + b], fill=S)
    save(img, "p_egret4")


def decals():
    rr = random.Random(77)
    # 苔蘚斑 16x16
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); p = img.load()
    for k in range(60):
        x, y = int(rr.gauss(8, 3)), int(rr.gauss(8, 3))
        if 0 <= x < 16 and 0 <= y < 16: p[x, y] = rr.choice([(70, 104, 52), (90, 122, 56), (52, 84, 50)]) + (255,)
    save(img, "d_moss")
    # 裂縫 16x16
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); p = img.load()
    x, y = 2, 3
    for k in range(18):
        p[x % 16, y % 16] = (36, 32, 38, 255); x += 1; y += rr.choice([0, 0, 1, -1]); y = max(0, min(15, y))
        if k == 8:
            bx, by = x, y
            for j in range(5): p[bx % 16, min(15, by + j)] = (40, 36, 42, 255); bx += rr.choice([0, 1])
    save(img, "d_crack")
    # 落葉堆 16x16
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); p = img.load()
    for k in range(26):
        x, y = int(rr.gauss(8, 3)), int(rr.gauss(8, 2.5))
        c = rr.choice([(196, 186, 80), (160, 170, 70), (210, 150, 60), (140, 120, 60)])
        for (ox, oy) in ((0, 0), (1, 0)):
            if 0 <= x + ox < 16 and 0 <= y + oy < 16: p[x + ox, y + oy] = c + (255,)
    save(img, "d_leaves")
    # 接觸陰影（柔邊暗圓，像素化 4 階）
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0)); p = img.load()
    for y in range(16):
        for x in range(16):
            dd = math.hypot((x - 7.5) / 7.5, (y - 7.5) / 7.5)
            if dd < 1: p[x, y] = (10, 12, 24, int(((1 - dd) * 4) // 1 * 50))
    save(img, "d_shadow")
    # 水溝蓋（鑄鐵格柵）24x12
    img = Image.new("RGBA", (24, 12), (54, 52, 56, 255)); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 23, 11], outline=(84, 80, 82, 255))
    for x in range(3, 22, 3): d.line([x, 2, x, 9], fill=(16, 16, 20, 255))
    d.point((5, 1), fill=(140, 80, 50, 255)); d.point((17, 10), fill=(140, 80, 50, 255))
    save(img, "d_drain")


def taiwan_props():
    # 鐵窗花 28x30（白漆鐵條＋花紋，透明底）
    img = Image.new("RGBA", (28, 30), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    c = (226, 230, 226, 255); c2 = (170, 176, 176, 255)
    d.rectangle([0, 0, 27, 29], outline=c); d.rectangle([1, 1, 26, 28], outline=c2)
    for x in range(5, 27, 5): d.line([x, 1, x, 28], fill=c)
    d.line([1, 15, 26, 15], fill=c)
    for cx, cy in ((7, 8), (20, 8), (7, 22), (20, 22)):
        d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], outline=c)
        d.point((cx, cy), fill=(200, 80, 70, 255))
    save(img, "grille")
    # 機車 36x24（側面，紅色車殼）
    img = Image.new("RGBA", (36, 24), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for cx in (7, 28):
        d.ellipse([cx - 5, 13, cx + 5, 23], fill=(30, 30, 34, 255)); d.ellipse([cx - 2, 16, cx + 2, 20], fill=(150, 150, 150, 255))
    d.polygon([(4, 14), (12, 9), (24, 9), (31, 14), (26, 17), (10, 17)], fill=(190, 50, 46, 255))
    d.rectangle([12, 6, 23, 9], fill=(40, 36, 40, 255))
    d.line([27, 9, 30, 2], fill=(70, 70, 74, 255)); d.line([27, 2, 33, 2], fill=(60, 60, 64, 255))
    d.rectangle([31, 3, 34, 5], fill=(250, 236, 180, 255)); d.line([10, 17, 26, 17], fill=(120, 30, 30, 255))
    save(img, "scooter")
    # 水桶 10x12
    img = Image.new("RGBA", (10, 12), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.polygon([(0, 2), (9, 2), (8, 11), (1, 11)], fill=(60, 130, 190, 255)); d.line([0, 2, 9, 2], fill=(120, 180, 220, 255))
    d.arc([1, -3, 8, 5], 180, 360, fill=(200, 200, 200, 255))
    save(img, "bucket")
    # 竹畚箕 14x8
    img = Image.new("RGBA", (14, 8), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.polygon([(0, 7), (13, 7), (11, 1), (2, 1)], fill=(196, 168, 100, 255))
    for x in range(2, 12, 2): d.line([x, 2, x, 6], fill=(150, 120, 70, 255))
    save(img, "basket")
    # 土地公小祠正面 24x24（紅牆、燕尾小屋頂、內有暖光神龕）
    img = Image.new("RGBA", (24, 24), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.rectangle([3, 10, 20, 23], fill=(178, 52, 44, 255))
    d.polygon([(0, 10), (23, 10), (19, 4), (4, 4)], fill=(60, 60, 70, 255))
    d.point((0, 9), fill=(60, 60, 70, 255)); d.point((23, 9), fill=(60, 60, 70, 255))
    d.line([4, 4, 19, 4], fill=(230, 180, 60, 255))
    d.rectangle([8, 13, 15, 21], fill=(255, 180, 90, 255)); d.rectangle([10, 15, 13, 19], fill=(150, 80, 40, 255))
    d.rectangle([2, 21, 21, 23], fill=(120, 116, 110, 255))
    save(img, "shrine")
    # 小鳥（停在電線上）6x5
    img = Image.new("RGBA", (6, 5), (0, 0, 0, 0)); p = img.load()
    for (x, y) in ((1, 1), (2, 1), (1, 2), (2, 2), (3, 2), (4, 2), (2, 3), (3, 3), (5, 3)): p[x, y] = (40, 36, 44, 255)
    p[0, 1] = (200, 140, 60, 255)
    save(img, "bird")


def egret_stand():
    """第 3 輪：站在水圳裡的白鷺，3 格（每格 16x16）：0 站立 S 形頸、1 低頭啄水、2 展翅起跳。面向 +x。"""
    img = Image.new("RGBA", (48, 16), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    W_ = (252, 250, 244, 255); S = (196, 202, 216, 255); B = (236, 186, 60, 255); K = (40, 40, 46, 255)
    # 0 站立
    o = 0
    d.ellipse([o + 3, 7, o + 10, 10], fill=W_); d.line([o + 4, 10, o + 9, 10], fill=S)
    d.line([o + 9, 7, o + 10, 5, o + 9, 3, o + 10, 1], fill=W_); d.line([o + 10, 7, o + 11, 5, o + 10, 3, o + 11, 1], fill=W_)
    d.line([o + 12, 1, o + 14, 2], fill=B); d.point((o + 11, 0), fill=W_)
    d.line([o + 2, 8, o + 1, 9], fill=S)  # 尾羽
    d.line([o + 6, 11, o + 6, 15], fill=K); d.line([o + 8, 11, o + 8, 15], fill=K)
    # 1 低頭啄水
    o = 16
    d.ellipse([o + 3, 7, o + 10, 10], fill=W_); d.line([o + 4, 10, o + 9, 10], fill=S)
    d.line([o + 2, 7, o + 1, 6], fill=S)
    d.line([o + 10, 8, o + 12, 10, o + 13, 12], fill=W_); d.line([o + 10, 9, o + 12, 11, o + 14, 12], fill=W_)
    d.line([o + 14, 13, o + 15, 15], fill=B)
    d.line([o + 6, 11, o + 6, 15], fill=K); d.line([o + 8, 11, o + 8, 15], fill=K)
    # 2 展翅起跳
    o = 32
    d.ellipse([o + 4, 8, o + 10, 11], fill=W_)
    d.line([o + 10, 8, o + 12, 6, o + 12, 4], fill=W_); d.line([o + 13, 4, o + 15, 5], fill=B)
    d.polygon([(o + 5, 8), (o + 1, 1), (o + 3, 0), (o + 9, 7)], fill=W_); d.line([o + 1, 1, o + 4, 6], fill=S)
    d.polygon([(o + 7, 8), (o + 8, 2), (o + 10, 2), (o + 10, 8)], fill=S)
    d.line([o + 6, 12, o + 4, 15], fill=K); d.line([o + 8, 12, o + 7, 15], fill=K)
    save(img, "egret_stand")


egret4(); decals(); taiwan_props(); egret_stand()
print("textures ->", OUT, len(os.listdir(OUT)))
