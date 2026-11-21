#!/usr/bin/env bash
# 連續幀（Godot Movie Maker 固定 24fps）→ ffmpeg 合成 mp4 與 gif。
# 用法：tools/motion.sh 輸出前綴（不含副檔名） [寬x高] [幀數] [額外參數]
set -e
OUT="$1"; RES="${2:-800x450}"; N="${3:-96}"; shift 3 || true
GODOT="${GODOT:-/home/user/tools/Godot_v4.4.1-stable_linux.x86_64}"
FF="${FFMPEG:-ffmpeg}"
cd "$(dirname "$0")/.."
TMP="$(mktemp -d)"
xvfb-run -a -s "-screen 0 1920x1920x24" "$GODOT" --path . --resolution "$RES" --fixed-fps 24 \
  --write-movie "$TMP/f.png" --quit-after "$N" -- --hide-ui --no-rain "$@" >/dev/null 2>&1 || true
"$FF" -y -loglevel error -framerate 24 -i "$TMP/f%08d.png" -c:v libx264 -pix_fmt yuv420p -crf 18 "$OUT.mp4"
"$FF" -y -loglevel error -framerate 24 -i "$TMP/f%08d.png" -vf "fps=12,scale=640:-1:flags=neighbor,split[a][b];[a]palettegen=max_colors=192[p];[b][p]paletteuse=dither=bayer:bayer_scale=4" "$OUT.gif"
ls "$TMP" | wc -l
rm -rf "$TMP"
