S="$(cd "$(dirname "$0")" && pwd)/sim.py"  # 在放 5m/ 資料夾的位置執行：bash path/to/grid.sh
for om in 15 30; do for st in mid far; do for mk in "" "--mkt-filter"; do for rr in 1.5 2 3; do
 for per in "2026-09-01:2026-11-04" "2026-11-05:2026-12-31"; do
  r=$(python3 $S --data 5m --strategy orb --fee-discount 0.3 --or-min $om --orb-stop $st $mk --rr $rr --days $per | grep "^orb")
  echo "om=$om stop=$st mk=${mk:-none} rr=$rr $per :: $r"
 done; done; done; done; done
