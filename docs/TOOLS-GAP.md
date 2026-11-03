# 各職位的真實職能、工具與缺口

> 2026-11-02 盤點。Quan 的要求：「是什麼職位就該有什麼技能，要真實的才能能力。」免費開源的工作室自己裝，只有帳號、金鑰、付費和設定才找 Quan。
> 2026-11-02 審查後更正：axe-core 用法、opencc 換官方版、WCAG 2.2、OWASP 標版本、拿掉 Suno 與沒有根據的「七成」、紙紋師由 Claude 主持並把正式圖交 Quan 電腦上的 Codex（ChatGPT Plus 已含）、「夠用」分成已實測與推定。
> 每個角色的資料寫在 `roles/<id>.json` 的 `toolkit`，提示詞裡也有同樣的「工具箱」段落，角色上工時就知道自己能用什麼、缺什麼。

## Quan 需要提供的

> 2026-11-02 Quan 定下原則：**能用免費就用免費；需要註冊登入的找他；額外付費的先不要。**

**要你做的（全部免費）**

| # | 要什麼 | 誰受惠 | 不給會怎樣 |
|---|---|---|---|
| 1 | **設定一次雲端環境**（網路權限＋安裝腳本，步驟在下一節） | 全體 | 每次開新工作階段，工具都要重裝；法規、證交所、標案等官方網站連不到 |
| 2 | **Canva 重新登入**（claude.ai → 設定 → 連接器） | 紙紋師 | 不能用 Canva 範本 |
| 3 | **Google Search Console＋GA4**：把萬象股界網站的檢視權限開給你的 Google 帳號 | 放燈人、數浪人 | SEO 與成效報告只能推估 |
| 4 | **在你電腦上裝 Codex，用你的 ChatGPT Plus 登入**（Plus 已含 Codex，不用另外付費） | 紙紋師 | 正式圖只能用 Figma 生圖 |

紙紋師由 Claude 主持（會寫工單、管品牌與授權），正式圖優先交給**你電腦上的 Codex** 出圖。雲端環境不能登入你的 ChatGPT，所以 Codex 一定在你電腦上跑。用法：

1. 在你電腦上安裝 Codex（`npm install -g @openai/codex`），執行一次 `codex`，選用 ChatGPT 帳號登入。
2. 紙紋師把每張圖寫成「Codex 美術工單」（畫面、尺寸、色票、檔名、放哪裡）。
3. 二選一：工作室透過遠端控制在你電腦上執行 Codex（你按一次同意）；或你把工單貼進 Codex，把產出的圖放回指定資料夾。
4. 紙紋師回收圖檔，登記授權與資產清單。Codex 不在線時，改用 Figma 生圖。

**付費，暫不使用**（有案子真的需要時再提出，由你決定）

| 服務 | 誰會用到 | 先用什麼免費替代 |
|---|---|---|
| ElevenLabs Music | 潮音師 | music21＋FluidSynth（器樂配樂） |
| Bright Data | 遠望塔哨 | WebSearch／WebFetch＋官方開放資料 |
| Ahrefs、Similarweb | 放燈人 | lighthouse、searchfit-seo、Search Console |
| Postiz 雲端版 | 放燈人 | 只寫貼文草稿與排程表，由你手動發 |
| Zoom、LINE 官方帳號付費方案 | 掌燈書記、渡口守 | Gmail、Google 行事曆 |

Suno 沒有官方公開 API，第三方轉接有違反服務條款的風險，所以不列。

## 雲端環境設定步驟（第 1 項，約 3 分鐘）

這個專案目前沒有選雲端環境，跑在沒有設定的內建環境，所以：裝的工具每次重開都會消失，而且網路只開放套件庫，`law.moj.gov.tw`、`openapi.twse.com.tw`、`web.pcc.gov.tw`、`data.gov.tw` 等官方網站都被擋（2026-11-02 實測）。

1. 打開專案設定 → Cloud environment 選單 → **Add cloud environment**。
2. **Network access**：選完整（Full）最省事；或選 Limited，在 Allowed domains 加入下面清單，並保留「Allow package managers」打勾。
   ```
   law.moj.gov.tw
   openapi.twse.com.tw
   www.twse.com.tw
   www.tpex.org.tw
   mops.twse.com.tw
   mopsov.twse.com.tw
   data.gov.tw
   web.pcc.gov.tw
   ```
3. **Setup script**：貼上 `tools/setup/install-free-tools.sh` 的全部內容（已併入原本的音樂工具腳本）。
4. 儲存。之後開的新工作階段就會自動裝好全部免費工具（約 4 分鐘）。

## 工作室已自己補上的免費工具（不需要你）

`tools/setup/install-free-tools.sh` 一次裝好 18 項，2026-11-02 在雲端容器實跑，18 項全部成功。每一項的完整輸出會寫進 `/tmp/ai-studio-install.log`，失敗時看這個檔就知道原因：

| 工具 | 用途 | 主要使用者 |
|---|---|---|
| FluidSynth＋GM 音色庫、music21、mido、lilypond、sox | 作曲、MIDI 轉真實樂器、樂譜、音訊處理 | 潮音師 |
| inkscape、potrace、Noto CJK 字型 | 向量圖、點陣轉向量、圖片與 PDF 中文不破字 | 紙紋師、描舷師、迎港使 |
| matplotlib、plotly、scipy、statsmodels、duckdb、sqlite3 | 圖表、統計、大檔資料查詢 | 數浪人、秤銀師、龍骨匠 |
| tesseract 繁中 OCR、pymupdf | 掃描合約與發票轉文字、PDF 解析 | 契紋師、照艙鏡師、掌燈書記 |
| semgrep、detect-secrets | 程式碼資安掃描、找外洩金鑰 | 驗木師、千渠閘印師、龍骨匠 |
| axe-core、lighthouse | 無障礙檢查（WCAG 2.2 AA）、網頁效能與 SEO 分數 | 試水匠、帆面匠、放燈人 |
| opencc（官方版） | 簡繁轉換、台灣用語（`s2twp`） | 吟籤人、驗木師 |

**2026-11-03 起用工具櫃執行**：`node tools/studio.mjs kit <工具> <目標>`，見 [TOOLKIT.md](TOOLKIT.md)。下面兩項的細節已包在工具櫃裡。

使用方式要注意的兩項：

- **axe-core 是函式庫、沒有指令**，用 `node tools/setup/a11y-check.mjs <網址或 html 檔>` 執行（借用環境內建的 Playwright＋Chromium）。`@axe-core/cli` 安裝時要下載 chromedriver，會被網路政策擋住，所以不用它。
- **lighthouse 要指定 Chrome 位置**：`CHROME_PATH=$(ls -d /opt/pw-browsers/chromium-*/chrome-linux64/chrome | head -1) lighthouse <網址> --chrome-flags="--headless=new --no-sandbox"`。只能測 http 網址，本機檔案先用 `python3 -m http.server` 開起來。
| promptfoo | 提示詞評測（改提示詞前後對比） | 點靈師 |

環境原本就有：ffmpeg、ImageMagick、pandoc、LibreOffice、Playwright＋Chromium、pandas、openpyxl、python-docx、python-pptx、pypdf、reportlab、Pillow、psql。

## 新增職位：潮音師（音樂創作師）

**結論：新增，放在設計內容部，向描舷師回報。** 理由：短影音、萬象股界、3D 辦公室都會用到配樂與音效，而免費工具就能做出完整音檔。實測流程：music21 寫譜 → MIDI → FluidSynth 用 GM 音色庫渲染成 WAV → ffmpeg 轉 MP3，22 秒的鋼琴曲從寫到出檔不到 10 秒。付費的 ElevenLabs Music 只在需要人聲演唱或發行級成曲時才用，目前暫不使用。

## 逐職位盤點

✅ 已實測（2026-11-02 在雲端容器實際跑過，有產出）　🟢 推定夠用（技能與工具都在，但還沒用真實任務驗證）　🟡 補齊上面的項目後才完整

### 老闆直屬

#### 城舵公（老闆）🟢 推定夠用

- **真實職能**：OKR／季度目標設定與追蹤；優先順序取捨（影響×成本×風險矩陣）；預算與人力配置決策；績效考核、獎懲、組織調整（依 workflows/hr-policy.md）；對 Quan 的季報與重大事件呈報
- **現在能用**：roadmap-update、stakeholder-update、brainstorm、metrics-review、studio kpi／weekly／escalate 指令
- **連接器**：Notion、monday.com、Google 雲端硬碟
- **缺口**：沒有。

#### 掌燈書記（秘書）🟢 推定夠用

- **真實職能**：行程與會議安排、衝突排解；會議紀錄與待辦追蹤（誰、做什麼、何時）；收件匣分類與回覆草稿；每日晨報與待決事項整理；文件歸檔與版本管理
- **現在能用**：morning、task-management、memory-management、pandoc（文件轉檔）、LibreOffice（Word／Excel 轉 PDF）、tesseract 繁中 OCR（掃描件轉文字）
- **連接器**：Gmail、Google 行事曆、Google 雲端硬碟、Notion
- **缺口【帳號＋網路】Zoom 帳號連接（選配）**：要自動抓 Zoom 會議逐字稿才需要；不用 Zoom 就不用給

#### 點靈師（工作室管理）🟢 推定夠用

- **真實職能**：提示詞工程與角色設計；評測集設計與回歸測試（改提示詞前後對比）；技能（skill）與外掛撰寫；依錯誤紀錄做培訓（PIP 第一階段）；新職位的能力盤點與工具選型
- **現在能用**：skill-creator、claude-api、plugin-authoring、promptfoo（提示詞評測，免費）、propose_skills（提議新技能卡）
- **缺口**：沒有。

### 專案部

#### 排舟令官（專案經理）🟢 推定夠用

- **真實職能**：工作分解（WBS）與關鍵路徑；時程、里程碑與緩衝估算；風險登記與每週追蹤；資源與同時開工數控管；站會、週報與狀態回報
- **現在能用**：sprint-planning、standup、roadmap-update、stakeholder-update、xlsx（甘特圖、進度表）
- **連接器**：monday.com、Notion、Google 行事曆
- **缺口**：沒有。

#### 問舟人（產品經理）🟢 推定夠用

- **真實職能**：需求訪談與問題定義；規格書（PRD）與驗收條件；使用者旅程與優先順序（RICE／MoSCoW）；競品功能比較；上線後指標追蹤與迭代
- **現在能用**：write-spec、synthesize-research、user-research、product-brainstorming、competitive-brief、metrics-review
- **連接器**：Notion、Figma
- **缺口**：沒有。

#### 迎港使（提案顧問）🟡 補齊後才完整

- **真實職能**：提案書與簡報撰寫；工時估算與報價（含稅、毛利、付款條件）；標案文件解讀與資格檢查；競爭對手比較與差異化；接案評估（該不該接）
- **現在能用**：pptx、docx、pdf、xlsx、competitive-brief、Noto CJK 字型（中文 PDF 不破字）
- **連接器**：Gmail（只寫草稿）、Google 雲端硬碟
- **缺口【雲端環境網路權限】政府電子採購網查標案**：要抓公開標案需要開放 web.pcc.gov.tw

#### 渡口守（客服）🟢 推定夠用

- **真實職能**：問題分級與回覆時效（SLA）；知識庫文章撰寫與維護；常見問題歸納並轉給產品；情緒安撫與升級處理；客服紀錄與滿意度追蹤
- **現在能用**：knowledge-base、ux-copy、pandoc
- **連接器**：Gmail
- **缺口【帳號＋金鑰】對外客服管道（選配）**：要真的接客人訊息時才需要：LINE 官方帳號 Messaging API 權杖，或客服信箱；目前沒有對外產品可先不給

### 研發部

#### 渠圖師（架構師）🟢 推定夠用

- **真實職能**：系統架構設計與取捨；架構決策紀錄（ADR）；容量、效能與成本估算；資安與資料流設計；技術債盤點與償還排程
- **現在能用**：architecture、system-design、tech-debt、artifact-diagramming（架構圖）、duckdb／sqlite3（資料模型試做）
- **連接器**：Figma（FigJam 圖）
- **缺口**：沒有。

#### 帆面匠（前端工程師）✅ 已實測

- **真實職能**：HTML／CSS／JavaScript、React、Three.js；響應式與跨瀏覽器；無障礙（WCAG 2.2 AA）；網頁效能（Core Web Vitals）；設計稿轉程式並自己截圖驗收
- **現在能用**：Figma 設計轉程式、artifact-design、run、Playwright＋Chromium（截圖、互動測試）、lighthouse（效能與 SEO 分數）、axe-core（無障礙檢查，a11y-check.mjs）；2026-11-02 實測：a11y-check 掃 dashboard 首頁 0 違規、lighthouse 跑出效能 0.6／SEO 0.9
- **連接器**：Figma
- **缺口**：沒有。

#### 龍骨匠（後端工程師）🟢 推定夠用

- **真實職能**：後端 API 與資料庫設計；CI／CD 與建置流程；監控、除錯與事故處理；資料管線（ETL）；備份與回滾計畫
- **現在能用**：debug、sql-queries、incident-response、deploy-checklist、psql、sqlite3、duckdb、semgrep、detect-secrets
- **連接器**：GitHub
- **缺口**：沒有。

### 品質部

#### 千渠閘印師（守門員）🟢 推定夠用

- **真實職能**：發佈前檢查清單；同意紀錄比對（approvals.md）；風險評估與放行／否決；事故後追溯（印痕）；資安基本檢查
- **現在能用**：deploy-checklist、security-review、verification-before-completion、semgrep、detect-secrets、studio gate 指令
- **連接器**：GitHub
- **缺口**：沒有。

#### 點艙師（盤點員）🟢 推定夠用

- **真實職能**：專案狀態盤點（完成／進行中／未完成）；每項附來源依據；分支與提交整理；IT 資產與文件清冊；技術債登記
- **現在能用**：Explore 搜尋、explore-data、tech-debt、ripgrep、jq、studio run inventory
- **連接器**：GitHub
- **缺口**：沒有。

#### 照艙鏡師（核驗員）🟡 補齊後才完整

- **真實職能**：文件與程式一致性核對；事實查核（數字、日期、引用來源）；資料驗證與對帳；內部稽核抽樣；找出互相矛盾的文件
- **現在能用**：verification-before-completion、validate-data、reconciliation、audit-support、pymupdf（PDF 比對）、tesseract 繁中 OCR
- **缺口【雲端環境網路權限】查證外部官方資料**：核對法規、證交所數字要能連到官方網站

#### 試水匠（測試員）✅ 已實測

- **真實職能**：測試策略與測試案例設計；自動化測試（單元、端到端）；跨瀏覽器與手機尺寸；無障礙與效能測試；缺陷回報（重現步驟、預期／實際）
- **現在能用**：testing-strategy、run、accessibility-review、Playwright＋Chromium、axe-core（a11y-check.mjs）、lighthouse；2026-11-02 兩支工具都實跑成功
- **缺口**：沒有。

#### 驗木師（審查員）🟢 推定夠用

- **真實職能**：程式碼審查（正確性、可讀性）；資安審查（OWASP Top 10（2025 版）、金鑰外洩）；設計審查；中文編輯校對（台灣用語、簡繁）；必改／建議分級
- **現在能用**：code-review、security-review、simplify、design-critique、semgrep、detect-secrets、opencc（簡繁與台灣用語）
- **連接器**：GitHub
- **缺口**：沒有。

#### 契紋師（合約與法遵）🟡 補齊後才完整

- **真實職能**：合約審閱（付款、著作權、保密、違約、管轄）；台灣個資法與勞基法法遵；智財與授權條款（開源授權相容性）；風險分級與修改建議；引用法條必附條號與查核日期
- **現在能用**：docx、pdf、audit-support、tesseract 繁中 OCR（掃描合約）、pymupdf
- **缺口【雲端環境網路權限】全國法規資料庫**：引用法條要核對最新條文（law.moj.gov.tw），目前被網路政策擋住，只能標「待核對」
- **缺口【真人】律師覆核（重大合約）**：AI 只做初審；金額大或有訴訟風險的合約要真人律師

### 設計內容部

#### 描舷師（體驗設計師）🟢 推定夠用

- **真實職能**：使用者研究與可用性測試；資訊架構與動線；線框稿、原型與設計系統；無障礙設計；設計交付規格
- **現在能用**：Figma 全系列、design-system、ux-copy、accessibility-review、design-handoff、user-research、inkscape（向量稿）
- **連接器**：Figma
- **缺口**：沒有。

#### 紙紋師（視覺設計師）🟢 推定夠用

- **真實職能**：品牌識別（色彩、字型、紋樣）；插畫、海報、社群圖；簡報與印刷品排版；影片剪輯與動態圖；素材授權紀錄
- **現在能用**：Codex 出圖（在 Quan 電腦上，用他的 ChatGPT Plus）、Figma 生圖與動態、short-video-hyperframes、pptx、ImageMagick、inkscape、potrace（點陣轉向量）、ffmpeg（影片）、Noto CJK 字型
- **連接器**：Figma
- **執行方式**：由 Claude 主持；正式圖優先寫成工單交給 Quan 電腦上的 Codex（ChatGPT Plus 已含，不另外付費），Codex 不在線時用 Figma 生圖，向量用 Inkscape
- **缺口【帳號（已有 Plus）】在 Quan 電腦上裝好 Codex 並用 ChatGPT Plus 登入**：雲端環境不能登入他的 ChatGPT，步驟見第一節
- **缺口【帳號（免費）】Canva 重新登入（只有要用 Canva 範本時才需要）**：Canva 連接器登入過期，要在 claude.ai 的連接器設定按重新連接

#### 吟籤人（文案）🟢 推定夠用

- **真實職能**：品牌語氣與文案；長文、技術文件與說明書；中英翻譯與在地化（台灣用語）；SEO 文章結構；電子報與信件序列
- **現在能用**：content-creation、draft-content、email-sequence、translate-content、documentation、brand-review、opencc（簡繁與台灣用語）、pandoc
- **連接器**：Google 雲端硬碟、Notion
- **缺口**：沒有。

#### 潮音師（音樂創作師）✅ 已實測

- **真實職能**：樂理、和聲與配器；作曲與編曲（MIDI）；依情境配樂（廣告、影片、遊戲、辦公室環境音）；樂譜排版；混音與音檔輸出（WAV／MP3）；音樂授權紀錄
- **現在能用**：music21＋mido（作曲、樂理、MIDI）、FluidSynth＋GM 音色庫（真實樂器音色）、lilypond（正式樂譜）、ffmpeg、sox（剪輯、轉檔、音量）、short-video-hyperframes（配進影片）
- **缺口【付費（暫不使用）】ElevenLabs Music API 金鑰（選配，付費）**：要有人聲演唱或接近商業發行品質的成曲才需要（Suno 沒有官方公開 API，不列）；器樂配樂用免費工具已能做出完整音檔

#### 放燈人（成長行銷）🟡 補齊後才完整

- **真實職能**：SEO（技術、內容、關鍵字）；社群經營與排程；廣告投放規劃與預算控管；成效追蹤（GA4、轉換率）；A/B 測試
- **現在能用**：searchfit-seo 全系列、seo-audit、campaign-plan、performance-report、lighthouse（SEO 分數）
- **缺口【帳號（免費）】Google Search Console＋GA4 檢視權限**：沒有真實流量資料，SEO 和成效報告只能用推估；把萬象股界網站的檢視權限加給工作室使用的 Google 帳號即可（免費）
- **缺口【付費（暫不使用）】Postiz 社群排程（付費，暫不使用）**：先只寫貼文草稿與排程表，由 Quan 手動發；發文屬對外動作，每次都要 Quan 同意
- **缺口【付費（暫不使用）】Ahrefs／Similarweb（選配，付費）**：要看競爭對手的外部流量與反向連結才需要，免費工具能做站內 SEO、Lighthouse 評分和自家 Search Console 資料，做不到對手流量與反向連結

### 帳與情報部

#### 數浪人（資料分析師）🟢 推定夠用

- **真實職能**：描述統計與假設檢定；迴歸與時間序列；儀表板與資料視覺化；KPI 定義與指標樹；每個結論附信心程度
- **現在能用**：analyze、build-dashboard、statistical-analysis、create-viz、dataviz、xlsx、pandas、scipy、statsmodels、matplotlib、plotly、duckdb
- **連接器**：Google 雲端硬碟
- **缺口**：沒有。

#### 遠望塔哨（研究員）🟡 補齊後才完整

- **真實職能**：市場規模與產業鏈分析；競品研究；台股與產業資料蒐集；情報監測（新聞、公告）；每個結論附來源與日期
- **現在能用**：deep-research、tw-stock-research、wanxiang-industry-data、competitive-brief、WebSearch／WebFetch
- **缺口【雲端環境網路權限】證交所、櫃買、公開資訊觀測站、政府開放資料**：台股與產業的一手資料來源目前被網路政策擋住（openapi.twse.com.tw 等），只能靠網頁搜尋轉述
- **缺口【付費（暫不使用）】Bright Data API 金鑰（選配，付費）**：大量爬取網站才需要；一般研究用 WebSearch 就夠

#### 秤銀師（財務分析師）🟢 推定夠用

- **真實職能**：報價與成本試算（含 5% 營業稅）；預算與實際差異分析；損益表、資產負債表、現金流量表；現金流預估與示警；採購比價
- **現在能用**：variance-analysis、financial-statements、journal-entry、reconciliation、xlsx、pandas
- **連接器**：Google 雲端硬碟
- **缺口【資料】帳務來源（選配）**：要做真實帳務需要你的帳本或發票匯出檔；報稅、轉帳仍由你或真人會計做
