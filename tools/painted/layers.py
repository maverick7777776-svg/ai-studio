import sys, json, numpy as np, cv2
from PIL import Image
name, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
TH = [float(x) for x in sys.argv[4].split(',')]
img = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255.
H, W = img.shape[:2]
d = np.load('depth/%s.npy' % name)
d = cv2.medianBlur((d * 65535).astype(np.uint16), 5).astype(np.float32) / 65535.
def pushpull(a, valid):
    a = a.astype(np.float32); v = valid.astype(np.float32)
    if a.ndim == 2: a = a[..., None]
    lv = [(a * v[..., None], v)]
    while min(lv[-1][1].shape) > 2:
        s, w = lv[-1]
        h2, w2 = (s.shape[0] + 1) // 2 * 2, (s.shape[1] + 1) // 2 * 2
        s = np.pad(s, ((0, h2 - s.shape[0]), (0, w2 - s.shape[1]), (0, 0)), mode='edge'); w = np.pad(w, ((0, h2 - w.shape[0]), (0, w2 - w.shape[1])), mode='edge')
        s2 = s.reshape(h2 // 2, 2, w2 // 2, 2, -1).sum((1, 3)); ww = w.reshape(h2 // 2, 2, w2 // 2, 2).sum((1, 3))
        lv.append((s2, ww))
    sc, wc = lv[-1]; cur = sc / np.maximum(wc, 1e-6)[..., None]
    for s, w in reversed(lv[:-1]):
        up = cv2.resize(cur, (s.shape[1], s.shape[0]), interpolation=cv2.INTER_LINEAR)
        if up.ndim == 2: up = up[..., None]
        k = np.clip(w, 0, 1)[..., None]
        cur = np.where(w[..., None] > 1e-6, s / np.maximum(w, 1e-6)[..., None], up) * k + up * (1 - k)
    return cur[:a.shape[0], :a.shape[1]].squeeze()
K = len(TH) + 1; B = [0.] + TH + [1.0001]; cfg = {'w': W, 'h': H, 'layers': []}
for k in range(K):
    lo, hi = B[k], B[k + 1]
    farok = d < hi                                                  # 這層和更遠的像素可以拿來補
    near = cv2.dilate((~farok).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    col = img.copy(); dep = d.copy()
    if near.any() and k < K - 1:
        col = np.where(near[..., None], pushpull(img, ~near), img)
        dep = np.where(near, pushpull(d, ~near), d)
        dep = np.where(near, np.minimum(dep, hi - .002), dep)
    dep = np.clip(dep, lo, hi)
    if k == 0: a = np.ones_like(d)
    else:
        a = np.clip((d - lo) / .012 + .5, 0, 1)
        a = cv2.GaussianBlur(a, (3, 3), 0)
        a = np.maximum(a, near.astype(np.float32))                  # 被前景擋住的地方一律不透明（補好的畫面）
    rgba = np.dstack([col, a]); Image.fromarray((np.clip(rgba, 0, 1) * 255).astype(np.uint8), 'RGBA').save('%s/L%d.webp' % (out, k), quality=90, method=6)
    dn = (dep - lo) / max(1e-6, hi - lo); dn = cv2.GaussianBlur(dn, (5, 5), 0)
    Image.fromarray((np.clip(dn, 0, 1) * 255).astype(np.uint8), 'L').save('%s/D%d.png' % (out, k), optimize=True)
    cfg['layers'].append({'lo': lo, 'hi': min(hi, 1.)})
json.dump(cfg, open('%s/layers.json' % out, 'w'))
print(cfg)
