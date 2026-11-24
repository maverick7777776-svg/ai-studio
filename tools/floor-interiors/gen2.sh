#!/bin/bash
# 用法：bash gen2.sh <prompt檔> <輸出png> <寬> <高> <參考圖...>
# 呼叫 codex exec 出一張圖；原圖（GPT 最大解析度、PNG 不壓縮）存到 <輸出目錄>/raw/，再等比裁切到指定寬高存成 <輸出png>。
HERE=$(cd "$(dirname "$0")" && pwd); P=$1; OUT=$2; W=$3; H=$4; shift 4
GEN=~/.codex/generated_images; mkdir -p "$HERE/logs" "$(dirname "$OUT")/raw"
args=(); for r in "$@"; do args+=(-i "$r"); done
name=$(basename "$OUT" .png); marker="$HERE/logs/.mark-$name"; touch "$marker"; sleep 1
codex exec --skip-git-repo-check -s read-only -C "$HERE" "${args[@]}" - < "$P" > "$HERE/logs/$name.log" 2>&1; rc=$?
img=$(find $GEN -type f \( -name '*.png' -o -name '*.jpg' -o -name '*.webp' \) -newer "$marker" -printf '%T@ %p\n' 2>/dev/null | sort -n | tail -1 | cut -d' ' -f2-)
if [ -z "$img" ]; then echo "FAIL $name rc=$rc"; grep -iE "error|limit" "$HERE/logs/$name.log" | tail -3; exit 1; fi
cp "$img" "$(dirname "$OUT")/raw/$name.png"
powershell -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$HERE/fit.ps1")" -In "$(cygpath -w "$img")" -Out "$(cygpath -w "$OUT")" -W $W -H $H
echo "OK $name <- $img"
