# 當沖回放模擬與演練台

研究與練習用，不下單、不保證獲利。報告：`memory/finance-office/知識庫/當沖模擬/2026-12-07-當沖訓練機影片-原理與回放模擬.md`。

- `fetch_intraday.py`：抓 Yahoo 1 分 K（約 7 天）／5 分 K（約 60 天）。
- `sim.py`：回放模擬器（ORB、VWAP 回測、隨機對照組），含手續費、當沖證交稅 0.15%、滑價、1% 風險、日停損。
- `grid.sh`：ORB 24 組參數樣本內外。結果在 `results/`。
- `trainer/`：當沖演練台網頁，`build_trainer_data.py` 產生題庫 `data.js`（40 檔 × 7 天 1 分 K）。

## 當沖決策系統（2026-12-07 晚）
- `crawl_tw.py`：每天爬證交所／櫃買 5 份官方資料（日行情、每檔當沖、法人），存專案資料夾 `finance/當沖資料/raw/`。
- `dtlab.py`：① 盤前量化篩選（`--plan 日期` 產出當沖計畫）② 大盤燈 ③ 個股盤感 ④ 9 種手法＋隨機對照組回放（`--split` 樣本內外）。
- `dtlab_pool.py`：所有訊號依進場當下的盤感條件分組；`dtlab_gate_check.py`、`dtlab_exit_check.py`：組合濾網與停損寬度檢查。
- 報告：`memory/finance-office/知識庫/當沖模擬/2026-12-07-當沖決策系統-量化篩選×大盤燈×盤感×策略庫.md`。
