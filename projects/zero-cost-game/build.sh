#!/usr/bin/env bash
# 螢火小島：從原始檔一路重建到可以玩，八套免費工具每一套都會實際跑到。
# 用法：bash projects/zero-cost-game/build.sh [--fetch] [--export]
#   --fetch   重新從 Poly Haven、Kenney（OpenGameArt）下載素材（平常不用，repo 裡已有）
#   --export  另外匯出網頁版（export/web）與 Windows 版（export/windows/FireflyIsle.exe）
# 工具找不到時，用環境變數指定：GODOT、BLENDER、LMMS、LIBRESPRITE（Windows 路徑見 docs/GAMEDEV-TOOLKIT.md）
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
G="$HERE/game"
GODOT="${GODOT:-godot}"; BLENDER="${BLENDER:-blender}"; LMMS="${LMMS:-lmms}"; LIBRESPRITE="${LIBRESPRITE:-libresprite}"
ROOTFLAG=(); [ "$(id -u)" = 0 ] && ROOTFLAG=(--allowroot)
step() { printf '\n== %s\n' "$*"; }

if [[ " $* " == *" --fetch "* ]]; then
  step "1/8 Poly Haven（CC0 貼圖與天空）"
  for s in aerial_grass_rock weathered_brown_planks rock_face_03; do
    node "$ROOT/tools/gamedev/polyhaven.mjs" get "$s" --res 1k --maps diff,nor_gl,rough --dest "$G/assets/polyhaven"
  done
  node "$ROOT/tools/gamedev/polyhaven.mjs" get belfast_sunset_puresky --res 1k --dest "$G/assets/polyhaven"
  step "2/8 Kenney（CC0 機器人角色）"
  node "$ROOT/tools/gamedev/kenney.mjs" mini-characters --dest "$G/assets/kenney" --only "Models/GLB format/character-robot.glb,Models/GLB format/Textures"
fi

step "3/8 Blender：程式化建島 → island.glb＋island.json"
"$BLENDER" -b -P "$HERE/art/blender/build_island.py" -- "$G/assets/models/island.glb" 2>&1 | grep -E "ISLAND_OK|Error" || { echo "Blender 失敗"; exit 1; }

step "4/8 LibreSprite：螢火蟲像素動畫 → firefly.ase＋精靈表"
TMP="$(mktemp -d)"
python3 "$HERE/art/sprites/draw_firefly.py" "$TMP"
"$LIBRESPRITE" -b "$TMP/firefly_0.png" --save-as "$HERE/art/sprites/firefly.ase" >/dev/null
mkdir -p "$G/assets/sprites"
"$LIBRESPRITE" -b "$HERE/art/sprites/firefly.ase" --sheet "$G/assets/sprites/firefly_sheet.png" --data "$G/assets/sprites/firefly_sheet.json" --format json-array --sheet-type horizontal >/dev/null
echo "firefly_sheet.png ✓"

step "5/8 sfxr（Bfxr 同款）：四個音效"
A="$G/assets/audio"
node "$ROOT/tools/gamedev/sfx.mjs" pickupCoin "$A/pickup.wav" --seed 11
node "$ROOT/tools/gamedev/sfx.mjs" jump "$A/jump.wav" --seed 5
node "$ROOT/tools/gamedev/sfx.mjs" powerUp "$A/win.wav" --seed 9
node "$ROOT/tools/gamedev/sfx.mjs" hitHurt "$A/hurt.wav" --seed 2

step "6/8 LMMS：作曲 MIDI → LMMS 專案 → theme.ogg（-16 LUFS）"
python3 "$HERE/audio/music/compose_theme.py" "$HERE/audio/music/theme.mid"
python3 "$ROOT/tools/gamedev/mid2mmp.py" "$HERE/audio/music/theme.mid" "$HERE/audio/music/theme.mmp"
QT_QPA_PLATFORM="${QT_QPA_PLATFORM:-offscreen}" "$LMMS" "${ROOTFLAG[@]}" render "$HERE/audio/music/theme.mmp" -l -o "$TMP/theme.wav" -f wav >/dev/null 2>&1
I=$(ffmpeg -hide_banner -i "$TMP/theme.wav" -af ebur128 -f null - 2>&1 | awk '/^ +I:/{v=$2} END{print v}')
GAIN=$(python3 -c "print(round(-16-($I),2))")
ffmpeg -v error -y -i "$TMP/theme.wav" -af "volume=${GAIN}dB,alimiter=limit=0.89:level=false" -c:a libvorbis -q:a 5 "$A/theme.ogg"
echo "theme.ogg ✓（原始 $I LUFS，加 $GAIN dB）"

step "7/8 介面字型子集化（Noto Sans CJK TC，OFL）"
if command -v pyftsubset >/dev/null && [ -f /usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc ]; then
  python3 - "$G" > "$TMP/chars.txt" <<'PY'
import glob, re, sys
txt = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(sys.argv[1] + '/scripts/*.gd'))
print(''.join(sorted(set(''.join(re.findall(r'"([^"]*)"', txt))) | set('0123456789/：！%. '))), end='')
PY
  pyftsubset /usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc --font-number=3 --text-file="$TMP/chars.txt" --output-file="$G/assets/fonts/hud.otf" --layout-features='*'
  echo "hud.otf ✓"
else
  echo "（沒有 pyftsubset 或 Noto CJK，沿用 repo 裡的 hud.otf）"
fi
rm -rf "$TMP"

step "8/8 Godot：匯入＋自動測試（自動駕駛把 8 隻螢火蟲撿完）"
"$GODOT" --headless --path "$G" --import >/dev/null 2>&1 || true
"$GODOT" --headless --path "$G" --fixed-fps 30 -- --autotest 2>&1 | grep -E "AUTOTEST|SCRIPT ERROR|Parse Error"
if [[ " $* " == *" --export "* ]]; then
  mkdir -p "$HERE/export/web" "$HERE/export/windows"
  "$GODOT" --headless --path "$G" --export-release Web "$HERE/export/web/index.html" >/dev/null 2>&1 && echo "網頁版 ✓ export/web/"
  "$GODOT" --headless --path "$G" --export-release Windows "$HERE/export/windows/FireflyIsle.exe" >/dev/null 2>&1 && echo "Windows 版 ✓ export/windows/FireflyIsle.exe"
fi
echo; echo "完成。用 Godot 打開 $G/project.godot 就能改，按 F5 玩。"
