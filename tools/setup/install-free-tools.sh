#!/usr/bin/env bash
# 工作室免費開源工具一鍵安裝（Ubuntu／Debian 雲端環境）。已併入原本的音樂工具腳本 setup-music-tools.sh。
# 用法：把這個檔案的內容貼到雲端環境的 Setup script，或手動執行 bash tools/setup/install-free-tools.sh
# 全部是免費開源工具，不需要任何帳號或金鑰。對應哪個職位見 docs/TOOLS-GAP.md。
# 每一項的完整輸出寫進紀錄檔（預設 /tmp/ai-studio-install.log，可用 STUDIO_INSTALL_LOG 改），失敗時看這個檔。
set -u
LOG="${STUDIO_INSTALL_LOG:-/tmp/ai-studio-install.log}"
: > "$LOG"
ok=(); fail=()
try() {
  local name="$1"; shift
  echo "===== $name：$*" >> "$LOG"
  if "$@" >> "$LOG" 2>&1; then ok+=("$name"); else fail+=("$name"); fi
}

SUDO=""; [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null && SUDO="sudo"
try "apt 套件清單更新" $SUDO apt-get update -q

APT="$SUDO apt-get install -y -q --no-install-recommends"
# 系統套件（6 項）
try "fluidsynth＋GM 音色庫（音樂）"          $APT fluidsynth fluid-soundfont-gm
try "sqlite3（資料）"                        $APT sqlite3
try "tesseract 繁中 OCR（掃描合約、發票）"    $APT tesseract-ocr tesseract-ocr-chi-tra
try "sox（音訊處理）"                        $APT sox
try "inkscape＋potrace（向量圖、點陣轉向量）" $APT inkscape potrace
try "ffmpeg（剪、裁、合併、轉檔）"            $APT ffmpeg
try "Noto CJK 字型（圖片、PDF 正確顯示中文）" $APT fonts-noto-cjk

# Python 套件（9 項）
PIP="python3 -m pip install -q --break-system-packages"
python3 -m pip install --help 2>/dev/null | grep -q -- --break-system-packages || PIP="python3 -m pip install -q"
try "music21＋mido（作曲、樂理、MIDI）"  $PIP music21 mido
try "lilypond（樂譜排版）"               $PIP lilypond
try "matplotlib＋plotly＋mplfinance（圖表、K 線）" $PIP matplotlib plotly mplfinance
try "scipy＋statsmodels（統計）"          $PIP scipy statsmodels
try "duckdb（大檔資料查詢）"              $PIP duckdb
try "pymupdf（PDF 解析）"                $PIP pymupdf
try "opencc 官方版（簡繁轉換、台灣用語 s2twp）" $PIP opencc
try "semgrep（程式碼資安掃描）"           $PIP semgrep
# 語音轉文字：faster-whisper（MIT，本機跑，不上傳音檔；模型第一次用時才下載）
try "faster-whisper（Whisper 逐字稿，固定版本）" $PIP faster-whisper==1.2.1
try "detect-secrets（找外洩金鑰）"        $PIP detect-secrets

# Node 套件（3 項）
# axe-core 是函式庫、沒有指令：用 node tools/setup/a11y-check.mjs <網址或 html> 執行（借用環境內建的 Playwright＋Chromium）。
try "axe-core（無障礙檢查，用 a11y-check.mjs 執行）" npm install -g --silent axe-core
# lighthouse 要找到 Chrome：CHROME_PATH=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome | head -1) lighthouse <網址> --chrome-flags="--headless=new --no-sandbox"
try "lighthouse（網頁效能／SEO 評分）"    npm install -g --silent lighthouse
try "promptfoo（提示詞評測）"             npm install -g --silent promptfoo

echo "安裝成功：${#ok[@]} 項"
for x in "${ok[@]}"; do echo "  ✓ $x"; done
if [ ${#fail[@]} -gt 0 ]; then
  echo "安裝失敗：${#fail[@]} 項（多半是網路政策擋住，詳細原因見 $LOG）"
  for x in "${fail[@]}"; do echo "  ✗ $x"; done
fi
exit 0
