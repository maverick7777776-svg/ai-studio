#!/usr/bin/env bash
# 下載回測用日 K（FinMind 免費 API，未還原權息）。免費額度約每小時 300 次，超過會回 "upper limit"，等一小時再跑。
set -euo pipefail
D="${FUSION_DATA:-/tmp/data}"; mkdir -p "$D"; F="https://api.finmindtrade.com/api/v4/data"
for s in TAIEX 8027 2330 2317 2454 2308 2382 2303 2412 2881 2882 2891 2886 1301 1303 1326 2002 2603 2609 2615 3711 2357 2395 3008 3034 3037 3045 4904 2345 2379 2408 2344 3443 3661 6669 5269 3231 2356 2324 2353 2376 2377 3017 3324 2449 6415 8046 6274 1815 2368 3189 6488 5483 3105 8299 3529 6239 3653 3533 3044 2383 6213 3583 6187 3131 6640 2360 3680 5443 1560 3413 6196 2404 2610 2618 1216 2912 9910 1476 1477 2207 2105; do
  [ -s "$D/p$s.json" ] && grep -q '"data":\[{' "$D/p$s.json" && continue
  curl -s -m 60 "$F?dataset=TaiwanStockPrice&data_id=$s&start_date=2012-01-01" > "$D/p$s.json"; sleep 1
  grep -q '"data":\[{' "$D/p$s.json" || rm -f "$D/p$s.json"
done
ls "$D"/p*.json | wc -l
