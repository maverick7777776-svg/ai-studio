#!/usr/bin/env bash
# 音樂工具安裝（貼進雲端環境的 Setup script，每次開新工作階段會自動裝好）
set -e
apt-get update -q
apt-get install -y -q fluidsynth fluid-soundfont-gm lilypond   # MIDI 轉真實樂器音色、樂器音色庫、正式樂譜排版
pip install --quiet music21 mido                                # 樂理、寫譜、讀寫 MIDI
