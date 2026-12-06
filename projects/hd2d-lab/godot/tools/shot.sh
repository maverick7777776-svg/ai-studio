#!/usr/bin/env bash
# 用 Xvfb + lavapipe（軟體 Vulkan）跑 Forward+ 截圖。
# 用法：tools/shot.sh 輸出.png 寬x高 [額外參數，例如 --t=night --rain] 
set -e
OUT="$1"; RES="$2"; shift 2
GODOT="${GODOT:-/home/user/tools/Godot_v4.4.1-stable_linux.x86_64}"
FRAME="${SHOT_FRAME:-75}"
cd "$(dirname "$0")/.."
source tools/xvfb.sh
"$GODOT" --path . --resolution "$RES" --fixed-fps 30 --quit-after $((FRAME+20)) -- --shot="$OUT" --shot-frame="$FRAME" --hide-ui "$@" 2>&1 | grep -E "SHOT|SCRIPT ERROR|Parse Error|ERROR: Failed" || true
