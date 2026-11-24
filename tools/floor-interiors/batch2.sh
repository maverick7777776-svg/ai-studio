#!/bin/bash
# 第二批：1F/9F 重畫＋DT01 外觀夜景 7 張。每組做完 commit+push；出錯就把已完成的推上去後停。
# 需要環境變數 REFS（entrance.jpg、lobby.jpg）與 DAY（DT01 白天圖，檔名 05.png…14.png）。
ROOT=$(cd "$(dirname "$0")/../.." && pwd); cd "$ROOT"; T=tools/floor-interiors
push(){ git add reference && git commit -qm "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && for i in 1 2 3 4; do git push -q origin codex/floor-interiors && break; sleep $((i*5)); done; echo "PUSHED $1 $(git rev-parse --short HEAD)"; }
stop(){ [ -n "$(git status --porcelain reference)" ] && push "$1（中途停）"; echo "STOPPED at $2"; exit 1; }
F=reference/floor-interiors; N=reference/exterior-night
[ -f $F/1F-v2.png ] || bash $T/gen2.sh $T/prompts/1F-v2.txt $F/1F-v2.png 1672 941 $F/1F.png "$REFS/lobby.jpg" "$REFS/entrance.jpg" || stop "樓層室內圖 v2" 1F-v2
[ -f $F/9F-v2.png ] || bash $T/gen2.sh $T/prompts/9F-v2.txt $F/9F-v2.png 1672 941 $F/9F.png "$REFS/lobby.jpg" || stop "樓層室內圖 v2" 9F-v2
[ -n "$(git status --porcelain reference)" ] && push "樓層室內圖 v2：1F 少人、9F 拿掉紫光"
for grp in "13 11 07" "14 12 09 05"; do
  for n in $grp; do
    [ -f $N/$n.png ] && continue
    wh=$(powershell -NoProfile -Command "Add-Type -AssemblyName System.Drawing; \$i=[System.Drawing.Image]::FromFile('$(cygpath -w "$DAY/$n.png")'); '{0} {1}' -f \$i.Width,\$i.Height; \$i.Dispose()" | tr -d '\r')
    bash $T/gen2.sh $T/prompts/night-$n.txt $N/$n.png $wh "$DAY/$n.png" || stop "外觀夜景" night-$n
  done
  [ -n "$(git status --porcelain reference)" ] && push "外觀夜景：$grp"
done
echo ALLDONE
