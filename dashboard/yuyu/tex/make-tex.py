# 把 GPT 畫的原圖（*.png）裁成可平鋪、調淡、縮小的 jpg。在這個資料夾裡跑：python3 make-tex.py
from PIL import Image, ImageDraw
import numpy as np, os
def sat(a, k, lift=1.0, gamma=1.0):
    L = (a * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    b = L + (a - L) * k
    return (255 * (np.clip(b / 255, 0, 1) ** gamma) * lift)
def tile_h(a, o):
    W = a.shape[1]; out = a[:, :W-o].copy().astype(float)
    w = np.linspace(0, 1, o)[None, :, None]
    out[:, :o] = a[:, :o] * w + a[:, W-o:] * (1 - w)
    return out
def tile_v(a, o):
    H = a.shape[0]; out = a[:H-o].copy().astype(float)
    w = np.linspace(0, 1, o)[:, None, None]
    out[:o] = a[:o] * w + a[H-o:] * (1 - w)
    return out
im = Image.open('interior-office.png').convert('RGB'); a = np.asarray(im, dtype=float)
band = a[0:930]
best = None
for P in range(1150, 1180):
    for x0 in range(0, 1536 - P - 26, 2):
        d = np.abs(band[:, x0] - band[:, x0 + P]).mean() + np.abs(band[:, x0 + 1] - band[:, x0 + P + 1]).mean()
        if best is None or d < best[0]: best = (d, P, x0)
d, P, x0 = best; print('office crop', best)
off = tile_h(band[:, x0:x0 + P + 24], 24)
off = sat(off, 0.62, 1.04, 0.85)
Image.fromarray(off.clip(0, 255).astype('uint8')).resize((1024, round(1024 * 930 / P)), Image.LANCZOS).save('office.jpg', quality=86)
lb = Image.open('interior-lobby.png').convert('RGB').crop((0, 0, 1536, 900))
m = Image.new('RGB', (3072, 900)); m.paste(lb, (0, 0)); m.paste(lb.transpose(Image.FLIP_LEFT_RIGHT), (1536, 0))
Image.fromarray(sat(np.asarray(m, dtype=float), 0.6, 1.02, 0.88).clip(0, 255).astype('uint8')).resize((2048, 600), Image.LANCZOS).save('lobby.jpg', quality=86)
fw = np.asarray(Image.open('fin-wood.png').convert('RGB'), dtype=float)[0:1024, 500:1060]
fw = sat(tile_v(tile_h(fw, 48), 64), 0.68, 1.0, 0.92)
Image.fromarray(fw.clip(0, 255).astype('uint8')).resize((256, 512), Image.LANCZOS).save('fin.jpg', quality=88)
st = np.asarray(Image.open('stone-panel.png').convert('RGB'), dtype=float)[0:1024, 256:1280]
st = tile_v(tile_h(st, 64), 64)
s = Image.fromarray(st.clip(0, 255).astype('uint8')).resize((512, 512), Image.LANCZOS)
dr = ImageDraw.Draw(s); dr.rectangle((0, 0, 511, 2), fill=(118, 116, 110)); dr.rectangle((0, 0, 2, 511), fill=(118, 116, 110))
s.save('stone.jpg', quality=88)
for n in ['office.jpg', 'lobby.jpg', 'fin.jpg', 'stone.jpg']: print(n, Image.open(n).size, os.path.getsize(n) // 1024, 'KB')
