#!/usr/bin/env python3
"""量影片裡量得到的項目：閃爍(63)、閃光安全(91)、空白格(64)、凍結與突跳(45)、鏡頭長度(4)、亮暗(20)、音量(69)、規格(70)。

用法：python3 -I frames.py 影片.mp4 [--from 秒] [--json 報告.json] [--map 抖動圖.png]
  --from  從第幾秒開始量。鏡頭在飛的那段會被當成抖動，要量閃爍就跳過它
  --map   把哪裡在抖塗成紅色，疊在最後一格上
只需要 ffmpeg 和 numpy。畫面縮到寬 320 再算；比這更細的閃爍要另外裁切放大來量。
結束代碼：有不通過的項目是 1。
"""
import argparse
import json
import re
import subprocess
import sys

import numpy as np

FLASH_AREA = 0.11   # WCAG 2.3.1：1024x768 裡的 341x256，約畫面 11%
FLASH_STEP = 0.10   # 相對亮度來回差 10% 以上，且較暗的一邊低於 0.80，才算一次明暗變化
JITTER_STEP = 5     # 0–255；前後格差這麼多又馬上跳回來，算跳一次
JITTER_TIMES = 3    # 同一點一秒內跳這麼多次才算抖。只跳一次是有東西經過（漣漪、飛鳥），不是閃爍
JITTER_MAX = 0.005
SHOT_MIN = 0.5


def probe(path):
    raw = subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path],
                         capture_output=True, text=True, check=True).stdout
    info = json.loads(raw)
    video = next(s for s in info['streams'] if s['codec_type'] == 'video')
    a, b = map(int, video['avg_frame_rate'].split('/'))
    return {'width': video['width'], 'height': video['height'], 'fps': a / b, 'codec': video['codec_name'],
            'seconds': float(info['format']['duration']),
            'audio': any(s['codec_type'] == 'audio' for s in info['streams'])}


def frames(path, spec, start=0.0, width=320):
    height = max(2, round(width * spec['height'] / spec['width'] / 2) * 2)
    size = width * height * 3
    with subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path, '-vf', f'scale={width}:{height}:flags=area',
                           '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE) as proc:
        while len(buf := proc.stdout.read(size)) == size:
            yield np.frombuffer(buf, np.uint8).reshape(height, width, 3)


LINEAR = np.array([c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in np.arange(256) / 255],
                  np.float32)


class Flashes:
    """每個像素記住上一個轉折的亮度，反向走超過門檻就記一次變化；一秒內超過 6 次變化＝超過 3 次閃。"""

    def __init__(self, fps, step, dark_limit=None):
        self.window, self.step, self.dark_limit = max(1, round(fps)), step, dark_limit
        self.high = self.low = self.way = None
        self.recent, self.worst, self.bad = [], 0.0, []

    def add(self, index, value):
        if self.high is None:
            self.high, self.low = value.copy(), value.copy()
            self.way = np.zeros(value.shape, np.int8)
            self.count = np.zeros(value.shape, np.int16)
            return
        self.high, self.low = np.maximum(self.high, value), np.minimum(self.low, value)
        up = (value - self.low >= self.step) & (self.way != 1)
        down = (self.high - value >= self.step) & (self.way != -1)
        if self.dark_limit is not None:
            up &= self.low < self.dark_limit
            down &= value < self.dark_limit
        down &= ~up
        self.way[up], self.way[down] = 1, -1
        # 轉向之後，從現在的值重新找下一個高點／低點
        self.high = np.where(up | down, value, self.high)
        self.low = np.where(up | down, value, self.low)
        hit = up | down
        self.recent.append(hit)
        self.count += hit
        if len(self.recent) > self.window:
            self.count -= self.recent.pop(0)
        area = float((self.count > 6).mean())
        self.worst = max(self.worst, area)
        if area >= FLASH_AREA:
            self.bad.append(index)


def seconds_of(indexes, fps):
    return sorted({int(i / fps) for i in indexes})


def paint(path, heat, rgb):
    """抖得越多越紅。"""
    red = np.clip(heat / max(heat.max(), 1e-6) * 2, 0, 1)[..., None]
    image = (rgb * (1 - red) * .6 + np.array([255, 40, 40]) * red).astype(np.uint8)
    height, width = heat.shape
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{width}x{height}', '-i', '-',
                    '-frames:v', '1', '-vf', 'scale=iw*3:ih*3:flags=neighbor', path], input=image.tobytes(), check=True)


def analyse(path, start=0.0, heatmap=None):
    spec = probe(path)
    fps = spec['fps']
    general, red = Flashes(fps, FLASH_STEP, .80), Flashes(fps, 20 / 320 * 1.0)
    blank, frozen, cuts, dark, bright, jitter = [], [], [], [], [], []
    before = last = None
    n, heat, recent = 0, 0, []
    for n, rgb in enumerate(frames(path, spec, start), 1):
        i = n - 1
        lin = LINEAR[rgb]
        lum = lin @ np.array([.2126, .7152, .0722], np.float32)
        gray = (rgb @ np.array([77, 150, 29], np.uint16) >> 8).astype(np.int16)
        general.add(i, lum)
        total = lin.sum(2) + 1e-6
        saturated = lin[..., 0] / total >= .8
        red.add(i, np.where(saturated, np.maximum(0, lin[..., 0] - lin[..., 1] - lin[..., 2]), 0))
        dark.append(float((lum < .002).mean()))
        bright.append(float((lum > .98).mean()))
        if gray.std() < 2:
            blank.append(i)
        if last is not None:
            diff = np.abs(gray - last)
            if diff.max() <= 1:
                frozen.append(i)
            # 換鏡：大半畫面同時變，而且明暗分布也不同
            hist = [np.histogram(g, 32, (0, 256))[0] / g.size for g in (gray, last)]
            if (diff > 24).mean() > .5 and np.abs(hist[0] - hist[1]).sum() > .4:
                cuts.append(i)
            if before is not None and i not in cuts and i - 1 not in cuts:
                a, b = last - before, gray - last
                jump = (np.abs(a) >= JITTER_STEP) & (np.abs(b) >= JITTER_STEP) & (np.sign(a) != np.sign(b))
                jump &= np.abs(gray - before) <= 2
                recent = [*recent, jump][-max(1, round(fps)):]
                shaking = np.sum(recent, axis=0) >= JITTER_TIMES
                jitter.append(float(shaking.mean()))
                heat = heat + shaking.astype(np.float32)
        before, last = last, gray
    if not n:
        sys.exit('讀不到畫面')
    if heatmap and jitter:
        paint(heatmap, heat, rgb)
    edges = [0, *cuts, n]
    shots = [round((b - a) / fps, 2) for a, b in zip(edges, edges[1:])]
    worst_jitter = max(jitter, default=0.0)
    long_enough = len(jitter) >= fps * .9 - 2  # 不到一秒量不出反覆跳
    enough = fps >= 15
    result = {
        '規格': spec, '格數': n,
        '63 閃爍': {'抖動像素比例': round(worst_jitter, 5), '過': worst_jitter <= JITTER_MAX if long_enough or worst_jitter > JITTER_MAX else None},
        '91 閃光安全': {'超標秒': seconds_of(general.bad, fps), '紅閃超標秒': seconds_of(red.bad, fps),
                    '最大面積': round(general.worst, 4),
                    '過': (not general.bad and not red.bad) if enough else None,
                    **({} if enough else {'說明': '每秒不到 15 格，量不出快閃，要重拍'})},
        '64 空白格': {'格': blank[:50], '過': not blank},
        '45 凍結': {'格數': len(frozen), '說明': '靜止畫面是正常的；動作中凍住才算不過，要人看'},
        '4 鏡頭長度': {'鏡數': len(shots), '秒': shots, '過': min(shots) >= SHOT_MIN},
        '20 明暗層次': {'死黑比例': round(float(np.mean(dark)), 4), '爆白比例': round(float(np.mean(bright)), 4),
                    '過': float(np.mean(dark)) <= .05 and float(np.mean(bright)) <= .03},
    }
    if spec['audio']:
        log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-map', '0:a:0', '-af',
                              'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
        tail = log[log.rfind('Summary:'):]
        loud = float(re.search(r'I:\s+(-?[\d.]+|-inf) LUFS', tail)[1])
        peak = float(re.search(r'Peak:\s+(-?[\d.]+|-inf) dBFS', tail)[1])
        result['69 音量'] = {'LUFS': loud, 'dBTP': peak, '過': -16 <= loud <= -12 and peak <= -1}
    else:
        result['69 音量'] = {'過': None, '說明': '沒有聲音軌'}
    return result


if __name__ == '__main__':
    args = argparse.ArgumentParser()
    args.add_argument('video')
    args.add_argument('--json')
    args.add_argument('--from', dest='start', type=float, default=0.0)
    args.add_argument('--map')
    args = args.parse_args()
    report = analyse(args.video, args.start, args.map)
    text = json.dumps(report, ensure_ascii=False, indent=1)
    if args.json:
        with open(args.json, 'w', encoding='utf-8') as f:
            f.write(text)
    for key, value in report.items():
        mark = {True: '過', False: '不過', None: '沒量'}[value['過']] if isinstance(value, dict) and '過' in value else '－'
        print(f'{key}｜{mark}｜{json.dumps(value, ensure_ascii=False)}')
    sys.exit(any(isinstance(v, dict) and v.get('過') is False for v in report.values()))
