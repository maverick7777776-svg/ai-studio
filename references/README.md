# 參考資料：重點與可借鏡的設計

> **狀態：附件待補。** 2026-11-01 老闆說附上的截圖與影片沒有送達工作室，以下先依公開網頁整理（來源附在每節）。
> 收到附件後由盤點員補上「附件裡看到的」那一欄，並把截圖放在 `references/assets/`。
> 「口袋經紀的分工」查不到公開資料，整節等附件。

## 1. Munder Difflin（開源 AI 虛擬辦公室）

來源：[themenonlab 介紹文](https://themenonlab.blog/blog/munder-difflin-office-of-coding-agents)、[mer.vin 報導](https://mer.vin/news/munder-difflin-turns-coding-agents-into-a-self-running-office/)、GitHub [antoniolago/munder-difflin](https://github.com/antoniolago/munder-difflin)、[chaitanyagiri/munder-difflin wiki](https://github.com/chaitanyagiri/munder-difflin/wiki)

重點：
- Electron 桌面程式，把 Claude Code、Codex、Gemini 等指令列工具各包成一個「員工」，用使用者原本的訂閱額度，資料留在本機。
- 有一個總指揮（Michael，使用者的分身）負責分派、轉送、裁決；使用者只對他下指令。
- 員工之間用檔案收發信：寫進自己的 `outbox/`，路由器送到對方的 `inbox/`；整個「蜂巢」是一個本機 git repo，只有一個提交者，避免鎖衝突。
- 花錢、範圍變更、破壞性操作進入「待核准佇列」，其他自動跑。
- 熔斷器：員工打轉、重複犯錯、超出預算時，依「引導 → 限制 → 停止」處理。每個員工有 token 預算，成本寫進帳本。
- Pixi.js 2D 辦公室：每個員工是一個小人，工作時走到座位，訊息信封在桌間飛。點桌子開該員工的終端機。

工作室借鏡（已做／待做）：
- ✅ 紅線動作進核准：`AGENTS.md` 第一節＋守門員＋`memory/approvals.md`。
- ✅ 帳本與上限：`memory/ledger/usage.json`、`studio.config.json` 的 `limits`。
- ✅ 檔案即狀態、工具無關：角色／流程／專案全是 JSON／Markdown。
- ✅ 主管＝總指揮的角色（`roles/manager.json`），老闆只看秘書整理的結果。
- ⏳ 員工收件匣／寄件匣（第二階段：`memory/inbox/<role>/`）。
- ⏳ 熔斷器三段（第二階段：同一步驟連續錯誤 N 次自動停）。

## 2. 像素辦公室（Pixel Agents 等）

來源：[pixel-agents 專案資訊](https://awesome.ecosyste.ms/projects/github.com%2Fpablodelucca%2Fpixel-agents)、[claude-office](https://cdn.jsdelivr.net/gh/paulrobello/claude-office@main/README.md)、[pixel-office](https://github.com/fakeminjun7321/pixel-office)

重點：
- VS Code 擴充，把每個 Claude Code 終端機變成一個像素小人；打字＝寫程式、翻書＝讀檔、對話泡泡＝等使用者回覆或等權限。
- 純觀察：讀 Claude Code 的 JSONL 紀錄檔，不用改 Claude Code。狀態靠推測，會偶爾短暫顯示錯。
- 子代理顯示成另一個小人並連到母代理；有辦公室佈置編輯器。

工作室借鏡：
- ✅ 看板「角色辦公室」區：每個角色一張桌子，狀態燈對應工作中（發光脈動）／等待／完成／錯誤，點桌子看人格與職責。
- ✅ 狀態不靠推測：由流程執行器實際寫入的執行紀錄推出，不會猜錯。
- ⏳ 像素美術（小人、桌椅）依分工由 Codex 出圖，第二階段接入看板。

## 3. Loop Engineering（迴圈式流程）

來源：[Machine Learning Mastery 入門](https://machinelearningmastery.com/an-introduction-to-loop-engineering/)、[Analytics Vidhya](https://analyticsvidhya.com/blog/2026/07/loop-engineering-for-ai-agents/)、[DEV：把目標和迴圈變成可驗證流程](https://dev.to/changyou/loop-engineering-turning-goal-and-loop-into-verifiable-ai-agent-workflows-1519)

重點：
- 迴圈：想下一步 → 做一個具體動作 → 看結果 → 壓縮狀態 → 判斷是否達標 → 重複。
- 驗證優先用確定性檢查（測試、型別、lint），不接受代理自己說「做好了」。
- 停止條件：獨立驗證通過＝成功；次數上限、預算、沒有進展＝失敗並交給人。
- 角色：執行者、評分者、反思紀錄、總指揮、寫的人和查的人分開；人擁有目標與「完成」的定義。
- 人工檢查點不能太多，否則迴圈省不了時間。

工作室借鏡：
- ✅ 寫的人和查的人分開：盤點員收集、核驗員比對、測試員實跑，彼此獨立。
- ✅ 測試員「沒跑過就不說通過」，失敗附輸出；`npm run verify` 是確定性檢查。
- ✅ 人工檢查點只放在紅線（推 main、部署、刪除、付費）。
- ⏳ 「沒有進展」偵測與自動停（併入熔斷器）。

## 4. 口袋經紀的分工

> 待附件。查不到可確認的公開資料，不臆測。收到截圖或影片後補上：角色有哪些、誰交給誰、怎麼回報。
