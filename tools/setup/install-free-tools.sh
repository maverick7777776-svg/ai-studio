#!/usr/bin/env bash
# 工作室免費開源工具一鍵安裝（Ubuntu／Debian 雲端環境）。已併入原本的音樂工具腳本 setup-music-tools.sh。
# 用法：把這個檔案的內容貼到雲端環境的 Setup script，或手動執行 bash tools/setup/install-free-tools.sh
# 全部是免費開源工具，不需要任何帳號或金鑰。對應哪個職位見 docs/TOOLS-GAP.md。
set -u
ok=(); fail=()
try() { local name="$1"; shift; if "$@" >/dev/null 2>&1; then ok+=("$name"); else fail+=("$name"); fi; }

SUDO=""; [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null && SUDO="sudo"
$SUDO apt-get update -q >/dev/null 2>&1

# 系統套件
try "fluidsynth＋GM 音色庫（音樂）"      $SUDO apt-get install -y -q --no-install-recommends fluidsynth fluid-soundfont-gm
try "sqlite3（資料）"                    $SUDO apt-get install -y -q --no-install-recommends sqlite3
try "tesseract 繁中 OCR（掃描合約、發票）" $SUDO apt-get install -y -q --no-install-recommends tesseract-ocr tesseract-ocr-chi-tra
try "sox（音訊處理）"                    $SUDO apt-get install -y -q --no-install-recommends sox
try "inkscape＋potrace（向量圖、點陣轉向量）" $SUDO apt-get install -y -q --no-install-recommends inkscape potrace
try "Noto CJK 字型（圖片、PDF 正確顯示中文）" $SUDO apt-get install -y -q --no-install-recommends fonts-noto-cjk

# Python 套件
PIP="python3 -m pip install -q --break-system-packages"
$PIP --version >/dev/null 2>&1 || PIP="python3 -m pip install -q"
try "music21＋mido（作曲、樂理、MIDI）"  $PIP music21 mido
try "lilypond（樂譜排版）"               $PIP lilypond
try "matplotlib＋plotly（圖表）"          $PIP matplotlib plotly
try "scipy＋statsmodels（統計）"          $PIP scipy statsmodels
try "duckdb（大檔資料查詢）"              $PIP duckdb
try "pymupdf（PDF 解析）"                $PIP pymupdf
try "opencc（簡繁轉換、台灣用語）"        $PIP opencc-python-reimplemented
try "semgrep（程式碼資安掃描）"           $PIP semgrep
try "detect-secrets（找外洩金鑰）"        $PIP detect-secrets

# Node 套件
try "axe-core（無障礙檢查，配 Playwright 用）" npm install -g --silent axe-core
try "lighthouse（網頁效能／SEO 評分）"    npm install -g --silent lighthouse
try "promptfoo（提示詞評測）"             npm install -g --silent promptfoo

echo "安裝成功：${#ok[@]} 項"; printf '  ✓ %s\n' "${ok[@]}"
if [ ${#fail[@]} -gt 0 ]; then echo "安裝失敗：${#fail[@]} 項（多半是網路政策擋住）"; printf '  ✗ %s\n' "${fail[@]}"; fi
exit 0
