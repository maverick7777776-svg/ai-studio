#!/usr/bin/env python3
"""上下分割紙紋海報（split paper poster）本機組圖工具。

版型（風格借鏡自網路範例，只學版型，不複製任何作品）：
  3:4 直式，上下兩半無縫相接。
  上半：原圖全出血。
  下半：米白紙紋底；主體去背放大置中，後方一條薄橫框放原場景的模糊裁切，
        主體上半部跳出框外（3D 跳出），底部淡入紙面並帶粒子與陰影；
        左上 3 行、右下 2 行（含「—」）大寫襯線淺灰寬字距小字。

用法：
  python3 tools/poster/split_paper_poster.py 照片.jpg 輸出.png \
      --tl "LINE ONE" "LINE TWO" "LINE THREE" \
      --br "— LINE FOUR" "LINE FIVE"

去背順序：--mask 給的遮罩 > 照片本身的透明通道 > rembg（pip install "rembg[cpu]"，
第一次會下載約 170MB 的 u2net 模型）。都沒有就無法去背，會直接報錯。
只需要 Pillow 與 numpy；rembg 選用。
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_CANDIDATES = [
    os.path.join(HERE, "fonts", "cormorant-garamond-latin-500-normal.woff"),
    "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
    "C:/Windows/Fonts/georgia.ttf",
    "C:/Windows/Fonts/times.ttf",
    "/System/Library/Fonts/Supplemental/Georgia.ttf",
]


def find_font(path, size):
    for p in ([path] if path else []) + FONT_CANDIDATES:
        if p and os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default(size)


def cover(img, w, h):
    """等比放大後置中裁切，填滿 w×h。"""
    s = max(w / img.width, h / img.height)
    r = img.resize((max(w, round(img.width * s)), max(h, round(img.height * s))), Image.LANCZOS)
    x, y = (r.width - w) // 2, (r.height - h) // 2
    return r.crop((x, y, x + w, y + h))


def paper(w, h, base=(236, 230, 220), seed=7):
    """米白紙紋：細顆粒＋低頻斑駁＋纖維＋邊緣微暗。"""
    rng = np.random.default_rng(seed)
    a = np.empty((h, w, 3), np.float32)
    a[:] = base
    grain = rng.normal(0, 3.2, (h, w)).astype(np.float32)
    low = Image.fromarray(rng.normal(128, 40, (h // 24 + 1, w // 24 + 1)).clip(0, 255).astype(np.uint8))
    low = np.asarray(low.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(30)), np.float32) - 128
    a += (grain + low * 0.08)[..., None]
    # 纖維
    fib = Image.new("L", (w, h), 128)
    d = ImageDraw.Draw(fib)
    for _ in range(int(w * h / 900)):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        ang, ln = rng.uniform(0, np.pi), rng.uniform(4, 22)
        v = int(rng.choice([108, 150]))
        d.line([(x, y), (x + np.cos(ang) * ln, y + np.sin(ang) * ln)], fill=v, width=1)
    fib = np.asarray(fib.filter(ImageFilter.GaussianBlur(0.6)), np.float32) - 128
    a += (fib * 0.18)[..., None]
    # 邊緣微暗
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    v = ((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2) ** 0.5
    a *= (1 - np.clip(v - 0.35, 0, 1) * 0.12)[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert("RGBA")


def get_mask(photo_rgba, mask_path):
    if mask_path:
        return Image.open(mask_path).convert("L").resize(photo_rgba.size)
    alpha = photo_rgba.getchannel("A")
    if alpha.getextrema()[0] < 250:
        return alpha
    try:
        from rembg import new_session, remove
    except ImportError:
        sys.exit('需要去背：請給 --mask，或用透明 PNG，或 pip install "rembg[cpu]"')
    return remove(photo_rgba.convert("RGB"), session=new_session("u2net")).getchannel("A")


def spaced(draw, xy, text, font, fill, tracking, anchor_right=False):
    """寬字距文字；回傳寬度。"""
    widths = [draw.textlength(ch, font=font) for ch in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x, y = xy
    if anchor_right:
        x -= total
    for ch, cw in zip(text, widths):
        draw.text((x, y), ch, font=font, fill=fill)
        x += cw + tracking
    return total


def build(args):
    W = args.width
    H = W * 4 // 3
    HALF = H // 2
    src = Image.open(args.photo).convert("RGBA")
    scene = src.copy()
    if args.backdrop:  # 透明圖的上半要有底色
        bd = Image.open(args.backdrop).convert("RGBA").resize(src.size)
        bd.alpha_composite(src)
        scene = bd
    elif src.getchannel("A").getextrema()[0] < 250:
        bd = Image.new("RGBA", src.size, (236, 230, 220, 255))
        bd.alpha_composite(src)
        scene = bd

    out = Image.new("RGBA", (W, H))
    # 上半：原圖全出血，與下半之間不留縫
    out.paste(cover(scene, W, HALF), (0, 0))
    # 下半：紙
    out.paste(paper(W, H - HALF, seed=args.seed), (0, HALF))

    # 主體去背
    mask = get_mask(src, args.mask)
    bbox = mask.point(lambda v: 255 if v > 24 else 0).getbbox()
    if not bbox:
        sys.exit("遮罩是空的，找不到主體")
    subj = scene.crop(bbox)
    sm = mask.crop(bbox)
    subj.putalpha(sm)

    bh = H - HALF
    s = min(bh * args.subject_h / subj.height, W * args.subject_w / subj.width)
    sw, sh = round(subj.width * s), round(subj.height * s)
    subj = subj.resize((sw, sh), Image.LANCZOS)
    sx = (W - sw) // 2
    sy = HALF + round(bh * args.subject_top)

    # 底部淡入紙面：漸層＋顆粒溶解
    rng = np.random.default_rng(args.seed)
    t = np.clip((np.arange(sh, dtype=np.float32) / sh - (1 - args.fade)) / args.fade, 0, 1)
    ramp = np.repeat((1 - t ** 1.15)[:, None], sw, 1)
    noise = Image.fromarray(rng.uniform(0, 255, (sh, sw)).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    noise = np.asarray(noise, np.float32) / 255
    side = np.abs(np.linspace(-1, 1, sw, dtype=np.float32))[None, :]
    keep = np.clip(ramp * 1.35 - noise * 0.55 * t[:, None] - side * t[:, None] * 0.35, 0, 1)
    a = np.asarray(subj.getchannel("A"), np.float32) * keep
    subj.putalpha(Image.fromarray(a.clip(0, 255).astype(np.uint8)))

    # 後方橫框：原場景模糊裁切
    fx0, fx1 = round(W * args.band_x), round(W * (1 - args.band_x))
    fy0 = HALF + round(bh * args.band_top)
    fy1 = fy0 + round(bh * args.band_h)
    # 取原圖中與橫框同高度的那一段（換算回原圖座標），讓模糊框裡是主體周圍的場景
    r0 = bbox[1] + (fy0 - sy) / s
    r1 = bbox[1] + (fy1 - sy) / s
    pad = (r1 - r0) * 0.15
    r0, r1 = max(0, r0 - pad), min(scene.height, r1 + pad)
    strip = scene.convert("RGB").crop((bbox[0], round(r0), bbox[2], round(r1)))
    band = cover(strip, fx1 - fx0, fy1 - fy0).filter(ImageFilter.GaussianBlur(W / 90))
    band = Image.blend(band, Image.new("RGB", band.size, (236, 230, 220)), 0.12).convert("RGBA")
    sh_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh_layer).rectangle([fx0 + 4, fy0 + 8, fx1 + 4, fy1 + 10], fill=(60, 50, 40, 60))
    out.alpha_composite(sh_layer.filter(ImageFilter.GaussianBlur(10)))
    out.paste(band, (fx0, fy0))

    # 主體接地陰影
    gs = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cy = sy + round(sh * (1 - args.fade * 0.55))
    ImageDraw.Draw(gs).ellipse([sx + sw * 0.12, cy - sh * 0.05, sx + sw * 0.88, cy + sh * 0.07], fill=(70, 58, 46, 70))
    out.alpha_composite(gs.filter(ImageFilter.GaussianBlur(W / 40)))

    # 主體（跳出橫框）
    out.alpha_composite(subj, (sx, sy))

    # 粒子：從主體底部顏色取樣，往下散
    pl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pl)
    sarr = np.asarray(subj.convert("RGB"))
    for _ in range(args.particles):
        u = rng.uniform(0.08, 0.92)
        v = rng.uniform(1 - args.fade, 1.02)
        px = sx + u * sw + rng.normal(0, sw * 0.02)
        py = sy + v * sh + rng.normal(0, sh * 0.02)
        c = sarr[min(sh - 1, max(0, int(sh * (1 - args.fade * 0.9)))), min(sw - 1, int(u * sw))]
        r = rng.uniform(0.6, 2.4) * W / 1800
        al = int(rng.uniform(60, 190) * (1.1 - v * 0.6))
        pd.ellipse([px - r, py - r, px + r, py + r], fill=(int(c[0]), int(c[1]), int(c[2]), max(0, al)))
    out.alpha_composite(pl)

    # 文字：大寫襯線、淺灰、寬字距
    d = ImageDraw.Draw(out)
    fs = round(W * args.font_size)
    font = find_font(args.font, fs)
    tr = fs * args.tracking
    col = tuple(int(args.color[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    m = round(W * 0.075)
    lh = round(fs * 1.75)
    y = HALF + round(bh * 0.085)
    for line in args.tl:
        spaced(d, (m, y), line.upper(), font, col, tr)
        y += lh
    d.line([(m, y + lh * 0.25), (m + fs * 1.9, y + lh * 0.25)], fill=col, width=max(1, W // 900))
    y = H - round(bh * 0.085) - lh * len(args.br)
    for line in args.br:
        spaced(d, (W - m, y), line.upper(), font, col, tr, anchor_right=True)
        y += lh

    out.convert("RGB").save(args.out, quality=92)
    print(f"已輸出 {args.out}（{W}×{H}）")


def main():
    p = argparse.ArgumentParser(description="上下分割紙紋海報")
    p.add_argument("photo")
    p.add_argument("out")
    p.add_argument("--tl", nargs=3, default=["CITY ON THE WATER", "FOUR FLOORS OF LIGHT", "PAPER BOATS AT WORK"])
    p.add_argument("--br", nargs=2, default=["— WHERE IDEAS", "FIND THEIR HARBOR"])
    p.add_argument("--mask", help="主體遮罩（白＝主體）")
    p.add_argument("--backdrop", help="照片是透明 PNG 時，上半要墊的背景圖")
    p.add_argument("--width", type=int, default=1800)
    p.add_argument("--subject-h", type=float, default=0.80, help="主體高度佔下半比例")
    p.add_argument("--subject-w", type=float, default=0.62, help="主體寬度上限佔全寬比例")
    p.add_argument("--subject-top", type=float, default=0.17, help="主體頂端在下半的位置")
    p.add_argument("--fade", type=float, default=0.45, help="主體底部淡出的比例")
    p.add_argument("--band-top", type=float, default=0.36)
    p.add_argument("--band-h", type=float, default=0.26)
    p.add_argument("--band-x", type=float, default=0.065)
    p.add_argument("--particles", type=int, default=900)
    p.add_argument("--font", help="字型檔，預設 tools/poster/fonts 的 Cormorant Garamond")
    p.add_argument("--font-size", type=float, default=0.019, help="字級佔全寬比例")
    p.add_argument("--tracking", type=float, default=0.42, help="字距（字級倍數）")
    p.add_argument("--color", default="#8f8a84")
    p.add_argument("--seed", type=int, default=7)
    build(p.parse_args())


if __name__ == "__main__":
    main()
