#!/usr/bin/env python3
"""MIDI 排成樂譜：music21 讀 MIDI → MusicXML → LilyPond 的 musicxml2ly → PDF。
music21 新版已不直接輸出 LilyPond，所以走 MusicXML。找不到 LilyPond 時只留 MusicXML（可用 MuseScore 開）。"""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

from music21 import converter

midi, pdf = Path(sys.argv[1]), Path(sys.argv[2])
s = converter.parse(midi)
from music21 import metadata
s.metadata = s.metadata or metadata.Metadata()
s.metadata.title, s.metadata.composer = midi.stem, '浮渠城工作室'
xml, ly = pdf.with_suffix('.musicxml'), pdf.with_suffix('.ly')
s.write('musicxml', fp=xml)


def find(name):
    hit = shutil.which(name)
    if hit:
        return hit
    try:  # pip 版 lilypond 把執行檔放在套件資料夾
        import lilypond
        f = Path(lilypond.executable()).parent / name
        return str(f) if f.exists() else None
    except Exception:
        return None


def done(ok, summary, body=''):
    print(json.dumps({'ok': ok, 'summary': summary, 'body': body}, ensure_ascii=False))
    sys.exit(0 if ok else 1)


lily, m2l = find('lilypond'), find('musicxml2ly')
if not (lily and m2l):
    done(True, f'已輸出 MusicXML {xml.name}（沒裝 LilyPond，無法出 PDF；可用 MuseScore 開）')
# 參數是串列、不經 shell，路徑由使用者自己指定，沒有注入風險
env = {**os.environ, 'PATH': str(Path(lily).parent) + os.pathsep + os.environ.get('PATH', '')}
r = subprocess.run([m2l, '-o', str(ly), str(xml)], capture_output=True, text=True, env=env)  # nosemgrep
if not ly.exists():
    done(False, 'musicxml2ly 轉檔失敗，留下 MusicXML', r.stderr[-1500:])
r = subprocess.run([lily, '-o', str(pdf.with_suffix('')), str(ly)], capture_output=True, text=True, env=env)  # nosemgrep
if pdf.exists():
    done(True, f'已輸出 {pdf.name}（{len(s.parts)} 聲部；另有 .ly 與 .musicxml 可手改）')
done(False, 'LilyPond 排版失敗，留下 .ly 可手改', r.stderr[-1500:])
