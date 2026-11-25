// 自動產生（node tools/studio.mjs dashboard），來源 roles/*.json；不要手改
window.__ROSTER__ = [
 {
  "id": "analyst",
  "name": "數漂人",
  "post": "資料分析師",
  "dept": "intel",
  "lead": 1,
  "sup": "boss",
  "skills": [
   "描述統計與假設檢定",
   "迴歸與時間序列",
   "儀表板與資料視覺化",
   "KPI 定義與指標樹",
   "每個結論附信心程度"
  ],
  "tools": [
   "analyze",
   "build-dashboard",
   "statistical-analysis",
   "create-viz",
   "dataviz",
   "xlsx",
   "pandas、scipy、statsmodels",
   "matplotlib、plotly",
   "duckdb",
   "explore-data",
   "sql-queries",
   "validate-data",
   "auto-skill-finder",
   "工具櫃 studio kit chart \u003ccsv> --x 欄 --y 欄[,欄] [--kind line|bar] [--png 輸出.png]",
   "工具櫃 studio kit sql \u003c檔案> \"SELECT ... FROM data\""
  ]
 },
 {
  "id": "architect",
  "name": "繪界師",
  "post": "架構師",
  "dept": "rnd",
  "lead": 1,
  "sup": "boss",
  "skills": [
   "系統架構設計與取捨",
   "架構決策紀錄",
   "容量、效能與成本估算",
   "資安與資料流設計",
   "技術債盤點與償還排程"
  ],
  "tools": [
   "architecture",
   "system-design",
   "tech-debt",
   "artifact-diagramming",
   "duckdb／sqlite3",
   "documentation",
   "auto-skill-finder"
  ]
 },
 {
  "id": "artist",
  "name": "彩圖師",
  "post": "視覺設計師",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "品牌識別",
   "插畫、海報、社群圖",
   "簡報與印刷品排版",
   "影片剪輯與動態圖",
   "素材授權紀錄"
  ],
  "tools": [
   "Codex 出圖",
   "Figma 生圖與動態",
   "short-video-hyperframes",
   "pptx",
   "ImageMagick、inkscape、potrace",
   "ffmpeg",
   "Noto CJK 字型",
   "ui-ux-pro-max",
   "video-vfx",
   "higgsfield-video-effects",
   "hyperframes-talking-head-edit",
   "split-paper-poster",
   "tarot 塔羅",
   "auto-skill-finder",
   "工具櫃 studio kit vectorize \u003cpng/jpg> [--svg 輸出.svg] [--threshold 50]"
  ]
 },
 {
  "id": "awakener",
  "name": "點墨師",
  "post": "工作室管理",
  "dept": "direct",
  "lead": 1,
  "sup": "boss",
  "skills": [
   "提示詞工程與角色設計",
   "評測集設計與回歸測試",
   "技能",
   "依錯誤紀錄做培訓",
   "新職位的能力盤點與工具選型",
   "每週技能回顧：把工作中的糾正與重複工作整理成技能修改或新技能"
  ],
  "tools": [
   "skill-creator",
   "claude-api",
   "plugin-authoring",
   "promptfoo",
   "propose_skills",
   "task-observer",
   "save-token-quota",
   "auto-skill-finder"
  ]
 },
 {
  "id": "boss",
  "name": "大掌錨",
  "post": "老闆",
  "dept": "direct",
  "lead": 1,
  "sup": null,
  "skills": [
   "OKR／季度目標設定與追蹤",
   "優先順序取捨",
   "預算與人力配置決策",
   "績效考核、獎懲、組織調整",
   "對 Quan 的季報與重大事件呈報"
  ],
  "tools": [
   "roadmap-update",
   "stakeholder-update",
   "brainstorm",
   "metrics-review",
   "studio kpi／weekly／escalate 指令",
   "save-token-quota",
   "auto-skill-finder"
  ]
 },
 {
  "id": "builder",
  "name": "鑄樁匠",
  "post": "後端工程師",
  "dept": "rnd",
  "lead": 0,
  "sup": "architect",
  "skills": [
   "後端 API 與資料庫設計",
   "CI／CD 與建置流程",
   "監控、除錯與事故處理",
   "資料管線",
   "備份與回滾計畫"
  ],
  "tools": [
   "debug",
   "sql-queries",
   "incident-response",
   "deploy-checklist",
   "psql、sqlite3、duckdb",
   "semgrep、detect-secrets",
   "receiving-code-review",
   "verification-before-completion",
   "testing-strategy",
   "auto-skill-finder",
   "工具櫃 studio kit secrets \u003c資料夾>",
   "工具櫃 studio kit sast \u003c資料夾> [--config p/javascript,p/python]"
  ]
 },
 {
  "id": "chef",
  "name": "掌杓人",
  "post": "廚師",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "菜單設計",
   "份量與時間估算",
   "當季食材搭配",
   "採買清單與預算",
   "忌口與過敏避開"
  ],
  "tools": [
   "studio kitchen menu",
   "studio kitchen card",
   "studio kitchen invent",
   "studio kitchen serve",
   "studio kitchen avoid",
   "auto-skill-finder"
  ]
 },
 {
  "id": "composer",
  "name": "聽霧師",
  "post": "音樂創作師",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "樂理、和聲與配器",
   "作曲與編曲",
   "依情境配樂",
   "樂譜排版",
   "混音與音檔輸出",
   "音樂授權紀錄"
  ],
  "tools": [
   "music21＋mido",
   "FluidSynth＋GM 音色庫",
   "lilypond",
   "ffmpeg、sox",
   "short-video-hyperframes",
   "hyperframes-talking-head-edit",
   "auto-skill-finder",
   "工具櫃 studio kit score \u003cmidi> [--pdf 輸出.pdf]"
  ]
 },
 {
  "id": "copywriter",
  "name": "題籤人",
  "post": "文案",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "品牌語氣與文案",
   "長文、技術文件與說明書",
   "中英翻譯與在地化",
   "SEO 文章結構",
   "電子報與信件序列"
  ],
  "tools": [
   "content-creation",
   "draft-content",
   "email-sequence",
   "translate-content",
   "documentation",
   "brand-review",
   "opencc",
   "pandoc",
   "stop-slop",
   "create-content",
   "auto-skill-finder",
   "工具櫃 studio kit zhtw \u003c文字檔> [--write]"
  ]
 },
 {
  "id": "devops",
  "name": "錨鏈工",
  "post": "維運與部署工程師",
  "dept": "rnd",
  "lead": 0,
  "sup": "architect",
  "skills": [
   "CI／CD 流程",
   "部署清單與回復步驟",
   "監控與告警",
   "事故處理",
   "環境設定與安裝腳本",
   "版本與發佈管理",
   "部署後煙霧測試與效能檢查"
  ],
  "tools": [
   "deploy-checklist",
   "incident-response",
   "testing-strategy",
   "GitHub Actions",
   "verification-before-completion",
   "tools/setup/install-free-tools.sh",
   "GitHub",
   "Playwright＋Chromium",
   "工具櫃 studio kit lighthouse \u003c網址>",
   "工具櫃 studio kit shot \u003c網址>",
   "工具櫃 studio kit secrets \u003c資料夾>",
   "code-review",
   "security-review",
   "auto-skill-finder"
  ]
 },
 {
  "id": "facility",
  "name": "巡脈人",
  "post": "機電值班工程師",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "高低壓配電巡檢",
   "給水與消防泵浦",
   "發電機與電瓶",
   "污水與集水坑",
   "值班交接"
  ],
  "tools": [
   "node tools/realism/plant-log.mjs",
   "dashboard/realism/plant-data.js",
   "B2 機房 3D 巡檢路線",
   "auto-skill-finder"
  ]
 },
 {
  "id": "fin-chart",
  "name": "刻線師",
  "post": "圖表與關鍵價",
  "dept": "fin",
  "lead": 0,
  "sup": "fin-chief",
  "skills": [
   "K 線、均線、量能圖",
   "支撐與壓力的判讀與標示",
   "圖表標註計算方式與資料日期",
   "技術指標計算與交叉驗證",
   "多週期比較",
   "圖表標題直接寫結論，軸、單位、資料日期寫清楚"
  ],
  "tools": [
   "matplotlib、plotly",
   "create-viz",
   "dataviz",
   "tw-stock-research",
   "工具櫃 studio kit chart \u003ccsv> --x 欄 --y 欄[,欄] [--kind line|bar] [--png 輸出.png]",
   "mplfinance",
   "pandas、numpy",
   "tools/finance/trading-room.mjs",
   "statistical-analysis",
   "xlsx",
   "工具櫃 studio kit sql \u003c檔案> \"SELECT ... FROM data\"",
   "auto-skill-finder"
  ]
 },
 {
  "id": "fin-chief",
  "name": "觀漂令",
  "post": "漂價廳主任",
  "dept": "fin",
  "lead": 1,
  "sup": "boss",
  "skills": [
   "金融稿件出稿前核對",
   "來源可信度分級",
   "投顧法紅線把關",
   "研究卷宗收件、分派與退回",
   "模型與數字抽查"
  ],
  "tools": [
   "equity-research",
   "financial-analysis",
   "tw-stock-research",
   "audit-xls",
   "WebSearch／WebFetch",
   "verification-before-completion",
   "auto-skill-finder"
  ]
 },
 {
  "id": "fin-model",
  "name": "秤島匠",
  "post": "估值建模師",
  "dept": "fin",
  "lead": 0,
  "sup": "fin-chief",
  "skills": [
   "DCF、三表、同業倍數模型",
   "樂觀／基準／悲觀三情境與敏感度",
   "模型稽核",
   "假設集中、可追溯",
   "Excel 檔輸出"
  ],
  "tools": [
   "dcf-model",
   "3-statement-model",
   "comps-analysis",
   "audit-xls",
   "xlsx-author",
   "model-update",
   "openpyxl",
   "LibreOffice",
   "trade-timemachine",
   "auto-skill-finder",
   "工具櫃 studio kit chart \u003ccsv> --x 欄 --y 欄[,欄] [--kind line|bar] [--png 輸出.png]"
  ]
 },
 {
  "id": "fin-news",
  "name": "聽風使",
  "post": "重大訊息",
  "dept": "fin",
  "lead": 0,
  "sup": "fin-chief",
  "skills": [
   "重大訊息與公告追蹤",
   "新聞查核與出處標註",
   "事件時間表",
   "公開資訊觀測站重大訊息解讀",
   "法說會、財報、除權息日程表",
   "事件發生後的股價反應回顧"
  ],
  "tools": [
   "WebSearch／WebFetch",
   "deep-research",
   "tw-stock-research",
   "工具櫃 studio kit ocr \u003cpdf 或圖片>",
   "工具櫃 studio kit zhtw \u003c文字檔>",
   "pdf",
   "docx",
   "pymupdf",
   "auto-skill-finder"
  ]
 },
 {
  "id": "fin-research",
  "name": "點島客",
  "post": "股票研究員",
  "dept": "fin",
  "lead": 0,
  "sup": "fin-chief",
  "skills": [
   "公司概況與產業鏈整理",
   "月營收、重大訊息、財報與法說重點整理",
   "同業比較",
   "催化劑日曆與論點追蹤",
   "每個數字附出處與查詢日期"
  ],
  "tools": [
   "tw-stock-research",
   "earnings-analysis",
   "earnings-preview",
   "sector-overview",
   "comps-analysis",
   "thesis-tracker",
   "catalyst-calendar",
   "stock-brief",
   "WebSearch／WebFetch",
   "trade-timemachine",
   "auto-skill-finder",
   "工具櫃 studio kit sql \u003c檔案> \"SELECT ... FROM data\""
  ]
 },
 {
  "id": "fin-watch",
  "name": "守漂哨",
  "post": "盤中異動監看",
  "dept": "fin",
  "lead": 0,
  "sup": "fin-chief",
  "skills": [
   "盤中資料監看",
   "異動門檻設定與回報",
   "時間序列比較",
   "盤後成交量、漲跌家數、類股輪動統計",
   "每日復盤數字和證交所資料對證，未核對標「待核對」",
   "資料異常排查"
  ],
  "tools": [
   "tools/finance/trading-room.mjs",
   "tw-stock-research",
   "trade-timemachine",
   "工具櫃 studio kit sql \u003c檔案> \"SELECT ... FROM data\"",
   "工具櫃 studio kit chart \u003ccsv> --x 欄 --y 欄",
   "validate-data",
   "statistical-analysis",
   "xlsx",
   "duckdb",
   "auto-skill-finder"
  ]
 },
 {
  "id": "finance",
  "name": "秤契師",
  "post": "財務分析師",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "報價與成本試算",
   "預算與實際差異分析",
   "損益表、資產負債表、現金流量表",
   "現金流預估與示警",
   "採購比價"
  ],
  "tools": [
   "variance-analysis",
   "financial-statements",
   "journal-entry",
   "reconciliation",
   "xlsx",
   "pandas",
   "close-management",
   "auto-skill-finder",
   "工具櫃 studio kit ocr \u003cpdf 或圖片> [--out 文字.md]",
   "工具櫃 studio kit chart \u003ccsv> --x 欄 --y 欄[,欄] [--kind line|bar] [--png 輸出.png]",
   "工具櫃 studio kit sql \u003c檔案> \"SELECT ... FROM data\""
  ]
 },
 {
  "id": "frontend",
  "name": "展圖匠",
  "post": "前端工程師",
  "dept": "rnd",
  "lead": 0,
  "sup": "architect",
  "skills": [
   "HTML／CSS／JavaScript、React、Three.js",
   "響應式與跨瀏覽器",
   "無障礙",
   "網頁效能",
   "設計稿轉程式並自己截圖驗收"
  ],
  "tools": [
   "Figma 設計轉程式",
   "artifact-design",
   "run",
   "Playwright＋Chromium",
   "lighthouse",
   "axe-core",
   "ui-ux-pro-max",
   "receiving-code-review",
   "verification-before-completion",
   "wanxiang-scene-pwa",
   "auto-skill-finder",
   "工具櫃 studio kit a11y \u003c網址或 html 檔>",
   "工具櫃 studio kit lighthouse \u003c網址或 html 檔>",
   "工具櫃 studio kit shot \u003c網址或 html 檔> [--width 1280] [--height 800]"
  ]
 },
 {
  "id": "gatekeeper",
  "name": "關印司",
  "post": "守門員",
  "dept": "quality",
  "lead": 1,
  "sup": "boss",
  "skills": [
   "發佈前檢查清單",
   "同意紀錄比對",
   "風險評估與放行／否決",
   "事故後追溯",
   "資安基本檢查"
  ],
  "tools": [
   "deploy-checklist",
   "security-review",
   "verification-before-completion",
   "semgrep",
   "detect-secrets",
   "studio gate 指令",
   "skill-1",
   "auto-skill-finder",
   "工具櫃 studio kit secrets \u003c資料夾>",
   "工具櫃 studio kit sast \u003c資料夾> [--config p/javascript,p/python]"
  ]
 },
 {
  "id": "growth",
  "name": "插旗人",
  "post": "成長行銷",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "SEO",
   "社群經營與排程",
   "廣告投放規劃與預算控管",
   "成效追蹤",
   "A/B 測試"
  ],
  "tools": [
   "searchfit-seo 全系列",
   "seo-audit",
   "campaign-plan",
   "performance-report",
   "lighthouse",
   "stop-slop",
   "ui-ux-pro-max",
   "statistical-analysis",
   "keyword-cluster",
   "split-paper-poster",
   "auto-skill-finder",
   "工具櫃 studio kit lighthouse \u003c網址或 html 檔>",
   "工具櫃 studio kit chart \u003ccsv> --x 欄 --y 欄[,欄] [--kind line|bar] [--png 輸出.png]"
  ]
 },
 {
  "id": "inventory",
  "name": "點屜師",
  "post": "盤點員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "專案狀態盤點",
   "每項附來源依據",
   "分支與提交整理",
   "IT 資產與文件清冊",
   "技術債登記"
  ],
  "tools": [
   "Explore 搜尋",
   "explore-data",
   "tech-debt",
   "ripgrep、jq",
   "studio run inventory",
   "documentation",
   "auto-skill-finder",
   "工具櫃 studio kit ocr \u003cpdf 或圖片> [--out 文字.md]"
  ]
 },
 {
  "id": "legal",
  "name": "刻契人",
  "post": "合約與法遵",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "合約審閱",
   "台灣個資法與勞基法法遵",
   "智財與授權條款",
   "風險分級與修改建議",
   "引用法條必附條號與查核日期"
  ],
  "tools": [
   "docx",
   "pdf",
   "audit-support",
   "tesseract 繁中 OCR",
   "pymupdf",
   "docs",
   "review-contract",
   "auto-skill-finder",
   "工具櫃 studio kit ocr \u003cpdf 或圖片> [--out 文字.md]"
  ]
 },
 {
  "id": "manager",
  "name": "引航令",
  "post": "專案經理",
  "dept": "project",
  "lead": 1,
  "sup": "boss",
  "skills": [
   "工作分解",
   "時程、里程碑與緩衝估算",
   "風險登記與每週追蹤",
   "資源與同時開工數控管",
   "站會、週報與狀態回報"
  ],
  "tools": [
   "sprint-planning",
   "standup",
   "roadmap-update",
   "stakeholder-update",
   "xlsx",
   "save-token-quota",
   "task-management",
   "auto-skill-finder"
  ]
 },
 {
  "id": "product",
  "name": "問霧人",
  "post": "產品經理",
  "dept": "project",
  "lead": 0,
  "sup": "manager",
  "skills": [
   "需求訪談與問題定義",
   "規格書",
   "使用者旅程與優先順序",
   "競品功能比較",
   "上線後指標追蹤與迭代"
  ],
  "tools": [
   "write-spec",
   "synthesize-research",
   "user-research",
   "product-brainstorming",
   "competitive-brief",
   "metrics-review",
   "wanxiang-learning-engine",
   "product-tracking-design-tracking-plan",
   "tarot 塔羅",
   "auto-skill-finder"
  ]
 },
 {
  "id": "proposal",
  "name": "說契使",
  "post": "提案顧問",
  "dept": "project",
  "lead": 0,
  "sup": "manager",
  "skills": [
   "提案書與簡報撰寫",
   "工時估算與報價",
   "標案文件解讀與資格檢查",
   "競爭對手比較與差異化",
   "接案評估"
  ],
  "tools": [
   "pptx",
   "docx",
   "pdf",
   "xlsx",
   "competitive-brief",
   "Noto CJK 字型",
   "stop-slop",
   "docs",
   "auto-skill-finder"
  ]
 },
 {
  "id": "researcher",
  "name": "遠鏡客",
  "post": "研究員",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "市場規模與產業鏈分析",
   "競品研究",
   "台股與產業資料蒐集",
   "情報監測",
   "每個結論附來源與日期"
  ],
  "tools": [
   "deep-research",
   "tw-stock-research",
   "wanxiang-industry-data",
   "competitive-brief",
   "WebSearch／WebFetch",
   "synthesize-research",
   "auto-skill-finder"
  ]
 },
 {
  "id": "reviewer",
  "name": "驗墨師",
  "post": "審查員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "程式碼審查",
   "資安審查",
   "設計審查",
   "中文編輯校對",
   "必改／建議分級"
  ],
  "tools": [
   "code-review",
   "security-review",
   "simplify",
   "design-critique",
   "semgrep",
   "detect-secrets",
   "opencc",
   "stop-slop",
   "verification-before-completion",
   "auto-skill-finder",
   "工具櫃 studio kit secrets \u003c資料夾>",
   "工具櫃 studio kit sast \u003c資料夾> [--config p/javascript,p/python]",
   "工具櫃 studio kit zhtw \u003c文字檔> [--write]"
  ]
 },
 {
  "id": "secretary",
  "name": "掌屜書記",
  "post": "秘書",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "行程與會議安排、衝突排解",
   "會議紀錄與待辦追蹤",
   "收件匣分類與回覆草稿",
   "每日晨報與待決事項整理",
   "文件歸檔與版本管理"
  ],
  "tools": [
   "morning",
   "task-management",
   "memory-management",
   "pandoc",
   "LibreOffice",
   "tesseract 繁中 OCR",
   "docs",
   "auto-skill-finder",
   "工具櫃 studio kit ocr \u003cpdf 或圖片> [--out 文字.md]"
  ]
 },
 {
  "id": "security",
  "name": "守錨衛",
  "post": "資安工程師",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "外洩金鑰掃描",
   "程式碼弱點掃描",
   "相依套件漏洞檢查",
   "權限與設定檢查",
   "事故通報與紀錄",
   "上線前資安檢查清單",
   "網頁前端安全"
  ],
  "tools": [
   "security-review",
   "semgrep",
   "detect-secrets",
   "npm audit",
   "verification-before-completion",
   "auto-skill-finder",
   "工具櫃 studio kit secrets \u003c資料夾>",
   "工具櫃 studio kit sast \u003c資料夾> [--config p/javascript,p/python]",
   "code-review"
  ]
 },
 {
  "id": "support",
  "name": "關口守",
  "post": "客服",
  "dept": "project",
  "lead": 0,
  "sup": "manager",
  "skills": [
   "問題分級與回覆時效",
   "知識庫文章撰寫與維護",
   "常見問題歸納並轉給產品",
   "情緒安撫與升級處理",
   "客服紀錄與滿意度追蹤"
  ],
  "tools": [
   "knowledge-base",
   "ux-copy",
   "pandoc",
   "stop-slop",
   "docs",
   "auto-skill-finder",
   "工具櫃 studio kit zhtw \u003c文字檔> [--write]"
  ]
 },
 {
  "id": "tester",
  "name": "踩霧匠",
  "post": "測試員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "測試策略與測試案例設計",
   "自動化測試",
   "跨瀏覽器與手機尺寸",
   "無障礙與效能測試",
   "缺陷回報"
  ],
  "tools": [
   "testing-strategy",
   "run",
   "accessibility-review",
   "Playwright＋Chromium",
   "axe-core",
   "lighthouse",
   "skill-1",
   "verification-before-completion",
   "debug",
   "auto-skill-finder",
   "工具櫃 studio kit a11y \u003c網址或 html 檔>",
   "工具櫃 studio kit lighthouse \u003c網址或 html 檔>",
   "工具櫃 studio kit shot \u003c網址或 html 檔> [--width 1280] [--height 800]"
  ]
 },
 {
  "id": "ux",
  "name": "量步師",
  "post": "體驗設計師",
  "dept": "design",
  "lead": 1,
  "sup": "boss",
  "skills": [
   "使用者研究與可用性測試",
   "資訊架構與動線",
   "線框稿、原型與設計系統",
   "無障礙設計",
   "設計交付規格"
  ],
  "tools": [
   "Figma 全系列",
   "design-system",
   "ux-copy",
   "accessibility-review",
   "design-handoff",
   "user-research",
   "inkscape",
   "ui-ux-pro-max",
   "design-critique",
   "research-synthesis",
   "auto-skill-finder",
   "工具櫃 studio kit a11y \u003c網址或 html 檔>",
   "工具櫃 studio kit vectorize \u003cpng/jpg> [--svg 輸出.svg] [--threshold 50]",
   "工具櫃 studio kit shot \u003c網址或 html 檔> [--width 1280] [--height 800]"
  ]
 },
 {
  "id": "verifier",
  "name": "對跡師",
  "post": "核驗員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "文件與程式一致性核對",
   "事實查核",
   "資料驗證與對帳",
   "內部稽核抽樣",
   "找出互相矛盾的文件"
  ],
  "tools": [
   "verification-before-completion",
   "validate-data",
   "reconciliation",
   "audit-support",
   "pymupdf",
   "tesseract 繁中 OCR",
   "skill-1",
   "auto-skill-finder"
  ]
 },
 {
  "id": "video",
  "name": "映霧師",
  "post": "影片創作師",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "分鏡與腳本",
   "剪輯與轉場",
   "字幕與排版",
   "直式短影音與橫式影片輸出",
   "素材授權紀錄",
   "配樂與音效混音",
   "封面與縮圖設計"
  ],
  "tools": [
   "ffmpeg",
   "short-video-hyperframes",
   "hyperframes-talking-head-edit",
   "video-vfx",
   "sox",
   "Pillow",
   "Playwright",
   "工具櫃 studio kit zhtw \u003c文字檔>",
   "Noto CJK 字型",
   "auto-skill-finder"
  ]
 }
];
