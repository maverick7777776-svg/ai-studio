# 分工規則：AI 做什麼、人做什麼（2026-12-14 老闆交代）

**AI 負責寫程式與貼圖草稿；人負責迭代、品檢、企劃、行銷。行銷在專案立案時就要配好，不是做完才補。**

| 工作 | 誰負責 | 實際做法 |
|---|---|---|
| 寫程式 | AI | 實作、測試、修錯。交出的是 PR，合併由人放行（原本的紅線不變） |
| 貼圖草稿 | AI | 只出草稿和變化版，定稿由人挑（畫師規則：圖先給老闆看） |
| 迭代 | 人 | 下一輪改哪裡、改到哪裡為止，由人決定。AI 可以列選項 |
| 品檢 | 人 | AI 角色（驗收員、審查員）可以先預檢、列問題，**最後放行由人決定** |
| 企劃 | 人 | 目標、受眾、範圍、優先順序 |
| 行銷 | 人 | 立案時就配好，見下一節。插旗人（growth）可以出草稿、整理數據 |

## 行銷立案即配置

每個項目的 `projects/<id>/project.json` 都要有 `marketing`，`tools/lib/core.mjs` 的 `validateProject` 會檢查，缺欄位就驗證失敗。必填欄位：

- `owner` 負責人。要填人，AI 角色填在 `aiSupport`。
- `audience` 受眾
- `message` 一句話訊息
- `channels` 管道（陣列）
- `launch` 首發時機
- `metric` 成功指標
- 對外發布（`external: true`）時，另外要寫 `redLine`：對外發文、投放需老闆明確同意。

各指令怎麼帶行銷配置：

- `studio register` 是 repo 專案的立案，沒有帶齊 `--audience --message --channels --launch --metric` 就不准登記，並同時產生 `projects/<id>/CHARTER.md` 立案單（分工＋行銷）。
- `studio take`（任務、研究、創作、維運）和 `studio stock`（研究卷宗）是內部項目，會自動帶入「對內行銷」：受眾是老闆與同事，管道是週報與看板，指標是老闆看完能直接決定下一步。
- 角色收到的簡報（`buildBrief`）會多兩行，寫明分工和這個項目的行銷配置，讓 AI 角色知道哪些事不能替人拍板。

## 既有項目

萬象股界、狀態文件補齊、第 49 課、量序四個項目在 2026-12-15 補登了行銷配置，`note` 欄有註明「補登」。量序是私人工具，不對外。

## 程式位置

- `tools/lib/division.mjs`：規則表（`DIVISION`）、`ownerOf`、`marketingErrors`、`internalMarketing`、`charterMarkdown`
- `tests/division.test.mjs`
