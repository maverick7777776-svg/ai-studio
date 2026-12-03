#!/bin/bash
# 依序畫 28 張直式，每 4 張 commit+push；出錯（額度用完）就推已完成的並停。
ROOT=$(cd "$(dirname "$0")/../.." && pwd); cd "$ROOT"; I=dashboard/intro; P=reference/portrait
ref(){ [ -f "$I/hd/$1" ] && echo "$I/hd/$1" || echo "$I/$1"; }
push(){ git add $P && git commit -qm "直式原畫：$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && for i in 1 2 3 4; do git push -q origin codex/portrait-art && break; sleep $((i*5)); done; echo "PUSHED $1 $(git rev-parse --short HEAD)"; }
jobs=()
for n in tree street garden bench lamps corner entrance; do jobs+=("night/$n.jpg|$P/night/$n.png"); done
jobs+=("lobby.jpg|$P/lobby.png")
for f in 1F B1 B2 2F 3F 4F 5F 6F 7F 8F 9F RF; do jobs+=("floors/$f.jpg|$P/floors/$f.png"); done
for n in tree street garden bench lamps corner entrance; do jobs+=("$n.jpg|$P/$n.png"); done
jobs+=("aerial.jpg|$P/aerial.png")
done_=""; k=0
for j in "${jobs[@]}"; do
  src=${j%%|*}; out=${j##*|}; [ -f "$out" ] && continue
  if ! bash tools/portrait/gen.sh "$(ref $src)" "$out"; then [ -n "$done_" ] && push "${done_# }（中途停）"; echo "STOPPED at $out"; exit 1; fi
  done_="$done_ ${out#$P/}"; k=$((k+1))
  [ $k -ge 4 ] && { push "${done_# }"; done_=""; k=0; }
done
[ -n "$done_" ] && push "${done_# }"
echo ALLDONE
