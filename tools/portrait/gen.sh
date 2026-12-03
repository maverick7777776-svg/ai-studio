#!/bin/bash
# 用法：bash gen.sh <參考圖> <輸出png>：codex exec 依參考圖重構成 2:3 直式；原圖存同層 raw/，主檔等比補裁成寬×1.5 倍高。
HERE=$(cd "$(dirname "$0")" && pwd); REF=$1; OUT=$2
GEN=~/.codex/generated_images; mkdir -p "$HERE/logs" "$(dirname "$OUT")/raw"
name=$(basename "$OUT" .png); tag=$(echo "$OUT" | tr '/' '_'); marker="$HERE/logs/.mark-$tag"; touch "$marker"; sleep 1
codex exec --skip-git-repo-check -s read-only -C "$HERE" -i "$REF" - < "$HERE/prompt.txt" > "$HERE/logs/$tag.log" 2>&1; rc=$?
img=$(find $GEN -type f \( -name '*.png' -o -name '*.jpg' -o -name '*.webp' \) -newer "$marker" -printf '%T@ %p\n' 2>/dev/null | sort -n | tail -1 | cut -d' ' -f2-)
if [ -z "$img" ]; then echo "FAIL $OUT rc=$rc"; grep -iE "error|limit" "$HERE/logs/$tag.log" | tail -2; exit 1; fi
cp "$img" "$(dirname "$OUT")/raw/$name.png"
wh=$(powershell -NoProfile -Command "Add-Type -AssemblyName System.Drawing; \$i=[System.Drawing.Image]::FromFile('$(cygpath -w "$img")'); '{0} {1}' -f \$i.Width,\$i.Height; \$i.Dispose()" | tr -d '\r')
set -- $wh; W=$1; H=$(( W * 3 / 2 ))
powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$HERE/fit.ps1")" -In "$(cygpath -w "$img")" -Out "$(cygpath -w "$OUT")" -W $W -H $H
echo "OK $OUT ${W}x${H} (raw $wh)"
