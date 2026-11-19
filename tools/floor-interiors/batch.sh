#!/bin/bash
# 依序出圖，每 3 張 commit+push 一次；出錯就把已完成的 push 上去後停。
ROOT=$(cd "$(dirname "$0")/../.." && pwd); cd "$ROOT"
push(){ git add reference/floor-interiors && git commit -qm "樓層室內圖：$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && for i in 1 2 3 4; do git push -q origin codex/floor-interiors && break; sleep $((i*5)); done; echo "PUSHED $1 $(git rev-parse --short HEAD)"; }
for grp in "B2 B1 1F" "2F 3F 4F" "5F 6F 7F" "8F 9F RF"; do
  done_=""
  for F in $grp; do
    [ -f reference/floor-interiors/$F.png ] && { done_="$done_ $F"; continue; }
    if bash tools/floor-interiors/gen.sh $F; then done_="$done_ $F"; else
      [ -n "$(git status --porcelain reference)" ] && push "${done_# }（中途停）"; echo "STOPPED at $F"; exit 1; fi
  done
  [ -n "$(git status --porcelain reference)" ] && push "${done_# }"
done
echo ALLDONE
