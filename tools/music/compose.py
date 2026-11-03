#!/usr/bin/env python3
"""浮渠城工作室 3D 大樓的原創配樂。

一首主題曲〈浮渠城的一天〉，分成春、夏、秋、冬、夜晚五種編曲。
每首約 4 分鐘，結構是：前奏、A、B、A'、C（發展段）、B'、A''、尾奏。
這支程式只輸出 MIDI 檔；轉成音檔要用 render.sh（FluidSynth 加 GM 音色庫）。

用法：python3 tools/music/compose.py 輸出資料夾
"""
import random
import sys
from pathlib import Path

import mido

TPQ = 480

# ---------- 和弦 ----------
QUAL = {
    'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10], '7': [0, 4, 7, 10], 'm6': [0, 3, 7, 9],
    '6': [0, 4, 7, 9], 'sus': [0, 5, 7, 10], 'm7b5': [0, 3, 6, 10], 'maj9': [0, 4, 7, 11, 14],
    'add9': [0, 4, 7, 14], 'm9': [0, 3, 7, 10, 14],
}
PC = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}


def chord(sym):
    r, q = sym.split(':')
    return PC[r], QUAL[q]


def bar_chords(bar):
    """一小節的和弦：'C:maj7' 或 'G:sus|G:7'（各佔半小節）。回傳 [(起拍, 拍數, 根音, 音程)]。"""
    parts = bar.split('|')
    n = len(parts)
    return [(i * 4 / n, 4 / n, *chord(p)) for i, p in enumerate(parts)]


# 主歌（16 小節）
A_CH = ['C:maj7', 'A:m7', 'F:maj7', 'G:sus|G:7', 'E:m7', 'A:7', 'D:m7', 'G:7',
        'C:maj7', 'E:7', 'A:m7|C:7', 'F:maj7', 'F:m6', 'E:m7|A:7', 'D:m7|G:7', 'C:6']
# 副歌（8 小節）
B_CH = ['F:maj7', 'G:6', 'E:m7', 'A:m7', 'D:m7', 'E:m7', 'F:maj7', 'G:sus|G:7']
# 發展段（16 小節）
C_CH = ['A:m7', 'F:maj7', 'C:maj7', 'G:6', 'A:m7', 'F:maj7', 'D:m7', 'E:7',
        'F:maj7', 'G:6', 'E:m7', 'A:m7', 'D:m7', 'G:7', 'C:maj7', 'G:sus|G:7']
INTRO_CH = ['F:maj7', 'G:6', 'F:maj7', 'G:sus|G:7']
OUTRO_CH = ['F:maj7', 'F:m6', 'C:maj9', 'C:maj9']

R = None  # 休止
# 主題旋律（C 大調，(音高, 拍數)）
A_MEL = [
    [(76, 1), (79, 1), (83, 2)],
    [(81, 1.5), (79, .5), (76, 2)],
    [(77, 1), (81, 1), (84, 1), (83, 1)],
    [(81, 2), (79, 2)],
    [(79, 1), (83, 1), (86, 1.5), (84, .5)],
    [(85, 1.5), (83, .5), (81, 1), (79, 1)],
    [(77, 1), (81, 1), (84, 1), (81, 1)],
    [(86, 2), (83, 1), (R, 1)],
    [(76, 1), (79, 1), (83, 1), (84, 1)],
    [(86, 3), (80, 1)],
    [(81, 1), (84, 1), (82, 1), (79, 1)],
    [(81, 2), (77, 1), (79, 1)],
    [(80, 2), (77, 1), (74, 1)],
    [(79, 1), (76, 1), (85, 1), (81, 1)],
    [(86, 1), (84, 1), (83, 1), (77, 1)],
    [(76, 3), (R, 1)],
]
B_MEL = [
    [(81, .5), (79, .5), (81, 1), (84, 1), (81, 1)],
    [(83, .5), (81, .5), (83, 1), (86, 1), (83, 1)],
    [(79, 1.5), (76, .5), (74, 1), (76, 1)],
    [(84, 2), (83, 1), (81, 1)],
    [(81, .5), (79, .5), (77, 1), (81, 1), (86, 1)],
    [(83, 1.5), (84, .5), (83, 1), (79, 1)],
    [(81, 1), (84, 1), (88, 1), (86, 1)],
    [(86, 2), (R, 2)],
]
for name, mel in (('A', A_MEL), ('B', B_MEL)):
    for i, b in enumerate(mel):
        assert abs(sum(d for _, d in b) - 4) < 1e-9, (name, i, b)

SCALE = [0, 2, 4, 5, 7, 9, 11]
RHYTHMS = [  # 發展段的節奏型
    [1, 1, 1, 1], [1.5, .5, 1, 1], [.5, .5, 1, 2], [1, .5, .5, 2], [2, 1, 1],
    [.5, .5, .5, .5, 1, 1], [1, 1, 2], [1.5, .5, 2],
]


def gen_melody(chords, seed, lo=72, hi=88):
    """發展段：強拍落在和弦音、弱拍走音階，四小節一句，句尾拉長。"""
    rnd = random.Random(seed)
    out, prev = [], 79
    for i, bar in enumerate(chords):
        segs = bar_chords(bar)
        end = i % 4 == 3
        rhythm = [3, 1] if end else rnd.choice(RHYTHMS)
        if end and i % 8 == 7:
            rhythm = [2, 2]
        notes, t = [], 0.0
        for k, d in enumerate(rhythm):
            seg = next(s for s in reversed(segs) if s[0] <= t + 1e-9)
            root, ivs = seg[2], seg[3]
            strong = abs(t - round(t)) < 1e-9 and (round(t) % 2 == 0 or d >= 1)
            if end and k == len(rhythm) - 1 and i % 8 == 7:
                notes.append((R, d)); t += d; continue
            if strong:
                cands = [p for p in range(lo, hi + 1) if (p - root) % 12 in [x % 12 for x in ivs]]
            else:
                cands = [p for p in range(lo, hi + 1) if p % 12 in SCALE]
            cands.sort(key=lambda p: abs(p - prev) + rnd.random() * 3 + (0 if p != prev else 2.5))
            p = cands[0] if rnd.random() < 0.7 else cands[min(len(cands) - 1, 1 + int(rnd.random() * 2))]
            notes.append((p, d)); prev = p; t += d
        out.append(notes)
    return out


def voicing(root, ivs, lo=55, hi=70):
    """中音域的密集和弦（不放根音，留給貝斯）。"""
    pcs = [(root + x) % 12 for x in ivs[1:]] or [root]
    if len(pcs) < 3:
        pcs = [root] + pcs
    vs = []
    for pc in pcs:
        p = lo + ((pc - lo) % 12)
        vs.append(p)
    vs.sort()
    while vs[-1] > hi:
        vs = sorted([vs[-1] - 12] + vs[:-1])
    return vs


class Song:
    def __init__(self, tempo):
        self.tempo = tempo
        self.ev = []  # (tick, order, msg)
        self.chan = {}

    def program(self, ch, prog, vol=100, rev=70, cho=10, pan=64):
        self.ev += [(0, 0, mido.Message('program_change', channel=ch, program=prog)),
                    (0, 0, mido.Message('control_change', channel=ch, control=7, value=vol)),
                    (0, 0, mido.Message('control_change', channel=ch, control=91, value=rev)),
                    (0, 0, mido.Message('control_change', channel=ch, control=93, value=cho)),
                    (0, 0, mido.Message('control_change', channel=ch, control=10, value=pan))]

    def change(self, beat, ch, prog):
        self.ev.append((int(beat * TPQ), 1, mido.Message('program_change', channel=ch, program=prog)))

    def note(self, beat, dur, ch, pitch, vel, jitter=0):
        if pitch is None:
            return
        t = max(0, int(beat * TPQ + random.uniform(-jitter, jitter)))
        e = max(t + 20, int((beat + dur) * TPQ) - 12)
        vel = max(1, min(127, int(vel)))
        self.ev.append((t, 3, mido.Message('note_on', channel=ch, note=int(pitch), velocity=vel)))
        self.ev.append((e, 2, mido.Message('note_off', channel=ch, note=int(pitch), velocity=0)))

    def cc(self, beat, ch, ctl, val):
        self.ev.append((int(beat * TPQ), 1, mido.Message('control_change', channel=ch, control=ctl, value=int(val))))

    def tempo_at(self, beat, bpm):
        self.ev.append((int(beat * TPQ), 0, mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(bpm))))

    def save(self, path):
        mf = mido.MidiFile(ticks_per_beat=TPQ)
        tr = mido.MidiTrack(); mf.tracks.append(tr)
        tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.tempo)))
        last = 0
        for t, _, m in sorted(self.ev, key=lambda x: (x[0], x[1])):
            tr.append(m.copy(time=t - last)); last = t
        tr.append(mido.MetaMessage('end_of_track', time=TPQ * 8))
        mf.save(path)


# ---------- 編曲 ----------
# ch: 0 主旋律、1 第二旋律、2 伴奏、3 鋪底、4 貝斯、5 點綴
ARR = {
    'spring': dict(key=5, tempo=90, mel=[73, 71, 68, 73], comp=24, comp_style='guitar', pad=48, bass=32, spark=9, spark2=45),
    'summer': dict(key=2, tempo=98, mel=[11, 73, 12, 11], comp=4, comp_style='ep', pad=89, bass=33, spark=13, spark2=24),
    'autumn': dict(key=-2, tempo=82, mel=[71, 42, 69, 71], comp=0, comp_style='arp', pad=49, bass=32, spark=46, spark2=48),
    'winter': dict(key=3, tempo=76, mel=[8, 40, 10, 8], comp=0, comp_style='arp', pad=52, bass=32, spark=14, spark2=48),
    'night': dict(key=-4, tempo=64, mel=[0, 0, 0, 0], comp=0, comp_style='night', pad=49, bass=32, spark=8, spark2=48),
}
# 每個樂器能吹奏的舒服音域（下限），超出就整個降八度
LOW_RANGE = {42: 48, 32: 28, 33: 28, 71: 50, 68: 58, 69: 52, 73: 60, 40: 55, 8: 60, 10: 60, 11: 53, 12: 48, 0: 40}


def place_melody(mel, prog, key):
    shift = key
    lo = LOW_RANGE.get(prog, 55)
    if prog == 42:  # 大提琴降兩個八度
        shift -= 24
    elif prog in (71, 69):
        shift -= 12
    pitches = [p + shift for b in mel for p, _ in b if p is not None]
    while pitches and min(pitches) < lo:
        shift += 12; pitches = [p + 12 for p in pitches]
    return [[(None if p is None else p + shift, d) for p, d in b] for b in mel]


def compose(name, seed):
    random.seed(seed)
    a = ARR[name]
    key, s = a['key'], Song(a['tempo'])
    night = name == 'night'
    s.program(0, a['mel'][0], 112 if not night else 104, 72, 12, 70)
    s.program(1, a['mel'][1], 100, 70, 10, 54)
    s.program(2, a['comp'], 88 if not night else 96, 60, 14, 48)
    s.program(3, a['pad'], 62 if not night else 54, 90, 30, 80)
    s.program(4, a['bass'], 96, 30, 0, 64)
    s.program(5, a['spark'], 70, 95, 10, 88)
    s.program(6, a['spark2'], 84, 80, 20, 40)

    sections = [
        ('intro', INTRO_CH, None, dict(mel=None)),
        ('A', A_CH, A_MEL, dict(mel=0)),
        ('B', B_CH, B_MEL, dict(mel=0, spark=True)),
        ("A'", A_CH, A_MEL, dict(mel=1, counter=True)),
        ('C', C_CH, gen_melody(C_CH, seed * 7 + 1), dict(mel=2, pad_up=True)),
        ("B'", B_CH, B_MEL, dict(mel=1, spark=True, counter=True)),
        ("A''", A_CH, A_MEL, dict(mel=3, full=True, spark=True)),
        ('outro', OUTRO_CH, None, dict(mel=None, outro=True)),
    ]
    beat = 0.0
    prev_voice = None
    total_bars = sum(len(c) for _, c, _, _ in sections)
    bar_no = 0
    for sec, chords, mel, opt in sections:
        prog = a['mel'][opt['mel']] if opt.get('mel') is not None else None
        if prog is not None:
            ch = 0 if opt['mel'] in (0, 3) else 1
            s.change(beat, ch, prog)
            placed = place_melody(mel, prog, key)
            # 旋律：一句裡面先漸強再漸弱
            for i, b in enumerate(placed):
                t = 0.0
                arc = [0.88, 0.96, 1.0, 0.9][i % 4]
                for p, d in b:
                    v = (84 if opt.get('full') else 78) * arc + random.uniform(-4, 4)
                    if night:
                        v -= 10
                    s.note(beat + i * 4 + t, d * 0.97, ch, p, v, jitter=6)
                    t += d
        for i, bar in enumerate(chords):
            b0 = beat + i * 4
            segs = bar_chords(bar)
            # 尾奏放慢
            if opt.get('outro'):
                s.tempo_at(b0, a['tempo'] * (1 - 0.07 * (i + 1)))
            for st, du, root, ivs in segs:
                rt = (root + key) % 12
                vs = voicing(rt, ivs, 55 if not night else 52, 70)
                prev_voice = vs
                t0 = b0 + st
                # 鋪底：整段長音，中間段稍高
                pv = [p + (12 if opt.get('pad_up') else 0) for p in vs[:3]]
                for p in pv:
                    s.note(t0, du, 3, p, (40 if not night else 34) + random.uniform(-3, 3))
                # 貝斯
                br = 36 + rt if 36 + rt <= 47 else 24 + rt
                bv = 74 if not night else 60
                if du >= 4:
                    s.note(t0, 1.5, 4, br, bv, 8)
                    if not opt.get('outro'):
                        s.note(t0 + 2, 1.0, 4, br + 7, bv - 8, 8)
                        if name in ('summer', 'spring') and random.random() < 0.5:
                            s.note(t0 + 3.5, 0.5, 4, br + random.choice([-1, 2]), bv - 14, 6)
                    else:
                        s.note(t0, du * 0.98, 4, br, bv - 6)
                else:
                    s.note(t0, du * 0.9, 4, br, bv, 8)
                # 伴奏
                style = a['comp_style']
                cv = 54 if not night else 50
                if opt.get('outro') and i >= 2:
                    for k, p in enumerate(vs + [vs[0] + 12]):
                        s.note(t0 + k * 0.25, 8 - k * 0.25, 2, p, cv + 4)
                    continue
                if style in ('arp', 'night'):
                    s.cc(t0, 2, 64, 127)
                    seq = vs + [vs[0] + 12]
                    order = [0, 1, 2, 3, 2, 1, 2, 1] if style == 'arp' else [0, 2, 1, 3, 1, 2, 0, 2]
                    step = 0.5
                    for k in range(int(du / step)):
                        p = seq[order[k % len(order)] % len(seq)]
                        acc = 8 if k % 4 == 0 else 0
                        s.note(t0 + k * step, step * 1.6, 2, p, cv + acc + random.uniform(-5, 5), 10)
                    s.cc(t0 + du - 0.05, 2, 64, 0)
                elif style == 'guitar':
                    seq = [br + 12] + vs
                    order = [0, 2, 1, 3, 2, 1, 3, 2]
                    for k in range(int(du / 0.5)):
                        p = seq[order[k % len(order)] % len(seq)]
                        s.note(t0 + k * 0.5, 1.2, 2, p, cv + 4 + (6 if k % 4 == 0 else 0) + random.uniform(-6, 6), 12)
                elif style == 'ep':
                    hits = [(0, 1.4), (1.5, 0.9), (2.5, 1.4)] if du >= 4 else [(0, 1.4)]
                    for h, hd in hits:
                        for p in vs:
                            s.note(t0 + h, hd, 2, p, cv + random.uniform(-5, 5), 10)
            # 對位旋律：A'、B' 時第二個聲部唱和弦的 3 度、7 度
            if opt.get('counter') and not night:
                root, ivs = segs[0][2], segs[0][3]
                rt = (root + key) % 12
                guide = [(rt + ivs[1]) % 12, (rt + ivs[-1]) % 12]
                p = 64 + ((guide[i % 2] - 64) % 12)
                s.note(b0, 3.8, 6, p, 48)
            # 點綴：鐘聲／鐵琴，在樂句開頭
            if opt.get('spark') and i % 4 == 0 and not night:
                root = (segs[0][2] + key) % 12
                top = 84 + ((root + 7 - 84) % 12)
                s.note(b0, 2, 5, top, 52); s.note(b0 + 0.5, 2, 5, top + 5, 44)
            bar_no += 1
        beat += len(chords) * 4
    return s, total_bars


if __name__ == '__main__':
    out = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
    out.mkdir(parents=True, exist_ok=True)
    for i, n in enumerate(ARR):
        song, bars = compose(n, 20261102 + i)
        song.save(out / f'{n}.mid')
        print(n, bars, 'bars', round(bars * 4 * 60 / ARR[n]['tempo']), 'sec')
