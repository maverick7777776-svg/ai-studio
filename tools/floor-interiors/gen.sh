#!/bin/bash
# 用法：bash gen.sh B2 B1 1F   —— 每層呼叫一次 codex exec 出圖，裁成 1672x941 存 reference/floor-interiors/<F>.png
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$HERE/../.." && pwd)
REFS=${REFS:?set REFS to folder with entrance.jpg lobby.jpg cutaway.jpg}
GEN=~/.codex/generated_images; OUT=$ROOT/reference/floor-interiors; mkdir -p "$OUT" "$HERE/logs"
for F in "$@"; do
  desc=$(awk -F'\t' -v f="$F" '$1==f{print $2}' "$HERE/floors.tsv")
  [ -z "$desc" ] && { echo "未知樓層 $F"; exit 2; }
  marker="$HERE/logs/.mark-$F"; touch "$marker"; sleep 1
  { cat "$HERE/style.txt"; echo "$desc"; } | codex exec --skip-git-repo-check -s read-only -C "$HERE" \
     -i "$REFS/entrance.jpg" -i "$REFS/lobby.jpg" -i "$REFS/cutaway.jpg" - > "$HERE/logs/$F.log" 2>&1
  rc=$?
  img=$(find $GEN -type f \( -name '*.png' -o -name '*.jpg' -o -name '*.webp' \) -newer "$marker" -printf '%T@ %p\n' 2>/dev/null | sort -n | tail -1 | cut -d' ' -f2-)
  if [ -z "$img" ]; then echo "FAIL $F rc=$rc"; tail -15 "$HERE/logs/$F.log"; exit 1; fi
  powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$HERE/fit.ps1")" -In "$(cygpath -w "$img")" -Out "$(cygpath -w "$OUT/$F.png")"
  echo "OK $F <- $img"
done
