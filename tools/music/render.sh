#!/usr/bin/env bash
# 把 compose.py 寫出的 MIDI 用 FluidSynth＋GM 音色庫渲染成 mp3，放到 dashboard/audio/
# 需要：fluidsynth、fluid-soundfont-gm、ffmpeg、python3 的 mido（見 tools/setup 的安裝腳本）
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; root="$here/../.."
tmp="$(mktemp -d)"; out="$root/dashboard/audio"; mkdir -p "$out"
sf="${SOUNDFONT:-/usr/share/sounds/sf2/FluidR3_GM.sf2}"
python3 "$here/compose.py" "$tmp"
for mid in "$tmp"/*.mid; do
  n="$(basename "$mid" .mid)"
  fluidsynth -ni -g 0.5 -r 44100 -o synth.reverb.room-size=0.6 -o synth.reverb.level=0.7 -F "$tmp/$n.wav" "$sf" "$mid" >/dev/null 2>&1
  dur="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$tmp/$n.wav")"
  # 響度統一、開頭淡入、結尾淡出
  ffmpeg -loglevel error -y -i "$tmp/$n.wav" -af "silenceremove=start_periods=1:start_threshold=-60dB,loudnorm=I=-20:TP=-2:LRA=11,afade=t=in:d=1.5,afade=t=out:st=$(python3 -c "print(max(0,$dur-5))"):d=5" -ac 2 -b:a 96k "$out/$n.mp3"
  echo "$n $(du -h "$out/$n.mp3" | cut -f1)"
done
cp "$tmp"/*.mid "$here/" 2>/dev/null || true
rm -rf "$tmp"
