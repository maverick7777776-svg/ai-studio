# 當沖回放模擬與演練台

研究與練習用，不下單、不保證獲利。報告：`memory/finance-office/知識庫/當沖模擬/2026-12-07-當沖訓練機影片-原理與回放模擬.md`。

- `fetch_intraday.py`：抓 Yahoo 1 分 K（約 7 天）／5 分 K（約 60 天）。
- `sim.py`：回放模擬器（ORB、VWAP 回測、隨機對照組），含手續費、當沖證交稅 0.15%、滑價、1% 風險、日停損。
- `grid.sh`：ORB 24 組參數樣本內外。結果在 `results/`。
- `trainer/`：當沖演練台網頁，`build_trainer_data.py` 產生題庫 `data.js`（40 檔 × 7 天 1 分 K）。
