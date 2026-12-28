# 備份索引（2026-12-13）給 GPT / Muse / Claude 讀

這個 repo 是「AI 虛擬工作室」的完整備份。先讀 [README.md](README.md) 與 [AGENTS.md](AGENTS.md)。

## 資料夾對照

| 位置 | 內容 |
|---|---|
| 根目錄各資料夾（roles/、tools/、docs/、memory/、dashboard/、finance/ 等） | 工作室本體與金融研究工具、文件 |
| `finance/當沖資料/` | 當沖用的 1 分／5 分 K、證交所與櫃買原始資料（`raw/`、`intraday/`）、每日當沖計畫 |
| `finance/匯通寶典/`、`選股法/`、`股市複盤/` 等 | 研究與教材文件 |
| `colab/` | 量化平台 Colab 套件與回測結果 |
| `benming-world/` | 本命世界美術圖（v2～v4、角色圖） |
| `project-files/` | 共用資料夾根目錄的影片、概念圖、巡檢影片、沙盤、預覽（備份 2026-12-13 補入） |
| `patches/`、`office-v5/`、`trading-room/` 等 | 交接用補丁與舊版成果 |

## 私人內容在哪裡
持倉、成本、股數、金額、雙帳戶研究、個股全面檢查、交易企劃、關卡圖，以及 Quan 在專案上傳的原始圖片／影片／文件，都放在另一個 repo：`quantdesk-private`，路徑 `finance-office-private/工作室備份/`。**這個 repo 不放持倉資料。**

## 改完怎麼合回來
1. 先 `git fetch origin`，從最新的 `main` 開新分支（不要用舊版覆蓋別人的更新）。
2. 改完推到自己的分支，開 PR；有衝突就合併，不要 force push。
3. 量化相關 PR：CI 綠、已拉最新版、解完衝突後可合併（Quan 2026-12-08 授權，限我們自己的 PR）。其他內容進 main 要先問 Quan。
4. 持倉類檔案只能進 `quantdesk-private`。
