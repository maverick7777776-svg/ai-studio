# fusion-bt：三素材融合研究的回測腳本

只做研究，不下單。對應報告：`memory/finance-office/知識庫/交易研究融合/2026-12-06-三素材融合研究.md`。

```sh
cd tools/finance/fusion-bt
FUSION_DATA=/tmp/data ./fetch.sh      # 下載 67 檔＋加權指數日 K（FinMind 免費，未還原權息）
FUSION_DATA=/tmp/data python3 -I exits.py   # 五種出場 × 五種進場訊號，含樣本內（2013–19）／樣本外（2020–26）
FUSION_DATA=/tmp/data python3 -I rnd.py     # 隨機進場對照組（同出場、同大盤濾網，5 個種子）
```

| 檔案 | 內容 |
| --- | --- |
| `ind.py` | 讀檔、MACD(12,26,9)、台式 KD(9,3,3)、RSI(14, Wilder)、均線、ATR、量均 |
| `bt2.py` | 訊號 S0～S4 與單檔逐筆回測（隔日開盤進場、手續費 0.1425%、賣稅 0.3%、單邊滑價 0.1%、跳空穿停損以開盤價成交） |
| `exits.py` | 出場比較：跌破月線、10 日時間、3ATR 移動停損 40 日、3R 目標 20／40 日 |
| `rnd.py` | 隨機進場基準 |
| `rep.py` | 統計函式 |

限制：股票池是今天還在交易的 67 檔（有倖存者偏差）；價格未還原權息，除息日會被當成跳空下跌（結果偏保守）；不模擬跌停鎖死與處置股撮合；組合模擬用平倉權益，低估盤中回撤。
