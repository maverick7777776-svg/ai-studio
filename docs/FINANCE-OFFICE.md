# 金融辦公室・完整報告（2026-11-02）

> 金融辦公室是 **AI 虛擬工作室自己的獨立部門**，不屬於萬象股界；萬象股界只是它的客戶之一。
> Quan 的核心要求：**給一支股票名稱，就整理成一份完整卷宗**；附件（Claude x 金融 agents）裡的功能，辦公室都要有。
> 本報告是分析與使用說明；辦公室已建好，**但還沒有用真實資料跑過完整一輪**（原因見第七節）。

## 一、先講結論

1. 已建立金融辦公室（3 個職位）、1 條流程、1 個指令：`node tools/studio.mjs stock <名稱或代號> --agents`。
2. 官方金融套件 51 個技能、10 個 agent、33 個指令已下載到 `vendor/financial-services/`，辦公室各職位的技能清單已對應好。
3. 附件四大工具＋其餘工具逐項對應在第三、四節，每項標明「直接可用」「要換資料源」或「不適用」。
4. 台股資料全是免費公開來源；**付費資料庫（FactSet、S&P Capital IQ、PitchBook 等）一個都沒接**。
5. 最大的卡點：雲端現在連不到證交所、櫃買、觀測站。要在雲端跑，需要 Quan 把網域加進允許清單；否則只能在 Quan 電腦上跑（見第七節）。

## 二、附件的內容

Quan 貼的 Notion 頁〈Claude x 金融agents〉存檔時沒載入完，檔案內只有作者（@lynexaai）的自媒體課程廣告。後來 Quan 補貼的重點是：

- **四大工具**：Equity Research（一站式股票研究工作台）、Earnings Reviewer（財報分析）、Financial Analysis（財務模型與估值計算）、Market Researcher（從產業找投資機會）。
- **其餘十幾個工具**：後台會計、投資銀行、法規遵循（Compliance）、基金行政。

這與 Anthropic 官方 `anthropics/financial-services`（2026-05 發布）完全對得上，以下全部以該 repo 實際內容逐項核對（commit `6056506`，2026-10-28）。官方聲明：不構成投資、法律、稅務或會計建議；只產出草稿給專業人員審核，不下單、不做投資推薦。

## 三、四大工具逐項

| 工具 | 官方內容 | 辦公室由誰負責 | 能產出什麼 | 台股可用度 |
|---|---|---|---|---|
| **Equity Research** | `equity-research` 外掛：9 個技能 `sector-overview`、`earnings-analysis`、`earnings-preview`、`model-update`、`morning-note`、`idea-generation`、`initiating-coverage`、`thesis-tracker`、`catalyst-calendar`；指令 /sector、/earnings、/earnings-preview、/model-update、/morning-note、/screen、/initiate、/thesis、/catalysts | 點島客（股票研究員） | 產業概覽、財報更新報告（8–12 頁）、財報前預覽與情境、每日早報、選股篩選、首次覆蓋報告、論點追蹤、催化劑日曆 | 🟡 流程與格式可直接用；資料要改走證交所／櫃買／觀測站 |
| **Earnings Reviewer** | agent：讀法說逐字稿與財報 → 更新模型 → 寫筆記；用 `earnings-analysis`、`earnings-preview`、`model-update`、`morning-note`、`audit-xls`、`xlsx-author` | 點島客＋秤島匠 | 每季一份財報重點卡、模型更新、與上季比較的差異 | 🟡 台股法說有簡報與影音，逐字稿通常沒有，改讀簡報與財報附註 |
| **Financial Analysis** | `financial-analysis` 外掛：13 個技能（`comps-analysis`、`dcf-model`、`3-statement-model`、`lbo-model`、`competitive-analysis`、`audit-xls`、`clean-data-xls`、`deck-refresh`、`ib-check-deck`、`pptx-author`、`xlsx-author`、`ppt-template-creator`；`skill-creator` 因工作室已有同名而未收）；指令 /comps、/dcf、/3-statement-model、/lbo、/debug-model 等 | 秤島匠（估值建模師） | DCF、三表模型、同業倍數、LBO 的 Excel；模型稽核（資產負債表平衡、現金對得上、公式錯誤） | ✅ 方法與 Excel 結構直接可用；輸入數字改用台股財報 |
| **Market Researcher** | agent：產業／主題 → 產業概覽、競爭格局、同業比較、構想短名單；用 `sector-overview`、`competitive-analysis`、`comps-analysis`、`idea-generation`、`pptx-author` | 觀漂令派工，點島客執行；遠鏡客（研究員）補產業情報 | 產業研究筆記＋簡報；「短名單」只能內部使用 | 🟡 產業鏈可用產業價值鏈平台（ic.tpex.org.tw）對照 |

## 四、其餘工具逐項

| 類別 | 官方內容 | 對應技能 | 在工作室的用途 | 可用度 |
|---|---|---|---|---|
| **後台會計** | Month-End Closer、GL Reconciler 兩個 agent | `accrual-schedule`、`roll-forward`、`variance-commentary`、`gl-recon`、`break-trace` | 秤契師每月整理工作室成本（token、服務費）、差異說明 | 🟡 工作室帳很小，用得到 `variance-commentary` 與 `roll-forward`；`gl-recon` 需要真正的總帳，暫不適用 |
| **投資銀行** | Pitch Agent、`investment-banking` 外掛 | `pitch-deck`、`cim-builder`、`teaser`、`buyer-list`、`process-letter`、`merger-model`、`datapack-builder`、`deal-tracker`、`strip-profile`、`ib-check-deck` | 工作室沒有併購業務；`merger-model`（增減益分析）和 `strip-profile`（一頁公司簡介）可借來做研究卷宗附圖 | ⛔ 多數不適用；少數可借 |
| **法規遵循（Compliance）** | KYC Screener agent、`operations` 外掛 | `kyc-doc-parse`、`kyc-rules` | 官方用途是客戶開戶與反洗錢；工作室沒有客戶，**暫不啟用**。台灣的合規改由刻契人用《投顧法》紅線把關（第六節） | ⛔ 不適用（個資與制裁名單也要付費資料） |
| **基金行政** | Valuation Reviewer、Statement Auditor agent、`fund-admin` 外掛 | `nav-tieout`、`gl-recon`、`roll-forward`、`accrual-schedule`、`variance-commentary`、`portfolio-monitoring`、`returns-analysis`、`ic-memo` | 工作室不管基金，不適用；`returns-analysis`（報酬敏感度表）可借來做估值敏感度 | ⛔ 多數不適用 |
| **私募股權** | `private-equity` 外掛 10 技能 | `deal-screening`、`deal-sourcing`、`dd-checklist`、`dd-meeting-prep`、`unit-economics`、`value-creation-plan`、`ai-readiness` 等 | 未列入附件重點，也不在需求內 | ⛔ 不適用；`unit-economics`（訂閱制公司的留存、LTV/CAC）可用在分析軟體訂閱型上市櫃公司 |
| **客戶服務** | Meeting Prep Agent | `client-report`、`client-review`、`investment-proposal` | 需要客戶與 CRM，**也會碰到投顧業務界線**，不啟用 | ⛔ 不啟用 |
| **夥伴外掛** | LSEG、S&P Global | 11 個技能 | 全部要付費資料帳號 | ⛔ 付費，不收 |

> 官方 10 個 agent 的 `tools:` 只開 Read/Write/Edit 與付費 MCP 連接器，在工作室不直接當 agent 用；辦公室的 3 個職位只借它們的**技能**，資料改走免費來源。

## 五、「給股票名就整理好」的卷宗

指令：`node tools/studio.mjs stock 2330 --agents`（名稱或代號都可以）

流程（`workflows/stock-brief.json`）：
1. **觀漂令**確認股票與官方產業別、列出要查的資料與來源順序。
2. **點島客**依固定 12 節整理卷宗，交觀漂令審，可被退回修改最多 2 次。
3. **秤島匠**做第 9 節估值區間（樂觀／基準／悲觀三情境＋假設表＋敏感度），**只給區間不給目標價**。
4. **刻契人**依《投顧法》檢查有沒有買賣建議、目標價、推薦語氣，免責聲明是否齊全；不同意就留異議紀錄。
5. **掌屜書記**整理成 `memory/finance-office/stocks/<代號>-<日期>.md`。

卷宗 12 節（`skills/finance-office/stock-brief/SKILL.md`）：身分 → 一句話 → 產品與營收結構 → 產業鏈位置 → 最新月營收 → 近 30 天重大訊息 → 財報與法說重點 → 同業比較 → 估值區間 → 催化劑日曆 → 風險與反方觀點 → 出處與免責。每個數字附出處與查詢日期，查不到寫「未查到」。

沒加 `--agents` 時只會停在「等待」，不會偷偷用假資料；已實測可正常建立項目並停在等待。

## 六、限制與法規邊界

**資料與準確度**
- 模型會抓錯期別或算錯，數字一律要回官方來源核對；每份卷宗都保留出處與日期。
- 官方範本以美股、SEC 文件為主；台股沒有 10-K／10-Q 與逐字稿，要換成觀測站的財報、年報、法說簡報。
- 新聞只能寫「報導指出」，不能當成公司確認的事實。

**台灣法規（已查證）**
- 《證券投資信託及顧問法》第 4 條：以獲取報酬為目的，對有價證券等提供分析意見或推介建議，屬證券投資顧問業務，須經主管機關許可。
- 同法第 107 條第 1 款：未經許可經營，處 5 年以下有期徒刑，併科新臺幣 100 萬元以上 5,000 萬元以下罰金；實務判決常見數月徒刑加 100 萬元罰金。以全國法規資料庫現行條文為準。
- **未查證、需律師確認**：免費網站但有廣告或贊助收入，是否算「以獲取報酬為目的」，我沒找到明確函釋，不要自行假設安全。

**辦公室紅線**
1. 不給買賣建議、目標價、推薦名單；`idea-generation` 的短名單只能內部使用，不對外發布。
2. 對外內容一律由刻契人審稿，結尾固定寫「本內容僅供教育與研究，不構成任何投資建議」。
3. 萬象股界若要收費（訂閱、付費群組、課程搭配選股），上線前先請律師確認，並需 Quan 明確同意。

## 七、網路與帳號：還缺什麼

| 項目 | 狀態 | 要 Quan 做什麼 |
|---|---|---|
| 證交所 OpenAPI（openapi.twse.com.tw） | 雲端被擋 | 專案設定加入允許網域 |
| 櫃買 OpenAPI（www.tpex.org.tw） | 雲端被擋 | 同上 |
| 公開資訊觀測站（mopsov.twse.com.tw） | 雲端被擋 | 同上 |
| 全國法規資料庫（law.moj.gov.tw） | 雲端被擋 | 同上（刻契人查條文用） |
| FinMind（api.finmindtrade.com，免費版需註冊） | 雲端被擋、選用 | 可不加；要用才需要 Quan 免費註冊並提供 token |

加法：[專案設定](#project-settings/environment) → 雲端環境 → 網路存取，加入以上網域。不加也可以：在 Quan 的電腦上 `bash tools/finance/install.sh` 後直接用，電腦連網不受這個限制。**全部免費，沒有任何付費項目。**

## 八、編制

| 職位 | 人選 | 引擎／難度 | 主要技能 | 免費工具 |
|---|---|---|---|---|
| 金融辦公室主任 | **觀漂令**（新，`fin-chief`） | Claude Code／complex | 收件分派、出稿前核對 | 證交所／櫃買 OpenAPI、觀測站 |
| 股票研究員 | **點島客**（新，`fin-research`） | Claude Code／complex | tw-stock-research、earnings-analysis、sector-overview、comps-analysis、thesis-tracker、catalyst-calendar… | 同上＋產業價值鏈平台 |
| 估值建模師 | **秤島匠**（新，`fin-model`） | Claude Code／complex | dcf-model、3-statement-model、audit-xls、xlsx-author… | openpyxl、LibreOffice |
| 法遵審稿 | 刻契人（現有，跨部門支援） | — | 投顧法紅線檢查 | 全國法規資料庫 |
| 帳務 | 秤契師（現有，跨部門支援） | — | variance-commentary、roll-forward | xlsx |

三位新職位都有自己的提示詞、記憶與獨立思維（觀漂令問「出處是什麼？」、點島客問「靠什麼賺錢？」、秤島匠問「假設誰定的？」），異議會留紀錄。

## 九、安裝與使用

```bash
bash tools/finance/install.sh              # 把 52 個技能（51 官方＋stock-brief）、10 agent、33 指令裝到 ~/.claude
bash tools/finance/install.sh --update     # 先抓官方最新版

node tools/studio.mjs stock 2330 --agents  # 整理台積電卷宗（需連得上資料網站）
node tools/studio.mjs stock 2330           # 不加 --agents：只確認流程，停在「等待」
```

裝完在 Claude Code 可用 `/sector`、`/comps`、`/dcf`、`/earnings`、`/thesis`。

### 核心軟體：量序 QuantDesk（2026-12-06 接入）

GPT 設計的台股量化交易平台「量序」是金融辦公室的核心軟體，GPT 與工作室共用同一份（私人 repo `maverick7777776-svg/quantdesk-private`）。工作室**只讀**接入，不推送、不改量序程式；實盤帳務、成交與庫存留在量序正式站，不進工作室 repo。

```bash
node tools/studio.mjs quant sync                 # 第一次：把量序抓到 ai-studio 旁邊（或用 studio.local.json 的 projects.quantdesk 指路徑）
node tools/studio.mjs quant open                 # 開電腦後一鍵進入：啟動本機研究站 http://127.0.0.1:3010 並開瀏覽器
node tools/studio.mjs quant rules 5.3            # 查 v7.1 規則手冊（GPT 與 Quan 定稿）
node tools/studio.mjs quant pack 4533            # 角色用資料包：日 K、法人、融資券、營收、財報、估值（上市上櫃都行）
node tools/studio.mjs quant risk --entry 100 --stop 99 --target 105.5 --shares 1000   # 用量序本身的公式算費後 R（3.09R）
node tools/studio.mjs quant verify               # 跑量序自己的 217 項測試、驗收與期交所結算核對
```

投研會議（`studio desk`）預設會把量序資料包與 v7.1 第 3.3 節（16 層）、第 5.3 節（費後 R）放進資料船，上櫃股不再只有空殼；`--no-quantdesk` 可關掉。

## 十、還沒做的事（誠實清單）
- 沒有用真實台股資料跑過完整一輪卷宗（資料網站被擋），所以卷宗的實際品質還沒驗證；網域開了第一件事就是跑 2330 與一檔櫃買股各一次。
- 官方 51 個技能是下載原樣，沒有逐一改成台股版（例如單位、會計科目、財報期別）；先用到的幾個（earnings-analysis、dcf-model、comps-analysis）會在首輪跑完後調整。
- 3D 辦公室與看板還沒加金融辦公室的樓層與座位，需要「公仔」那串配合。

## 2026-12-07 資料來源目錄與授權提醒

- 證交所 143＋期交所 132 個開放資料集的目錄（中文名、欄位、分類）與 2026 休市日：`vendor/twse-mcp-catalog/`（來自 taux-io/twse-mcp，MIT）。
- **授權提醒（待核對）**：依該專案 2026-10-21 查證，證交所網站條款禁止程式自動下載，豁免只涵蓋 data.gov.tw 授權的資料。`openapi.twse.com.tw`、櫃買 OpenAPI 可用；我們工具裡抓的 `www.twse.com.tw/rwd` 的 `T86`、`STOCK_DAY` 不在豁免內。細節與受影響檔案見 `vendor/twse-mcp-catalog/SOURCE.md`。改不改由 Quan 決定，觀漂令、刻契人先評估。
