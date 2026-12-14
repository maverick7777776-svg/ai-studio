# 金融辦公室：角色依量序作業＋排程值班

2026-12-08 Quan 問「他們有沒有真的會依量化平台作業」，回「做」，並補充「排程的動作他們也都要進行」。
這份文件是所有金融排程共用的值班規則；排程提示詞只寫「本班代號」，細節以這裡為準（改這份就好，不用改每個排程）。

## 一、量序作業台（角色自己開量序的唯一入口）

`node tools/finance/qd-role.mjs --role <角色 id> <功能> [代號]`（或 `node tools/studio.mjs qd …`）

| 功能 | 做什麼 |
|---|---|
| menu | 依角色專長列出能用的功能 |
| version | 核對量序最新版（fetch、可 fast-forward 就更新、列 GPT 新提交）；每個工作階段第一次操作會自動先跑 |
| pack | 量序資料包摘要（日 K、月營收、財報、估值、法人、融資券、股利、公告，附官方出處） |
| levels | 刻線師關卡圖（不帶任何人的成本，拒收 --pos） |
| scan | 全面檢查 16 層＋法則總庫＋型態適配（約 10 分鐘；同日同檔重用、多人同時要時排隊共用） |
| structure | 量序 structure-scan 結構型態（下降趨勢線、跌破反抽、W 底、杯柄…）與關卡 |
| patterns | 量序 K 線型態（含前後文說明與注意事項） |
| vp | 量序量價口訣 18 條檢核＋2017–2026 回測證據等級 |
| risk | 量序 calculateRisk：費後 R、淨損、淨利（公開紀錄遮蔽價位參數） |
| rules | 量序 v7.1 規則手冊 |
| fund | 財務體質篩（Z''、神奇公式、Graham、F-score…） |
| verify | 量序自己的測試＋驗收＋期交所結算核對 |
| roster / log | 誰接上了、今天各開幾次／呼叫紀錄（`log --session X --md`） |

- 每次呼叫自動記進 `memory/finance-office/量序作業紀錄/<日期>.jsonl`（誰、何時、功能、對象、量序版本、結果摘要）；
  `QD_PRIVATE=1` 時改記進 quantdesk-private `finance-office-private/量序作業紀錄/`。
- 角色檔 `quantdesk` 欄位寫每位角色用量序的角度、常用功能、會懷疑什麼；**不是固定流程**，用哪些、用幾次由角色自己判斷。
- 已接上 11 位：觀漂令、點島客、聽風使、刻線師、守漂哨、秤島匠（漂價廳六位）＋秤契師（風控）、數漂人（統計驗證）、遠鏡客（產業研究）、對跡師（核驗）、刻契人（法遵）。

## 二、投研會議

`node tools/studio.mjs desk <代號>`：每位角色的工作階段都能自己呼叫量序作業台（`--allowedTools Bash(node tools/finance/qd-role.mjs:*)`），
會議結束自動寫 `量序呼叫紀錄.md` 與 `meeting.json` 的 `quantdeskCalls`（從作業台紀錄取，不是角色自己說的）。

## 三、排程值班（值班表：`tools/finance/shifts.json`）

`node tools/studio.mjs shift list` 看全部。每個排程有一位主責、幾位組員：

| 時間 | 班 | 主責 | 組員 |
|---|---|---|---|
| 06:43 | 0643-version 量序版本核對 | 對跡師 | 數漂人 |
| 07:05 | 0705-us-check 美股後檢查（恐慌閘） | 觀漂令 | 聽風使、秤契師 |
| 07:53 | 0753-premarket 持倉盤前報告 | 觀漂令 | 守漂哨、刻線師、聽風使 |
| 08:31 | 0831-dt-plan 當沖盤前 | 守漂哨 | 刻線師 |
| 08:52 | 0852-dt-paper 盤中紙上當沖 | 守漂哨 | 刻線師 |
| 08:55 | 0855-watch 持倉盤中監看 | 守漂哨 | 秤契師 |
| 13:43 | 1343-dt-replay 當沖回放 | 數漂人 | 秤契師 |
| 16:13 | 1613-dt-blind 當沖盲測 | 刻線師 | 數漂人 |
| 18:17 | 1817-review 收盤全面復盤 | 觀漂令 | 點島客、聽風使、刻線師、守漂哨、秤島匠、秤契師 |
| 19:07 | 1907-six-price 全面量化六價表 | 刻線師 | 秤島匠、秤契師、點島客 |
| 21:37 | 2137-inspect 每日巡檢 | 對跡師 | 數漂人 |
| 週六 10:23 | sat-weekly 深度巡檢＋Colab | 數漂人 | 對跡師 |

### 排程觸發時怎麼做（每個金融排程都照這段）

0. 照原排程先拉兩個 repo 最新 main、判斷休市（休市就不值班）。`export QUANTDESK_DIR=<quantdesk-private 路徑>`。
   main 若還沒有 `tools/finance/role-shift.mjs`，略過值班、照原步驟做並在回報註明。
1. 把這一班要用的資料（排程原本要讀的檔案、持倉與條件單、前一班成果）整理成一個暫存檔 `<ctx>`（私人班可含持倉，存 /tmp，不進 ai-studio）。
2. `node tools/studio.mjs shift run <班> --context <ctx>`：機器上的 claude 已登入時，每位角色各開一個獨立工作階段自動值班。
3. 結束碼 3（雲端常見：claude CLI 沒登入）→ 改用子代理，每位角色一個獨立工作階段、彼此看不到：
   - 每位組員：`node tools/studio.mjs shift brief <班> <角色> --context <ctx>`，把輸出原文交給一個子代理（Agent）當它的完整任務；
     子代理必須真的執行簡報裡的量序作業台指令。拿回筆記存檔後 `node tools/studio.mjs shift save <班> <角色> <筆記檔>`。
   - 組員都交了，主責同樣做一次（brief 會自動附上組員筆記）。
4. `node tools/studio.mjs shift close <班>`：彙整值班紀錄＋量序呼叫紀錄；顯示有人沒開量序或沒交筆記，就補那位一次。
5. 接著照排程原本的步驟做完，但**判斷、結論、價位以主責的值班筆記為準**；排程本身負責核對數字、存檔、上傳、通報。
   盤中迴圈（08:52 紙上當沖、08:55 監看）每 3～5 分鐘的看盤由排程代守漂哨執行，紀錄標「代守漂哨執行」；開盤前劇本與收盤後檢討由角色寫。
6. 上傳：`memory/finance-office/值班/<日期>/<班>/`、`memory/works`、`memory/journals`、`量序作業紀錄` 跟著原本成果一起進 PR；
   私人班筆記與紀錄在 quantdesk-private `finance-office-private/值班/`、`量序作業紀錄/`，公開側只留誰做了什麼。
7. 回報給 Quan 時，原本格式的第一行之後加一行：「值班：主責 X、組員 Y，量序呼叫 N 次（功能…）」。

紅線不變：只研究、不送委託、不部署量序正式站；含持倉、成本、股數、金額的只進 quantdesk-private。

## 五、在大樓裡看得到（2026-12-14）

- 3F 金融辦公室走廊側牆有「量序作業看板」（`dashboard/realism/3f-quantdesk.js`）：量序版本、今天值班表（做完打 ✓）、最近的量序呼叫與一句話結果。
- 資料來自 `dashboard/data/quant-ops.js`，由 `node tools/finance/qd-office-export.mjs` 從量序作業紀錄匯出；`shift close` 與投研會議結束時自動跑。私人班只列次數。
- 接上量序的角色有空會自己走到看板前，講出自己最近一次真實的量序結果（寫進日記與動態）；值班時段優先叫那一班的人。開放世界裡老闆走近跟他們說話，也會聽到這筆紀錄。
- 一句話重點由 `tools/finance/qd-gist.mjs` 在呼叫當下從量序輸出抽出（risk 不帶價位）。
