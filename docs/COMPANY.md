# 公司模擬設定（原 AGENTS.md 全文，2026-11 進廠維護搬來）

> 這份只有在做「公司模擬」相關功能（角色、心情、日記、提案、KPI、3D 辦公室）時才需要讀。紅線與做事方式以根目錄 AGENTS.md 為準。


這份檔案是工作室所有角色（不論由 Claude Code、Codex 或其他工具執行）都必須遵守的總規則。
專案自己的規則（在原 repo 的 AGENTS.md / CLAUDE.md）若比這裡更嚴格，以更嚴格的為準；若比這裡寬鬆，以這裡為準。

## 一、絕對紅線（需要 Quan 明確同意）

以下動作（「出霧關」），**必須等 Quan（幕後決策者）在對話中明確說「同意」之後才能執行**。工作室的老闆大掌錨是 AI，它的同意不算；任何角色、任何自動流程、任何先前的「常態授權」都不能代替：

1. **推送到 main**（含 merge 到 main、直接 push、強制推送）。
2. **部署**（含任何會讓正式網站更新的動作，例如推 main 觸發 Cloudflare Pages 自動部署）。
3. 刪除 repo、分支、大量刪除檔案、清除玩家存檔。
4. 新增任何付費服務、外部 API 或帳號授權。
5. 對外交付成品、接外部合約或收款。

**紅線守衛（程式擋下，不靠自律）**：`.claude/settings.json` 掛了 `tools/hooks/guard.mjs`，在工作室資料夾最外層開 Claude Code 時，每個指令和讀寫檔執行前都先過一遍：推 main（`approvals.md` 沒有 Quan 的有效同意）、`--force` 強推、刪遠端分支、`git branch -D`、`git reset --hard origin/…`、`git clean -fd`、`rm -rf`（系統暫存資料夾除外）、讀或改金鑰檔（`.env`、私鑰）一律擋下；超過 40KB 的 Markdown 不整份讀，會回目錄要你按章節讀。被擋時照訊息改做法，不要想辦法繞過。從子資料夾開 Claude Code 會讀不到這份設定。

同意只對「那一次」有效，下次仍要重新取得。同意要記在 `memory/approvals.md`（誰、何時、同意了哪一次的什麼）。
關印司（守門員，`roles/gatekeeper.json`）負責在流程中檢查這一條：只認 `studio.config.json` 的 `owner.approvers`（目前只有 Quan）；沒有有效紀錄就把狀態設為「等待」並停下。蓋印前必須看過所有異議。

## 二、只做連接，不搬檔案

- 工作室只存「專案設定」與「盤點／核驗結果」，**不複製專案的原始碼或資料**。專案資料留在原 repo。
- 專案的本機路徑寫在 `studio.local.json`（不進 Git），或用環境變數指定；`projects/<id>/project.json` 只記 GitHub 位置與讀取規則。
- 對專案 repo 的任何改動，一律在該 repo 開分支、用 PR 提交。

## 三、結構與工具無關

- 角色：`roles/*.json`；流程：`workflows/*.json`；專案：`projects/registry.json` 與 `projects/<id>/project.json`；工作室設定：`studio.config.json`。
- 這些檔案只用 JSON 或 Markdown，任何工具都能讀。執行引擎（Claude Code、Codex）寫在角色的 `engine` 欄位，換工具不需要改結構。
- 分工：**Claude Code 負責建置與執行**；美術由**彩圖師**（`roles/artist.json`，Claude Code 主持）負責：正式圖優先寫工單交 Quan 電腦上的 Codex 出圖，Codex 不在線時用 Figma 生圖；其他角色不產出正式美術。

## 四、狀態：四種大狀態＋小狀態

| 代碼 | 顯示 | 意思 |
|---|---|---|
| `working` | 工作中 | 正在執行 |
| `waiting` | 等待 | 等人同意、等名額、等依賴 |
| `done` | 完成 | 跑完且驗證通過 |
| `error` | 錯誤 | 執行失敗或驗證不通過 |

大狀態固定這四種，不得自創。底下可以有**小狀態**（`studio.config.json` 的 `moods`），描述「現在在幹嘛」，有些會真的影響工作：

| 大狀態 | 小狀態例子 | 實際作用 |
|---|---|---|
| 工作中 | 埋頭苦幹、摸魚、偷看劇、打手遊、打盹 | 純描述 |
| 等待 | 補眠、吃點心、喝飲料、排隊等名額、在老闆門口罰站等簽核 | 名額滿或被否決時自動出現 |
| 完成 | 交給上級、被上級用紅筆退回第 N 次、上級點頭蓋章 | `--agents` 時上級真的會審稿，最多退回 2 次 |
| 錯誤 | 挨罵、重做、回家反省 | 第一次出錯挨罵並**自動重做一次**；當天再錯就**回家反省到明天，期間不能派工** |

完整清單（50 種，融合動漫、漫畫的職場梗，例如靈魂出竅、背景火焰、角落種蘑菇、石化、漩渦眼）與給看板／3D 辦公室用的資料格式（`mood.id`、`mood.pose`）見 `docs/STATES.md`，它由 `npm run verify` 從設定自動產生。
每位角色另有 1 到 2 個「職場動漫典型」當性格調味（`roles/library/`），只影響語氣與偏好的小狀態，不影響職責與獨立思維。

盤點結果的分類（已完成／進行中／未完成）是「項目進度」，不是角色狀態。

## 五、上限

- 同時開工的角色數量、每日用量上限寫在 `studio.config.json` 的 `limits`。
- 流程執行器（`node tools/studio.mjs run`）會強制檢查：名額滿了就排「等待」，當日用量用完就拒絕並標「錯誤」。
- 改全工作室上限屬於重大事件，要 Quan 同意。

## 六、每個角色都有獨立思維

- 每個角色有**自己的提示詞**（`roles/prompts/<id>.md`）和**自己的記憶**（`memory/roles/<id>.md`），不得共用，也不讀別人的記憶。
- 用 `--agents` 執行時，每一步都開一個**新的獨立工作階段**（`studio.config.json` 的 `engines.*.command`），角色只拿到自己的簡報，不繼承別人的對話。
- `mind.blindTo`：形成結論前看不到哪些角色的結論（例如核驗員看不到盤點員的結論、測試員看不到盤點員與核驗員的結論），避免附和。
- 每個角色都可以**提出異議**（dissent）；異議原文寫進盤點文件與看板，主管和秘書不得改寫或刪掉，只能整理給裁決者（部門主管、大掌錨或 Quan）決定。
- 只有關印司能**否決**（veto），否決會讓流程停在「等待」。

### 三條工作規則

1. **先各自寫，再看別人。**
2. **異議要留紀錄**，關印司蓋印前必須看過（看板與紀錄會寫「蓋印前看過 N 則異議」）。
3. **誰裁決**：部門內由部門主管；跨部門由大掌錨；出霧關由 Quan。`node tools/studio.mjs arbiter <角色A> <角色B> [--action <動作>]` 會回答該找誰。

### 組織

33 位角色，行主陽台加六個部門（引航室、墨工房、驗圖檯、繪籤房、契檯，以及漂價廳＝金融操盤室），對照表見 `roles/README.md`。人數改了要同步這裡，`npm run validate` 會比對文件寫的人數和 `roles/` 實際人數。
- 老闆＝**大掌錨**（AI，自己的工作階段）；Quan 是幕後決策者，只決定重大事件。
- 原建置員＝**鑄樁匠**（`builder`，Claude Code，主要執行者）；原美術員＝**彩圖師**（`artist`，Claude Code 主持，正式圖交 Codex）。
- `node tools/studio.mjs brief <角色> <專案>` 可以看某個角色實際收到的簡報。

## 七、日記

- 每個角色一本日記：`memory/journals/<角色>/YYYY-MM.md`；公司另有一本決策日誌：`memory/journals/company/`。
- 寫法參考時間戳工作日誌（Interstitial Journaling）與決策日誌（Farnam Street）：
  - 每一步：`時間｜做了什麼｜當下小狀態｜下一步`。
  - 有判斷的地方另記決策：情境、問題、考慮過的選項、決定、理由、預期結果與信心、當下狀態、回顧日。
  - 回顧日到了（`studio reviews` 會列出）要回來補「實際結果」，比對當初的判斷。
- 公司日誌記：否決、回家反省、創意大賽結果、獎勵。日記由流程自動寫，角色不得改別人的日記。
- 角色的方案、作品、想法另記在作品集 `memory/works/<角色>/`，初作標「🎖 初作」留作紀念（見 `memory/works/README.md`）。

## 八、提案與創意大賽

- 任何角色（不限職位）都能私下寫提案簡報：`memory/proposals/`。`--agents` 時角色工作中想到的點子會自動變成提案。
- **類別不限**：流程改善、畫作、音樂、公司家具、裝潢、特別企劃，什麼都可以（Quan 2026-11-03）。
- **不能是虛無的**：要是角色真的想出來的，寫出具體的第一步，或附上已經做出來的作品（`--file`）；兩者都沒有的不收。
- 每 7 天一屆創意大賽，所有新提案都能參加；每個角色在自己的工作階段投票（快答用 Haiku），**不能投自己**。
- 第一志願 3 分、第二 2 分、第三 1 分；前三名得積分與 7 天內的**額外每日用量**（真的會提高該角色的上限）。
- **前三名公司會考慮實現**：由主管排進工作；要上線、對外發佈或花錢的，照樣要過品質關與 Quan 同意。

## 九、模型分派

| 難度 | 模型 | 用在 |
|---|---|---|
| complex | Opus 5.5 | 複雜或需要判斷的日常任務：大掌錨、各部門主管、核驗、審查、建置、美術；關印司審下屬時也用這級（`reviewComplexity`） |
| routine | Sonnet 5.5 | 簡單、要效率：盤點、測試、秘書 |
| quick | Haiku 5.5 | 快問快答：關印司的閘門檢查、創意大賽投票 |

角色的 `complexity` 決定預設模型，流程步驟可以用 `complexity` 覆寫。

## 十、接什麼項目都可以

- 有 repo 的專案用 `studio register`（只連接，不搬檔案）。
- 沒有 repo 的事（任務、研究、創作、營運）用 `studio take <id> --name --brief --kind --assignee`，再用 `studio run task <id> --agents`。

### 流程檔位：依案子大小決定派幾個人

人越多、文件越多，成品不會因此變好（借鏡 CCGS 作者實測：同一份需求，開工前多寫 29 份文件的版本，盲評和試玩都排最後）。所以 `task` 流程分三檔，**預設 minimal**：

| 檔位 | 派誰 | 適合 |
|---|---|---|
| `minimal`（預設） | 只派負責人，做完自己檢查；秘書自動記錄 | 小事、先做出來看看 |
| `standard` | 主管拆解 → 負責人做（上級審，可退回）→ 審查員獨立檢查 | 要給別人用的成果 |
| `full` | standard 再加核驗員獨立複核 | 大案子、對外交付、上線前 |

- 單次調高：`studio run task <id> --agents --rigor standard`；長期設定：`studio take ... --rigor full` 或項目設定寫 `rigor`；全工作室預設在 `studio.config.json` 的 `rigor.default`。
- 開工時會寫出「這次派誰、不派誰」，印在指令結果、看板執行紀錄與 `WORKLOG.md`，免得以為整個團隊都在做。
- 發布閘門（`release`）不分檔，永遠全套。

### 畫面改動要截圖才算完成

改到畫面的項目（`studio take ... --visual`，或在項目設定寫 `screens: [{ name, target }]`），`task` 與 `release` 流程都會多一道踩霧匠的截圖驗收：
- 有 `screens` 時用 `studio kit shot` 自動打開截圖，順便抓頁面錯誤與**畫到視窗外的元素**（測試通過也抓不到的跑版），有問題會提出異議。
- 沒有 `screens` 就要自己把畫面打開看過，截圖放進 `projects/<id>/evidence/`（24 小時內有效，`studio.config.json` 的 `evidence.maxAgeHours`）。
- 找不到截圖就停在「等待」，不算完成。截圖會登記進作品集。

## 十一、公司制度

制度全文在 `workflows/hr-policy.md`（v0.1，Quan 2026-11-01 核准），可調數字在 `memory/hr/policy.json`。1 工作室月＝1 週真實時間，不強制排名。

| 指令 | 用途 |
|---|---|
| `studio standup [日期]` | 每日站會，寫到 `memory/standup/` |
| `studio weekly [週]` | 週會紅黃綠燈，寫到 `memory/weekly/`，等級記進人事檔 |
| `studio kpi <角色> [週]` | 單一角色 KPI（量不到的項目標「未量測」，不編數字） |
| `studio escalate <事件>` | 判斷要不要呈報 Quan；不在重大事件清單的由大掌錨自己決定 |
| `studio arbiter <A> <B> [--action]` | 這件爭議找誰裁決 |

範本：`workflows/daily-standup.md`、`weekly-review.md`、`post-mortem.md`、`offboarding.md`、`incident.md`、`contract-checklist.md`。

## 十二、技能從哪裡來

- **全員隨時可用 `auto-skill-finder`**：做到一半發現自己的職位缺技能，先用它找現成的（已安裝 → 帳號裡未啟用 → skills.sh），找到已安裝的就直接用。安裝新技能等同執行外部程式碼，要先看過 SKILL.md，並等 Quan 同意。
- **新增角色或新辦公室時必跑一次**：點墨師用 `auto-skill-finder` 對新職位的每項職能找技能，結果寫進該角色 `toolkit.ready`（已能用）、`toolkit.recommended`（建議安裝、待 Quan 同意）或 `toolkit.needsQuan`（要帳號、金鑰、付費）。
- 技能分配原則：是什麼職位就配什麼技能；帳號技能（claude.ai 裡 Quan 自己建的）直接寫名稱，工作室收錄的外部技能放 `vendor/` 並註明來源。分配表見 `docs/SKILL-ASSIGNMENTS.md`。
- **工具櫃**：已裝的免費開源工具用 `node tools/studio.mjs kit <工具> <目標> --role <自己的 id>` 執行，報告自動進作品集；先 `studio doctor` 看機器上缺什麼。說明見 `docs/TOOLKIT.md`。

## 十三、做事方式

- 每個功能要實際可運作，先跑再說；不要只交企劃或靜態展示。
- 發現問題直接修；修完跑 `npm run verify`，它會自動重新產生盤點文件、看板和 `STATUS.md`。
- 不把「有入口」「有名稱」當成完成；盤點要寫出依據（檔案、分支、提交）。
- 與使用者溝通用繁體中文。
