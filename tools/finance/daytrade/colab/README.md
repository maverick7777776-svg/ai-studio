# 量化平台 × Google Colab

Colab 用來跑吃算力的量化回測。流程：這裡寫好 `.ipynb` → 放進 Quan 的 Google 雲端硬碟 `量化平台Colab/` → Quan 在 Colab 開啟「全部執行」→ 結果存回雲端硬碟的 `結果/`，我們再讀回來檢討。

規則
- 每次打包前先拉最新 ai-studio main 與 GPT 的量化平台（quantdesk-private），不用舊版覆蓋。
- 含持倉、成本、股數、金額的資料只放 Quan 自己的雲端硬碟，不進 ai-studio。
- 當沖統計與短線／長線帳戶、融資融券完全分開。

## 01 當沖大量回測（已完成，2026-12-08）
- 筆記本：`當沖大量回測.ipynb`（產生器在本機，內容同此檔）；回測程式 `../colab_backtest.py`（呼叫 `../dtlab.py`）。
- 雲端硬碟：`量化平台Colab/01-當沖大量回測/`，內含 `當沖大量回測.ipynb`、`程式.tgz`（dtlab.py＋colab_backtest.py）、`當沖資料.tgz.part00～04`（1m/5m K、alerts.json、universe.json，分包是因為上傳單檔有大小上限）、`結果/`。
- **每週更新資料包（2026-12-13 起）**：`python3 tools/finance/daytrade/colab/pack.py --out /home/user/colab01` 先檢查完整度（壞檔、落後個股、斷天），有壞檔就不打包；通過後產生 `當沖資料.tgz.part00…`（4MB 一包，包數依資料量變動，筆記本用萬用字元接回）、`程式.tgz`、`manifest.json`（sha256）。上傳前先把雲端硬碟裡舊的分包丟垃圾桶，避免新舊混在一起。只檢查：`--check`。
- 本機試跑：`python3 tools/finance/daytrade/colab_backtest.py --data <當沖資料>/intraday/1m --alerts <當沖資料>/alerts.json --out /tmp/out --seeds 20`

## 之後依序要做的筆記本
| # | 平台 | 為什麼吃算力 | 資料 | 放哪 |
|---|---|---|---|---|
| 02 | 量序 quantdesk `plan-backtest.js`／`structure-scan.js`（GPT 平台，Node） | 全市場結構掃描、計畫回測 | 公開行情 | 公開程式；私人設定留私人 repo |
| 03 | 融合規則回測 `tools/finance/fusion-bt` | 參數網格 × 樣本內外 | 日 K | ai-studio |
| 04 | `stock-scan.mjs` 16 層 × 全市場 | 每檔 16 層、上千檔 | 日 K、法人、財報 | ai-studio |
| 05 | `rulebook.mjs` 法則總庫約 120 項逐條驗證 | 每條法則都要回測勝率與失效條件 | 日 K | ai-studio |
| 06 | `fund-screen.py` 財務體質篩 × 歷年 | 多年財報回測 | 財報 | ai-studio |
| 07 | 持倉相關（position-watch、私人庫存） | 個人部位壓力測試 | 含成本 | 只進 Quan 雲端硬碟＋quantdesk-private |
