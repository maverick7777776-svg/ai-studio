"""螢火小島主題曲（原創，16 小節循環）：寫成 MIDI，再交給 LMMS 編曲與輸出。

跑法：python3 projects/zero-cost-game/audio/music/compose_theme.py theme.mid
流程：這支寫 MIDI → tools/gamedev/mid2mmp.py 轉成 LMMS 專案（theme.mmp，可在 LMMS 打開改）→ lmms render 出 .ogg。

D 大調、84 BPM、夜晚島嶼的安靜感：
- 音樂盒主旋律（GM 10）＋鋼片琴回聲（GM 8）
- 暖色長音墊底（GM 89 Warm Pad）
- 撥弦低音（GM 45 Pizzicato）
- 和弦：D – Bm – G – A ／ D – F#m – G – A（第二輪升高一點情緒）
"""
import sys

import mido

OUT = sys.argv[1] if len(sys.argv) > 1 else 'theme.mid'
TPB = 480
BPM = 84
BAR = TPB * 4

# 和弦（根音 MIDI 編號、三和弦組成音）
PROG = [
    (50, [62, 66, 69]), (47, [59, 62, 66]), (43, [59, 62, 67]), (45, [61, 64, 69]),
    (50, [62, 66, 69]), (42, [61, 66, 69]), (43, [59, 62, 67]), (45, [61, 64, 69]),
] * 2

# 主旋律：每小節 (音高, 拍位置, 拍長)；None 表示這小節休息讓伴奏呼吸
MELODY = [
    [(74, 0, 1.5), (73, 1.5, 0.5), (71, 2, 1), (69, 3, 1)],
    [(71, 0, 2), (74, 2, 1), (78, 3, 1)],
    [(79, 0, 1.5), (78, 1.5, 0.5), (76, 2, 1), (74, 3, 1)],
    [(76, 0, 3), (69, 3, 1)],
    [(74, 0, 1.5), (76, 1.5, 0.5), (78, 2, 1), (81, 3, 1)],
    [(78, 0, 2), (76, 2, 1), (73, 3, 1)],
    [(74, 0, 1), (76, 1, 1), (79, 2, 1), (83, 3, 1)],
    [(81, 0, 4)],
    [(86, 0, 1.5), (85, 1.5, 0.5), (83, 2, 1), (81, 3, 1)],
    [(83, 0, 2), (86, 2, 1), (90, 3, 1)],
    [(91, 0, 1.5), (90, 1.5, 0.5), (88, 2, 1), (86, 3, 1)],
    [(88, 0, 3), (81, 3, 1)],
    [(86, 0, 1), (85, 1, 0.5), (83, 1.5, 0.5), (81, 2, 2)],
    [(78, 0, 2), (81, 2, 1), (85, 3, 1)],
    [(86, 0, 1), (83, 1, 1), (79, 2, 1), (76, 3, 1)],
    [(74, 0, 4)],
]


def track(name, channel, program, events):
    t = mido.MidiTrack()
    t.append(mido.MetaMessage('track_name', name=name))
    if channel == 0:
        t.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM)))
    t.append(mido.Message('program_change', channel=channel, program=program))
    msgs = []
    for start, dur, note, vel in events:
        msgs.append((int(start), 1, mido.Message('note_on', channel=channel, note=note, velocity=vel)))
        msgs.append((int(start + dur) - 8, 0, mido.Message('note_off', channel=channel, note=note, velocity=0)))
    msgs.sort(key=lambda x: (x[0], x[1]))
    last = 0
    for at, _, m in msgs:
        t.append(m.copy(time=at - last))
        last = at
    return t


mel, echo, pad, bass, arp = [], [], [], [], []
for b, (root, chord) in enumerate(PROG):
    t0 = b * BAR
    for note, beat, length in MELODY[b]:
        mel.append((t0 + beat * TPB, length * TPB, note, 88 if beat == 0 else 76))
        echo.append((t0 + (beat + 0.5) * TPB, min(length, 1) * TPB, note + 12, 38))
    for n in chord:
        pad.append((t0, BAR, n - 12, 52))
    bass.append((t0, TPB * 1.5, root - 12, 84))
    bass.append((t0 + TPB * 2, TPB, root - 12 + 7, 70))
    bass.append((t0 + TPB * 3, TPB, root - 12, 72))
    pattern = [chord[0], chord[1], chord[2], chord[1] + 12, chord[2], chord[1], chord[0] + 12, chord[2]]
    for i, n in enumerate(pattern):
        arp.append((t0 + i * TPB // 2, TPB // 2, n, 46 if i % 2 else 56))

mid = mido.MidiFile(ticks_per_beat=TPB, charset='utf-8')
mid.tracks.append(track('音樂盒主旋律', 0, 10, mel))
mid.tracks.append(track('鋼片琴回聲', 1, 8, echo))
mid.tracks.append(track('暖色長音', 2, 89, pad))
mid.tracks.append(track('撥弦低音', 3, 45, bass))
mid.tracks.append(track('豎琴分解和弦', 4, 46, arp))
mid.save(OUT)
print(f'THEME_OK {OUT}：{len(PROG)} 小節、{BPM} BPM、{sum(len(x) for x in (mel, echo, pad, bass, arp))} 個音符')
