# 來源檢索與移植位置

**三份原文仍缺。** 查找 docs/virtual-office-open-world-fitness-spec.md、mohist-ai-game-dev-tips-book.md 與 ai-game-making-threads-book.md。沒有為遺失的文字生成替代原稿。

## 位置

同帳號下三個庫的比對以工作室 README、AGENTS.md、docs/YUYU-FRAMEWORK.md、package.json、dashboard/office3d.html、dashboard/openworld.js 和 dashboard/yuyu-office/core/ 為準。獨立 ai-studio 的入口、角色檔、世界邏輯、圖書館與看板產生器在同一套 Node 專案。QuantDesk 是金融介面，沒有可承載大樓的同名 workspace，另外的股票雷達沒有工作室入口。功能放在 dashboard/yuyu-office/astra/，保留原看板與 3D 入口，兩者連往同一套八層實作。角色建置對照 roles/*.json，場景表保留舊房間別名，金融端只呼叫本機唯讀介面。沒有複製帳務、私人原圖或舊專案後端。

以 d0db09b 為盤點基準。開啟中的 #113、#114、#119 涉及舊備份、開放世界或健身視覺，未改其分支。其後 f885d77 更新當沖研究，另核對差異，沒有目標原稿。

## 搜尋方法與邊界

1. 以 gh repo list、git ls-remote 盤點帳號、refs/heads/*、refs/pull/*/head、標籤。抓取 refs 後對每個雜湊執行 git cat-file -e，當時列出的參照均可達。用 git log --all 讀提交標題與說明，用 git rev-list --objects --all 配合 git cat-file --batch-check、--batch 枚舉去重內容。
2. 以 gh api --paginate 取 issues?state=all、issues/comments、pulls/comments，每頁 100。包含 PR 文字、留言與上傳檔線索。檢查 docs、uploads、書目、技能、歷史路徑、壓縮檔及 UTF-8、UTF-16 文字，並用 pdftotext 交叉查核 PDF。另查 Google Drive 可見檔名。未把私有內文搬進公開庫。
3. 兩輪式樣含三個檔名的標點變體、mohist、鉅墨、墨家、78 招／條、虛擬健身規格、483 行、AI 做遊戲、Threads、5 則、五法及 #81 鄰近遊戲關鍵字。逐查 [工作室命中](hits.json)。可見 20 個不同路徑，包括登記卡、技能摘要、舊測試、角色傳記、目錄與站點圖。其他庫只有舊盤點、PR 本身與 PDF 二進位偶合，抽取文字後排除。壓縮檔有一筆缺中央目錄，讀取本機標頭只辨出一筆 mp4。
4. [盤點統計](lookup.json) 記錄各庫分支、PR、commit、blob 與處理分類。分別有 594、110、4 筆 commit，工作室及金融庫有 91、44 個分支及 119、41 個 PR 頭。受保護記憶、金鑰、不可達或刪除的物件、未授權的外部上傳、影像內文字和影片逐字稿不在全文查找範圍。外部 GDC 連線收到 CONNECT 403，影片條目按可核標題或摘要記錄。
5. 現行 94 份技能原文保留在原路徑。執行 sha256sum -c docs/astra63/skills.sha256 可重驗。[歷史版本](skill-history.json) 收錄去重後 98 個 blob，含相同內容共用物件的情形。每項適用性見[追溯表](../virtual-office-astra63-traceability.md)。

## 能定位的工作室檔案

|ai-studio 路徑|最後變更|SHA-256|
|---|---|---|
|dashboard/library/books/aee6595efa.js|8b0c2ac182bcd548b97a0cdc7473abc7a4388f51|7e0dd2e877d5d67fc8d2b4c61479c8f21b93df7bf6eb1e4c571f56bd6b12f8f3|
|dashboard/library/books/c1188bb408.js|8b0c2ac182bcd548b97a0cdc7473abc7a4388f51|31af3893e48067ca7cf8140b9efeb69ac147af54a604a9cf7c0d5a31b13cb17e|
|dashboard/library/books/e9ddd8b902.js|8b0c2ac182bcd548b97a0cdc7473abc7a4388f51|093a360478c34e3d40f00befcc290f87ab9e1f80321929fba88bf8cb21c0cdf4|
|dashboard/library/registry.json|8b0c2ac182bcd548b97a0cdc7473abc7a4388f51|cd0855be8823835cdd9ba7546e4765dfa739b2c81832bc30490a7de458bd9ec2|
|dashboard/world/skills-audit.json|75ceba29ba8e4d5f9423506d11a0b65e8a6f4b79|e0f32de49d947bbe8c3c7f6f02454164da1bb358fedf61504202d748ff556017|
|dashboard/data/gym-config.js|d12fdd0175b2bea23ff2a0626a5d426689ff1871|b3d05ec2bab50b3c9f4132202456e2fbafde8d60e0e0e3c041476326ab29c791|
|references/fitness-research/健身與運動科學－文獻矩陣.csv|d60bdd5ac2e2f9c5a7f7f784e4a134adfa70b3ce|9408ae330d87e86eb9e8587f16ced0b8e95cf67c95e33ce418240e87155680c7|

## 恢復後的增量核對

工作基準已前移至 `23f7c74399ac607b629a825bc650eaae4c442555`。第一次盤點後再比對三庫 refs，工作室有 92 個遠端分支和 122 個 PR 頭，受限金融庫有 45 個分支和 42 個 PR 頭。以舊快照所有 refs 為排除集合，對新增物件查標題、路徑及內容。工作室 337 個新增物件中檢索 259 筆文字與提交，另查 4 筆變更的 issue 或留言，命中 [11 筆物件](hits-delta.json)。金融庫 18 個新增物件中檢索 9 筆文字與提交及 1 筆變更的 issue，沒有命中。股票雷達無增量。#121 的金融接入涉及另一套工作紀錄，這裡沿用隔離的唯讀快照。#122 的收盤研究未作模型資料源。

#120 的 `7faa5f2a049690691a4c40517ec8ccf262989bc6` 有新增檔案。以下僅提取來源摘要和適用方法，不引入其他 PR 的執行邏輯。

* `dashboard/world/claude-skills.json` 的 SHA-256 為 `70080e0c1874e444d14292890aeaeddcb5963532959c2025903e4d6a9c0c0b2f`。191 張登記卡的用途逐一對照[補充表](cards.md)，其中沒有相應的 191 份 SKILL.md 原文。
* `docs/renovation/2026-12-14-健身四條暫定公式的文獻研究.md` 的 SHA-256 為 `c3abd48a2f63627ed0925bd91e34a451722596763fc14ebe195e116676c4937d`。可查到四項暫定門檻的討論，文內明載仍待審查，未據此重建規格或套用扣分。關聯文獻包括[蛋白質統合分析](https://pmc.ncbi.nlm.nih.gov/articles/PMC5867436/)、[睡眠](https://doi.org/10.1007/s40279-022-01706-y)、[能量赤字](https://doi.org/10.1111/sms.14075)。training.js 只使用遊戲內紀錄，office.test.js 驗證同日計分上限。
