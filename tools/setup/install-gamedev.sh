#!/usr/bin/env bash
# 0 元遊戲開發工具組（Linux／雲端環境）：Godot、Blender、LibreSprite、LMMS＋GM 音色庫、Godot 匯出範本。
# Poly Haven、Kenney、sfxr（Bfxr 同款）不用裝：工具櫃直接連官方來源或用 vendor/jsfxr。Git 環境本來就有。
# 用法：bash tools/setup/install-gamedev.sh         （裝到 /opt/gamedev，指令放 /usr/local/bin）
#       GAMEDEV_DIR=~/gamedev bash tools/setup/install-gamedev.sh
#       NO_TEMPLATES=1 …  不下載 Godot 匯出範本（1.3 GB，只有要匯出網頁版／Windows 版才需要）
# 要永久保留，把這個檔案的內容貼進雲端環境的 Setup script。版本：2026-12-27 查過的最新穩定版。
set -u
GODOT_VER="${GODOT_VER:-4.8}"
BLENDER_SERIES="${BLENDER_SERIES:-5.3}"; BLENDER_VER="${BLENDER_VER:-5.3.1}"
LIBRESPRITE_VER="${LIBRESPRITE_VER:-v1.1}"
DIR="${GAMEDEV_DIR:-/opt/gamedev}"; BIN="${GAMEDEV_BIN:-/usr/local/bin}"
LOG="${STUDIO_INSTALL_LOG:-/tmp/ai-studio-gamedev.log}"; : > "$LOG"
SUDO=""; [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null && SUDO="sudo"
ok=(); fail=()
try() { local name="$1"; shift; echo "===== $name" >> "$LOG"; if "$@" >> "$LOG" 2>&1; then ok+=("$name"); else fail+=("$name"); fi; }
mkdir -p "$DIR" 2>/dev/null || $SUDO mkdir -p "$DIR"
link() { $SUDO ln -sf "$1" "$BIN/$2"; }

godot() {
  cd "$DIR" && curl -fsSL -o godot.zip "https://downloads.godotengine.org/?version=${GODOT_VER}&flavor=stable&slug=linux.x86_64.zip" \
    && unzip -oq godot.zip && rm godot.zip && link "$DIR/Godot_v${GODOT_VER}-stable_linux.x86_64" godot
}
templates() {
  [ -n "${NO_TEMPLATES:-}" ] && return 0
  local T="$HOME/.local/share/godot/export_templates/${GODOT_VER}.stable"; mkdir -p "$T"
  cd "$DIR" && curl -fsSL -o tpl.tpz "https://downloads.godotengine.org/?version=${GODOT_VER}&flavor=stable&slug=export_templates.tpz" \
    && unzip -oqj tpl.tpz templates/version.txt templates/web_nothreads_release.zip templates/windows_release_x86_64.exe templates/windows_release_x86_64_console.exe templates/linux_release.x86_64 -d "$T" \
    && rm tpl.tpz
}
blender() {
  cd "$DIR" && curl -fsSL -o b.tar.xz "https://download.blender.org/release/Blender${BLENDER_SERIES}/blender-${BLENDER_VER}-linux-x64.tar.xz" \
    && tar xf b.tar.xz && rm b.tar.xz && link "$DIR/blender-${BLENDER_VER}-linux-x64/blender" blender
}
libresprite() {
  cd "$DIR" && curl -fsSL -o ls.zip "https://github.com/LibreSprite/LibreSprite/releases/download/${LIBRESPRITE_VER}/libresprite-development-linux-x86_64.zip" \
    && unzip -oq ls.zip && rm ls.zip && chmod +x LibreSprite-x86_64.AppImage && ./LibreSprite-x86_64.AppImage --appimage-extract >/dev/null \
    && rm -rf libresprite && mv squashfs-root libresprite && rm LibreSprite-x86_64.AppImage || return 1
  # AppImage 在容器裡常沒有 FUSE：解開後直接跑；批次模式用 SDL 假顯示，不需要螢幕
  cat > /tmp/libresprite.sh <<EOF
#!/bin/sh
R="$DIR/libresprite"
export LD_LIBRARY_PATH="\$R/usr/lib:\${LD_LIBRARY_PATH:-}"
export SDL_VIDEODRIVER="\${SDL_VIDEODRIVER:-dummy}" XDG_RUNTIME_DIR="\${XDG_RUNTIME_DIR:-/tmp/xdg-\$(id -u)}"
mkdir -p -m 700 "\$XDG_RUNTIME_DIR" 2>/dev/null
exec "\$R/usr/bin/libresprite" "\$@"
EOF
  $SUDO install -m 755 /tmp/libresprite.sh "$BIN/libresprite"
}
apt_pkgs() {
  $SUDO apt-get update -q && DEBIAN_FRONTEND=noninteractive $SUDO apt-get install -y -q --no-install-recommends \
    lmms fluid-soundfont-gm ffmpeg xvfb mesa-vulkan-drivers libgl1-mesa-dri fonts-noto-cjk unzip xz-utils
}
pipx() {
  local PIP="python3 -m pip install -q --break-system-packages"
  python3 -m pip install --help 2>/dev/null | grep -q -- --break-system-packages || PIP="python3 -m pip install -q"
  $PIP mido pillow fonttools
}

try "系統套件（LMMS、GM 音色庫、ffmpeg、Xvfb、軟體繪圖、中文字型）" apt_pkgs
try "Python 套件（mido、Pillow、fonttools）" pipx
try "Godot ${GODOT_VER}" godot
try "Godot 匯出範本（網頁、Windows、Linux）" templates
try "Blender ${BLENDER_VER}" blender
try "LibreSprite ${LIBRESPRITE_VER}" libresprite

echo "安裝成功：${#ok[@]} 項"; for x in "${ok[@]}"; do echo "  ✓ $x"; done
if [ ${#fail[@]} -gt 0 ]; then echo "安裝失敗：${#fail[@]} 項（多半是網路政策擋住，原因見 $LOG）"; for x in "${fail[@]}"; do echo "  ✗ $x"; done; fi
echo "檢查：node tools/studio.mjs doctor"
exit 0
