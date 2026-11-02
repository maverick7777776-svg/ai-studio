# 金融辦公室評估與編制提案（2026-11-02）

> 狀態：提案，尚未編入名冊。編制與人選由城舵公決定；本文件只說明用處、限制與建議。
> 技能包已下載到 `vendor/financial-services/`（Anthropic 官方，Apache-2.0，免費），安裝見文末。

## 一、附件內容

Quan 貼的 Notion 頁〈Claude x 金融agents〉另存時頁面還在「載入中」，檔案裡只有作者（IG @lynexaai）的自媒體陪跑課程廣告、防假帳號提醒和兩張宣傳圖，**沒有金融 agents 的正文**。以下改以 Anthropic 官方來源為準：

- 2026-05 Anthropic 發布 10 個金融 agent 範本，可當 Claude Code／Cowork 外掛或 Managed Agents 使用。
- 官方 repo：`anthropics/financial-services`（本次下載 commit `6056506`，2026-10-28）。
- 官方聲明：不構成投資、法律、稅務或會計建議；只產出草稿給專業人員審核，不下單、不做投資推薦。

| 官方 agent | 做什麼 | 對 Quan 有沒有用 |
|---|---|---|
| Market Researcher | 產業／主題研究、競爭格局、同業比較 | **有**：萬象股界產業單元 |
| Earnings Reviewer | 讀法說與財報、更新模型、寫筆記 | **有**：財報／法說重點卡 |
| Model Builder | DCF、三表、同業比較模型（Excel） | **有**：估值教學與練習題 |
| Month-End Closer | 應計、滾動、差異說明 | **有一點**：工作室自己的成本月結 |
| Meeting Prep Agent | 客戶會議簡報包 | 少：需要 CRM |
| Pitch Agent | 投行提案簡報 | 用不到 |
| Valuation Reviewer、Statement Auditor、GL Reconciler | 基金行政與帳務核對 | 用不到 |
| KYC Screener | 開戶審核、制裁名單 | 用不到，且涉個資 |

## 二、能幫 Quan 做什麼

1. **萬象股界內容產能**：產業概覽（sector-overview）、競爭分析、事件日曆（catalyst-calendar）、財報與法說重點（earnings-analysis）可直接變成網站的產業單元、公司卡與每日「市場小教室」，全部標日期和官方出處。
2. **估值教學與練習場**：dcf-model、3-statement-model、comps-analysis 能產出可操作的 Excel 範例，做成「自己算一次」的練習題，答案由官方數字算出（沿用萬象股界現有規則）。
3. **Quan 自己的研究筆記**：thesis-tracker 追蹤自己對某產業或公司的假設是否被新數據證實或推翻；morning-note 整理每日重點。只給 Quan 本人看。
4. **工作室帳務**：秤銀師用 month-end-closer、variance-commentary 每月整理 token 與服務成本、找出超支原因。
5. **品質**：audit-xls 檢查模型公式錯誤，ib-check-deck 檢查簡報數字前後一致。

## 三、限制與風險

- **以美股為主**：範本預設 SEC 文件與美國付費資料庫（FactSet、S&P Capital IQ、PitchBook 等），這些連接器全部要付費，**已刻意不下載**。台股要改用免費公開資料：證交所與櫃買 OpenAPI、公開資訊觀測站、產業價值鏈平台，以及工作室已有的 `tw-stock-research`、`wanxiang-industry-data` 技能。
- **雲端連不到台股資料**：目前雲端環境擋了 openapi.twse.com.tw、www.tpex.org.tw、mopsov.twse.com.tw、law.moj.gov.tw、api.finmindtrade.com。要在雲端跑，Quan 需在專案設定的網路允許清單加入這些網域；不加的話只能在 Quan 自己電腦上跑。
- **數字可能出錯**：模型會算錯或抓錯期別，所有數字都要回官方來源核對，並保留查詢日期。
- **不是投資建議**：辦公室產出只供研究與教育。

## 四、法規邊界（台灣）

已查證：

- 《證券投資信託及顧問法》第 4 條：以獲取報酬為目的，對有價證券等提供分析意見或推介建議，屬證券投資顧問業務，須經主管機關許可。
- 同法第 107 條第 1 款：未經許可經營證券投資顧問業務，處 5 年以下有期徒刑，併科新臺幣 100 萬元以上 5,000 萬元以下罰金。法院實務常見數月徒刑加 100 萬元罰金（例：新竹地院 2026 年判決）。

工作室紅線（建議寫進制度）：

1. 對外內容（萬象股界）不給個股買賣建議、目標價、「推薦名單」、帶單；idea-generation 的「名單」只能內部用，不得對外發布。
2. 萬象股界只要開始收費（訂閱、付費會員、付費群組、課程搭配選股），上線前必須先請律師確認，屬於紅線、要 Quan 同意。
3. 每篇對外稿件附「本內容僅供教育研究，不構成投資建議」並由契紋師審稿。

**未查證、需律師確認**：免費網站但有廣告或贊助收入，是否會被認定為「以獲取報酬為目的」。目前沒有找到明確函釋，不要自行假設安全。

## 五、建議編制

不另開大辦公室，在「帳與情報部」下設**金融辦公室**，2 位新職 + 3 位現有成員兼任：

| 職位 | 人選 | 主要技能 | 免費工具 | 要 Quan 的帳號嗎 |
|---|---|---|---|---|
| 辦公室主任／產業研究 | 遠望塔哨（兼） | sector-overview、competitive-analysis、catalyst-calendar、tw-stock-research | 證交所／櫃買 OpenAPI、觀測站、產業價值鏈平台 | 不用 |
| 財報與法說分析師 | **新職** | earnings-analysis、earnings-preview、model-update、morning-note、thesis-tracker | 觀測站財報與法說影音、Python pandas | 不用；FinMind 免費帳號可選（需 email 註冊） |
| 估值建模師 | **新職** | dcf-model、3-statement-model、comps-analysis、xlsx-author、audit-xls | openpyxl、LibreOffice | 不用 |
| 金融法遵審稿 | 契紋師（兼） | 投顧法紅線檢查、免責聲明 | 全國法規資料庫 | 不用 |
| 工作室帳務 | 秤銀師（兼） | month-end-closer、variance-commentary | xlsx | 不用 |

數浪人（資料分析）支援圖表與儀表板，不另編入。

**需要 Quan 做的事只有兩件**（都免費）：
1. 若要在雲端跑：專案設定 → 雲端環境 → 網路允許清單加入上面五個網域。
2. 若要在自己電腦用：拉下這個分支後執行安裝指令。

## 六、安裝

```bash
bash tools/finance/install.sh            # 裝到 ~/.claude（同名的不覆蓋）
bash tools/finance/install.sh --update   # 先抓官方最新版再裝
```

裝完重開 Claude Code，就能用 `/sector`、`/comps`、`/dcf`、`/earnings`、`/thesis` 等指令與 50 個技能。
