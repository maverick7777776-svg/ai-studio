#!/usr/bin/env python3
"""MIDI 轉 LMMS 專案（.mmp）：聽霧師用 music21／mido 寫好的 MIDI，變成 LMMS 能開、能改、能算出音檔的專案。

用法：python3 tools/gamedev/mid2mmp.py 輸入.mid 輸出.mmp [--sf2 音色庫.sf2] [--bpm 數字]
- 每個 MIDI 聲部變一條 LMMS 樂器軌，用 SF2 Player 載入 General MIDI 音色庫（依原本的樂器編號 program）。
- 第 10 聲部（打擊樂）自動切到音色庫的鼓組（bank 128）。
- 產生的 .mmp 是一般 LMMS 專案：Quan 或角色可以在 LMMS 打開繼續編曲、換音色、加效果。
- 算成音檔：lmms render 輸出.mmp -o 音樂.ogg -f ogg（工具櫃：studio kit lmms）。
"""
import argparse
import os
import sys
from xml.sax.saxutils import quoteattr

import mido

TICKS_PER_BEAT = 48  # LMMS 內部：一拍 48 tick、一小節（4/4）192 tick

SF2_CANDIDATES = [
    '/usr/share/sounds/sf2/FluidR3_GM.sf2',
    '/usr/share/sounds/sf2/default-GM.sf2',
    '/usr/share/sounds/sf2/TimGM6mb.sf2',
    r'C:\Program Files\LMMS\share\lmms\sf2\FluidR3_GM.sf2',
]


def find_sf2(given):
    if given:
        return given
    for c in SF2_CANDIDATES:
        if os.path.exists(c):
            return c
    return ''


def parse_midi(path):
    try:
        mid = mido.MidiFile(path, charset='utf-8')
    except UnicodeDecodeError:
        mid = mido.MidiFile(path)
    tpb = mid.ticks_per_beat
    tempo = 500000
    voices = {}  # (track, channel) -> dict(program, notes[])
    for ti, track in enumerate(mid.tracks):
        t = 0
        on = {}
        program = {}
        for msg in track:
            t += msg.time
            if msg.type == 'set_tempo' and tempo == 500000:
                tempo = msg.tempo
            if msg.type == 'program_change':
                program[msg.channel] = msg.program
            if msg.type == 'note_on' and msg.velocity > 0:
                on.setdefault((msg.channel, msg.note), []).append((t, msg.velocity))
            elif msg.type in ('note_off', 'note_on'):
                stack = on.get((msg.channel, msg.note))
                if stack:
                    start, vel = stack.pop(0)
                    v = voices.setdefault((ti, msg.channel), {'program': program.get(msg.channel, 0), 'notes': [], 'name': track.name or ''})
                    v['program'] = program.get(msg.channel, v['program'])
                    v['notes'].append((start, t - start, msg.note, vel))
    bpm = round(mido.tempo2bpm(tempo))
    conv = lambda ticks: int(round(ticks * TICKS_PER_BEAT / tpb))
    out = []
    for (ti, ch), v in sorted(voices.items()):
        notes = [(conv(s), max(1, conv(d)), n, vel) for s, d, n, vel in v['notes']]
        out.append({'channel': ch, 'program': v['program'], 'name': v['name'] or f'聲部 {len(out) + 1}', 'notes': sorted(notes)})
    return bpm, out


def track_xml(v, sf2):
    drums = v['channel'] == 9
    bank, patch = (128, 0) if drums else (0, v['program'])
    end = max(s + d for s, d, _, _ in v['notes'])
    length = ((end + 191) // 192) * 192
    notes = '\n'.join(
        f'          <note pan="0" key="{n - 12}" vol="{max(10, min(200, round(vel / 127 * 100)))}" pos="{s}" len="{d}"/>'
        for s, d, n, vel in v['notes'])
    return f'''      <track type="0" muted="0" solo="0" name={quoteattr(v['name'])}>
        <instrumenttrack vol="100" pan="0" fxch="0" pitch="0" basenote="57" pitchrange="1" usemasterpitch="1">
          <instrument name="sf2player">
            <sf2player src={quoteattr(sf2)} bank="{bank}" patch="{patch}" gain="1" reverbOn="1" reverbRoomSize="0.5" reverbDamping="0.4" reverbWidth="0.8" reverbLevel="0.35" chorusOn="0" chorusNum="3" chorusLevel="2" chorusSpeed="0.3" chorusDepth="8"/>
          </instrument>
          <eldata fres="0.5" ftype="0" fcut="14000" fwet="0"/>
          <chordcreator chord="0" chordrange="1" chord-enabled="0"/>
          <arpeggiator arp-enabled="0" arp="0" arprange="1" arptime="100" arpgate="100" arpdir="0" arpmode="0"/>
          <midiport inputchannel="0" outputchannel="1" inputcontroller="0" outputcontroller="0" fixedinputvelocity="-1" fixedoutputvelocity="-1" fixedoutputnote="-1" outputprogram="1" basevelocity="63" readable="0" writable="0"/>
          <fxchain numofeffects="0" enabled="0"/>
        </instrumenttrack>
        <pattern type="1" muted="0" name={quoteattr(v['name'])} pos="0" len="{length}" steps="16">
{notes}
        </pattern>
      </track>'''


def build(bpm, voices, sf2):
    tracks = '\n'.join(track_xml(v, sf2) for v in voices if v['notes'])
    return f'''<?xml version="1.0"?>
<!DOCTYPE lmms-project>
<lmms-project version="1.0" creator="LMMS" creatorversion="1.2.2" type="song">
  <head timesig_numerator="4" timesig_denominator="4" bpm="{bpm}" mastervol="100" masterpitch="0"/>
  <song>
    <trackcontainer type="song" width="600" height="300" x="5" y="5" visible="1" minimized="0" maximized="0">
{tracks}
    </trackcontainer>
    <fxmixer width="543" height="335" x="5" y="310" visible="1" minimized="0" maximized="0">
      <fxchannel num="0" name="Master" volume="1" muted="0" soloed="0">
        <fxchain numofeffects="0" enabled="0"/>
      </fxchannel>
    </fxmixer>
  </song>
</lmms-project>
'''


def main():
    ap = argparse.ArgumentParser(description='MIDI 轉 LMMS 專案')
    ap.add_argument('midi')
    ap.add_argument('mmp')
    ap.add_argument('--sf2', default='')
    ap.add_argument('--bpm', type=int, default=0)
    a = ap.parse_args()
    sf2 = find_sf2(a.sf2)
    if not sf2:
        sys.exit('找不到 General MIDI 音色庫（.sf2）：Linux 裝 fluid-soundfont-gm，或用 --sf2 指定')
    bpm, voices = parse_midi(a.midi)
    if not voices:
        sys.exit('MIDI 裡沒有音符')
    with open(a.mmp, 'w', encoding='utf-8') as f:
        f.write(build(a.bpm or bpm, voices, os.path.abspath(sf2)))
    n = sum(len(v['notes']) for v in voices)
    print(f'{a.mmp}：{len(voices)} 軌、{n} 個音符、{a.bpm or bpm} BPM、音色庫 {os.path.basename(sf2)}')


if __name__ == '__main__':
    main()
