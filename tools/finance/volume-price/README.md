# 量價口訣回測

研究報告：memory/finance-office/知識庫/量價口訣/2026-12-08-量價口訣與交易日誌分析器.md

```sh
mkdir -p /tmp/vpdata/yh
python3 -I fetch.py ../fusion/fetch.py /mnt/project-files/ai-studio/finance/當沖資料/universe.json /tmp/vpdata/yh   # Yahoo 10 年日線
python3 -I vp_daily_bt.py /tmp/vpdata/yh res250.json        # 250 日位階
python3 -I vp_daily_bt.py /tmp/vpdata/yh res120.json 120    # 120 日位階（敏感度）
python3 -I evidence.py res250.json evidence.json            # 分級（量序 volume-price-signals.js 用這份）
python3 -I vp_intraday_bt.py /mnt/project-files/ai-studio/finance/當沖資料/intraday/1m intra.json
```
成本：手續費 0.1425% 不打折×2＋證交稅 0.3%（當沖 0.15%）。對照組＝同一天全市場平均。資料不進 repo。
