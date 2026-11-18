import sys, json, numpy as np, cv2
from PIL import Image, ImageDraw
name, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
img = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255.
H, W = img.shape[:2]; d = np.load('depth/%s.npy' % name)
r, g, b = img[..., 0], img[..., 1], img[..., 2]; lum = .3 * r + .59 * g + .11 * b; mx = img.max(-1); mn = img.min(-1); sat = (mx - mn) / np.maximum(mx, 1e-3)
light = np.clip((lum - .62) / .25, 0, 1) * np.clip((r - b - .12) / .2, 0, 1)
light = cv2.GaussianBlur(light, (0, 0), 1.5)
leaf = np.clip((g - r * .92) / .08, 0, 1) * np.clip((g - b) / .08, 0, 1) * np.clip((sat - .12) / .1, 0, 1)
def poly(pts):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m).astype(np.float32) / 255.
CFG = {
    'midnight': dict(water=[[(0, 598), (1672, 598), (1672, 800), (0, 800)]], wd=.45, sky=[(0, 0), (1672, 0), (1672, 200), (0, 230)], leafd=.4),
    'mine': dict(water=[], sky=[(360, 0), (1672, 0), (1672, 90), (360, 110)], leafd=.4),
    'blank': dict(water=[[(1120, 560), (1672, 545), (1672, 800), (1180, 800)]], wd=.5, wx=[(1120, 470, 1600, 575)], sky=[(300, 0), (1672, 0), (1672, 230), (300, 250)], leafd=.45),
    'hq': dict(water=[], sky=[(0, 0), (1672, 0), (1672, 150), (0, 170)], leafd=.4),
    'hotel': dict(water=[[(330, 760), (1672, 745), (1672, 941), (330, 941)]], wd=.5, wx=[(590, 600, 1060, 860), (220, 900, 360, 941)], sky=[(240, 0), (1672, 0), (1672, 140), (240, 150)], leafd=.4),
}
if name == 'ferry':
    leaf = np.maximum(leaf * (d > .3), poly([(90, 0), (690, 0), (690, 160), (330, 170), (90, 240)]) * np.clip((lum - .05) / .1, 0, 1) * (d > .3) * np.clip((g - b) / .05, 0, 1))
    water = poly([(560, 455), (1672, 455), (1672, 941), (560, 941), (520, 700), (560, 640)])
    for bx in [(1240, 570, 1540, 730), (1405, 510, 1625, 605), (1275, 485, 1400, 540), (715, 465, 1190, 575), (540, 500, 790, 620)]:
        water *= 1 - poly([(bx[0], bx[1]), (bx[2], bx[1]), (bx[2], bx[3]), (bx[0], bx[3])])
    water *= 1 - np.clip(light * 2, 0, 1) * (lum > .7)
    sky = poly([(180, 0), (1672, 0), (1672, 95), (1150, 90), (1000, 160), (800, 180), (560, 215), (300, 215), (180, 190)]) * (d < .06)
elif name == 'yuyu':
    leaf = leaf * np.maximum((d > .42), poly([(0, 0), (640, 0), (640, 150), (0, 420)]))
    water = poly([(0, 0), (1, 0), (1, 1)]) * 0
    sky = (d < .06) * poly([(0, 0), (1672, 0), (1672, 88), (1600, 85), (1500, 90), (1400, 100), (1300, 104), (1200, 96), (1100, 102), (1000, 97), (900, 104), (800, 110), (700, 104), (600, 120), (500, 117), (300, 117), (0, 132)])
else:
    c = CFG[name]
    leaf = leaf * (d > c['leafd'])
    water = np.zeros_like(d)
    for p in c['water']: water = np.maximum(water, poly(p))
    for bx in c.get('wx', []): water *= 1 - poly([(bx[0], bx[1]), (bx[2], bx[1]), (bx[2], bx[3]), (bx[0], bx[3])])
    if c['water']: water *= (d < c['wd']); water *= 1 - np.clip(light * 2, 0, 1) * (lum > .75)
    sky = (d < .06) * poly(c['sky'])
sky = cv2.GaussianBlur(sky.astype(np.float32), (0, 0), 6); water = cv2.GaussianBlur(water.astype(np.float32), (0, 0), 3); leaf = cv2.GaussianBlur(leaf.astype(np.float32), (0, 0), 1.2)
def ch(x): return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8), 'L').resize((W // 2, H // 2), Image.BILINEAR))
Image.fromarray(np.dstack([ch(water), ch(light), ch(leaf)]), 'RGB').save('%s/M.png' % out, optimize=True)
Image.fromarray(np.dstack([ch(d), ch(sky), ch(d * 0)]), 'RGB').save('%s/Dall.png' % out, optimize=True)
n, lab, st, cen = cv2.connectedComponentsWithStats((light > .5).astype(np.uint8))
blobs = sorted([(int(st[i, 4]), float(cen[i, 0]), float(cen[i, 1]), float(d[int(cen[i, 1]), int(cen[i, 0])])) for i in range(1, n) if st[i, 4] > 25], reverse=True)[:60]
cfg = json.load(open('%s/layers.json' % out)); cfg['glows'] = [[round(b[1]), round(b[2]), round(b[0] ** .5, 1), round(b[3], 3)] for b in blobs]; json.dump(cfg, open('%s/layers.json' % out, 'w'))
print(name, len(blobs))
