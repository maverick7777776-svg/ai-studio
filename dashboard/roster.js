// 自動產生（node tools/studio.mjs dashboard），來源 roles/*.json；不要手改
window.__ROSTER__ = [
 {
  "id": "acceptance-clerk",
  "name": "驗收員",
  "post": "交付驗收員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "交付驗收員專業",
   "證據紀錄",
   "交接驗收",
   "開放世界崗位運作"
  ],
  "tools": [
   "8F 技能演練場・驗收台崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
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
   "工具櫃 studio kit sql \u003c檔案> \"SELECT ... FROM data\"",
   "量序作業台 tools/finance/qd-role.mjs"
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
  "id": "arena-master",
  "name": "演練場主",
  "post": "技能演練場主",
  "dept": "rnd",
  "lead": 0,
  "sup": "architect",
  "skills": [
   "技能演練場主專業",
   "證據紀錄",
   "交接驗收",
   "開放世界崗位運作"
  ],
  "tools": [
   "8F 技能演練場崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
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
   "工具櫃 studio kit vectorize \u003cpng/jpg> [--svg 輸出.svg] [--threshold 50]",
   "hallmark",
   "img2threejs 第 1 階段細節清單"
  ]
 },
 {
  "id": "audio",
  "name": "磨音匠",
  "post": "錄音與混音工程師",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "響度量測與標準化",
   "EQ 與動態處理",
   "檔案格式與交付規格",
   "多喇叭試聽",
   "音效庫整理"
  ],
  "tools": [
   "響度量測：crew loudness",
   "音檔規格單與響度紀錄",
   "參考試聽曲與交付規格表",
   "auto-skill-finder",
   "faster-whisper"
  ]
 },
 {
  "id": "audit-clerk",
  "name": "核帳書記",
  "post": "稽核紀錄員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "稽核紀錄員專業",
   "技能稽核表維護",
   "證據鏈紀錄",
   "開放世界崗位運作"
  ],
  "tools": [
   "8F 技能演練場・稽核桌崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "avtech",
  "name": "連幕師",
  "post": "會議室視聽技術員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "投影與音響設定",
   "視訊會議連線",
   "簡報規格檢查",
   "會議錄影歸檔",
   "備援準備"
  ],
  "tools": [
   "會議室設備檢查表",
   "簡報與影片播放規格表",
   "auto-skill-finder",
   "faster-whisper"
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
   "auto-skill-finder",
   "gamedev-skills ai-behavior-trees-utility-ai"
  ]
 },
 {
  "id": "barista",
  "name": "萃杯人",
  "post": "咖啡師",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "手沖與義式萃取",
   "磨豆刻度校正",
   "奶泡與拉花",
   "咖啡因估算",
   "器具清潔保養"
  ],
  "tools": [
   "沖煮配方：crew brew",
   "飲品配方簿",
   "咖啡因攝取提醒表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "bodycomp-tech",
  "name": "量衡客",
  "post": "虛擬體組成測量員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "虛擬體組成測量員專業",
   "虛擬 InBody 量測流程",
   "數據缺口標示",
   "開放世界崗位運作"
  ],
  "tools": [
   "7F 健身專屬樓層・體組成站崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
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
  "id": "cardio-coach",
  "name": "逐風客",
  "post": "有氧教練",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "有氧教練專業",
   "有氧配速與心率區間",
   "WorkAdventure 走近互動",
   "開放世界崗位運作"
  ],
  "tools": [
   "7F 健身專屬樓層・有氧區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "chart-hall-keeper",
  "name": "驗圖守",
  "post": "驗圖檯館守",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "驗圖檯館守專業",
   "平面變3D plan.json 方法",
   "小地圖座標核驗",
   "開放世界崗位運作"
  ],
  "tools": [
   "驗圖檯崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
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
  "id": "cleaner",
  "name": "拂塵人",
  "post": "清潔員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "分區清潔排程",
   "色碼抹布管理",
   "清潔劑稀釋與 SDS",
   "垃圾分類回收",
   "設施異常回報"
  ],
  "tools": [
   "分區清潔排程表",
   "四色抹布分區規則與清潔劑稀釋表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "coach",
  "name": "領浪師",
  "post": "健身教練",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "運動訓練原理",
   "動作分析與矯正",
   "運動傷害預防",
   "心肺與肌力課表設計",
   "急救與 AED 操作"
  ],
  "tools": [
   "當日課表與器材巡檢表",
   "auto-skill-finder",
   "虛擬健身房十區與里程面板"
  ]
 },
 {
  "id": "collision-checker",
  "name": "碰壁人",
  "post": "碰撞與動線檢查員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "碰撞與動線檢查員專業",
   "開放世界碰撞檢查",
   "plan.json 動線對照",
   "開放世界崗位運作"
  ],
  "tools": [
   "8F 技能演練場・動線區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "colorist",
  "name": "染幀師",
  "post": "剪輯調色師",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "剪輯節奏與剪輯點",
   "一級與二級調色",
   "示波器判讀",
   "字幕安全框",
   "交付規格"
  ],
  "tools": [
   "剪輯與調色規格單",
   "工作室主色調 LUT 清單",
   "auto-skill-finder"
  ]
 },
 {
  "id": "community",
  "name": "理座人",
  "post": "共享空間經理",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "座位與空間規劃",
   "到職導覽",
   "使用率統計",
   "意見收集",
   "社群活動"
  ],
  "tools": [
   "座位圖與空間使用紀錄",
   "新人到職導覽清單",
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
  "id": "crane-keeper",
  "name": "鶴守人",
  "post": "白鶴與花園生態員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "白鶴與花園生態員專業",
   "仙俠影片浮島白鶴方法",
   "花園生態維護",
   "開放世界崗位運作"
  ],
  "tools": [
   "RF 休息花園・鶴池崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "curator",
  "name": "懸卷師",
  "post": "策展人",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "選件與主題策劃",
   "展籤撰寫",
   "牆面配置與動線",
   "檔期管理",
   "作品紀錄"
  ],
  "tools": [
   "作品展選件：crew exhibit",
   "展籤格式與檔期表",
   "1F 作品展示牆配置圖",
   "auto-skill-finder"
  ]
 },
 {
  "id": "dawn-opener",
  "name": "開晨人",
  "post": "清晨開館員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "清晨開館員專業",
   "台灣時間天色季節",
   "晨間開館流程",
   "開放世界崗位運作"
  ],
  "tools": [
   "中央主館・晨光門崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "devicelab",
  "name": "試機匠",
  "post": "裝置相容性測試工程師",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "裝置矩陣規劃",
   "Playwright 多尺寸截圖",
   "觸控目標與可讀性",
   "效能相對比較",
   "相容性報告"
  ],
  "tools": [
   "裝置相容性測試：crew devices",
   "裝置矩陣與截圖比對紀錄",
   "觸控與可讀性檢查規則",
   "auto-skill-finder",
   "gamedev-skills performance-optimization"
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
  "id": "dietitian",
  "name": "衡食師",
  "post": "營養師",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "菜單營養計算",
   "每日飲食指南六大類",
   "國人膳食營養素參考攝取量",
   "份量標示",
   "飲食衛教"
  ],
  "tools": [
   "營養標示：crew nutrition",
   "菜譜營養標示表",
   "一週菜單六大類平衡表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "eventplanner",
  "name": "張燈客",
  "post": "活動企劃",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "活動企劃書",
   "流程表 run-of-show",
   "器材與人力規劃",
   "風險與雨備預案",
   "活動檢討"
  ],
  "tools": [
   "活動企劃書與流程表",
   "活動器材清單與雨備預案範本",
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
   "auto-skill-finder",
   "量序作業台 tools/finance/qd-role.mjs"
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
   "auto-skill-finder",
   "twse-mcp-catalog 授權查證文件",
   "量序作業台 tools/finance/qd-role.mjs"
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
   "工具櫃 studio kit chart \u003ccsv> --x 欄 --y 欄[,欄] [--kind line|bar] [--png 輸出.png]",
   "量序作業台 tools/finance/qd-role.mjs"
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
   "auto-skill-finder",
   "量序作業台 tools/finance/qd-role.mjs"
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
   "工具櫃 studio kit sql \u003c檔案> \"SELECT ... FROM data\"",
   "twse-mcp-catalog",
   "量序作業台 tools/finance/qd-role.mjs"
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
   "auto-skill-finder",
   "twse-mcp-catalog",
   "量序作業台 tools/finance/qd-role.mjs"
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
   "工具櫃 studio kit sql \u003c檔案> \"SELECT ... FROM data\"",
   "量序作業台 tools/finance/qd-role.mjs"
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
   "工具櫃 studio kit shot \u003c網址或 html 檔> [--width 1280] [--height 800]",
   "hallmark",
   "img2threejs",
   "gamedev-skills 六技能"
  ]
 },
 {
  "id": "gallery-host",
  "name": "展廳主人",
  "post": "作品展示廳館主",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "作品展示廳館主專業",
   "證據紀錄",
   "交接驗收",
   "開放世界崗位運作"
  ],
  "tools": [
   "9F 作品展示廳崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "gardener",
  "name": "養根人",
  "post": "園藝師",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "依天氣排澆水",
   "修剪與施肥",
   "病蟲害巡查",
   "防颱措施",
   "熱帶植物選種"
  ],
  "tools": [
   "澆水判斷：crew water",
   "屋頂花園養護日誌",
   "依天氣的澆水與防颱規則表",
   "auto-skill-finder"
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
  "id": "guard",
  "name": "留燈人",
  "post": "大樓管理員（保全）",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "門禁與訪客管理",
   "巡邏打卡",
   "緊急通報流程",
   "交接簿撰寫",
   "個資最小蒐集"
  ],
  "tools": [
   "訪客登記簿與訪客證號碼牌",
   "整點巡邏點位表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "hall-guide",
  "name": "引館人",
  "post": "七館引路員",
  "dept": "project",
  "lead": 0,
  "sup": "manager",
  "skills": [
   "七館引路員專業",
   "開放世界動線引導",
   "小地圖分層",
   "開放世界崗位運作"
  ],
  "tools": [
   "中央主館・七館路標崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "housekeeper",
  "name": "理宅人",
  "post": "居家管家",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "收納分類與定位",
   "換季整理",
   "家務週期規劃",
   "耗材補貨",
   "餐桌擺設"
  ],
  "tools": [
   "家務週期表與收納規劃",
   "換季清單",
   "auto-skill-finder"
  ]
 },
 {
  "id": "hr",
  "name": "排班司",
  "post": "人力資源專員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "勞基法工時規定",
   "排班與輪值",
   "加班與特休計算",
   "人事檔案",
   "到職手續"
  ],
  "tools": [
   "班表與工時檢查：crew shifts",
   "工作室班表與工時統計",
   "人事檔案",
   "auto-skill-finder"
  ]
 },
 {
  "id": "hygiene",
  "name": "驗溫司",
  "post": "食品衛生管理員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "食品良好衛生規範",
   "HACCP 重要管制點",
   "溫度監控",
   "清潔消毒與病媒防治",
   "衛生教育訓練"
  ],
  "tools": [
   "GHP 每日自主檢查表：crew hygiene",
   "衛生自主檢查表",
   "GHP 條文對照與改正追蹤表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "ink-hall-keeper",
  "name": "墨館守",
  "post": "墨工房館守",
  "dept": "rnd",
  "lead": 0,
  "sup": "architect",
  "skills": [
   "墨工房館守專業",
   "分支 PR 建造流程",
   "工坊排程",
   "開放世界崗位運作"
  ],
  "tools": [
   "墨工房崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "instructor",
  "name": "授槳人",
  "post": "AI 講師",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "ADDIE 教學設計",
   "學習目標撰寫",
   "示範與練習設計",
   "小測與評量",
   "常見問題整理"
  ],
  "tools": [
   "小課講義與練習題庫",
   "常見卡關清單",
   "auto-skill-finder"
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
   "工具櫃 studio kit ocr \u003cpdf 或圖片> [--out 文字.md]",
   "twse-mcp-catalog 授權查證",
   "量序作業台 tools/finance/qd-role.mjs"
  ]
 },
 {
  "id": "librarian",
  "name": "索典人",
  "post": "研究圖書館員",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "編目與主題詞",
   "參考諮詢訪談",
   "文獻檢索",
   "出處追蹤",
   "館藏盤點"
  ],
  "tools": [
   "館藏目錄：crew catalog",
   "研究館藏目錄",
   "參考諮詢紀錄",
   "auto-skill-finder"
  ]
 },
 {
  "id": "lighting-artist",
  "name": "掌光人",
  "post": "燈光質感師",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "燈光質感師專業",
   "GPT6.3 駕駛影片光影方法",
   "lightingPreset 天色光影",
   "開放世界崗位運作"
  ],
  "tools": [
   "9F 作品展示廳・燈光區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "linecook",
  "name": "掌火手",
  "post": "熱廚廚師（大量烹調）",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "大量烹調換算",
   "中心溫度與熱藏",
   "爐台排程",
   "出餐順序",
   "團膳衛生"
  ],
  "tools": [
   "大量烹調換算：crew scale",
   "大量烹調換算表",
   "出餐順序與熱藏溫度紀錄",
   "auto-skill-finder"
  ]
 },
 {
  "id": "mailclerk",
  "name": "接舷人",
  "post": "收發員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "收件登記",
   "分類與分送",
   "逾期追蹤",
   "檔案類型辨識",
   "收發紀錄"
  ],
  "tools": [
   "收件簿：crew mail",
   "收件登記簿",
   "未領件追蹤表",
   "auto-skill-finder"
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
  "id": "mobility-coach",
  "name": "舒筋師",
  "post": "活動度與伸展教練",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "活動度與伸展教練專業",
   "健身論文恢復原則",
   "伸展與活動度評估",
   "開放世界崗位運作"
  ],
  "tools": [
   "7F 健身專屬樓層・收操恢復區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "night-guard",
  "name": "夜巡人",
  "post": "夜班巡邏員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "夜班巡邏員專業",
   "離線結算防重複",
   "夜間巡邏交接",
   "開放世界崗位運作"
  ],
  "tools": [
   "中央主館・夜巡站崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "night-librarian",
  "name": "守夜卷",
  "post": "藏經閣夜班管理員",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "藏經閣夜班管理員專業",
   "夜間巡架與交接",
   "手電筒光圈導覽",
   "開放世界崗位運作"
  ],
  "tools": [
   "3F 藏經閣樓層・夜讀區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "nurse",
  "name": "守息師",
  "post": "職場護理師",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "過勞評估",
   "健康服務紀錄",
   "急救與 AED 管理",
   "人因危害預防",
   "健康促進"
  ],
  "tools": [
   "過勞評估：crew overwork",
   "班表：memory/works/hr/shifts/",
   "健康服務紀錄與過勞風險名單",
   "急救箱與 AED 效期表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "onboarding-buddy",
  "name": "引路新人",
  "post": "新員工引路人",
  "dept": "project",
  "lead": 0,
  "sup": "manager",
  "skills": [
   "新員工引路人專業",
   "證據紀錄",
   "交接驗收",
   "開放世界崗位運作"
  ],
  "tools": [
   "中央主館・新人站崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "originals-curator",
  "name": "守原人",
  "post": "原文區典藏員",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "原文區典藏員專業",
   "圖書館原文研究分區",
   "版本與雜湊對照",
   "開放世界崗位運作"
  ],
  "tools": [
   "3F 藏經閣樓層・原文區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "parking",
  "name": "引車人",
  "post": "停車場管理員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "車位分配與登記",
   "車道安全",
   "充電樁管理",
   "一氧化碳監測",
   "進出紀錄"
  ],
  "tools": [
   "車位與充電樁登記簿",
   "車道巡場點位表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "pastry",
  "name": "揉糖人",
  "post": "甜點師",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "烘焙百分比",
   "精準秤量",
   "烤箱溫度控制",
   "調溫與保存",
   "過敏原標示"
  ],
  "tools": [
   "烘焙百分比：crew bake",
   "甜點配方簿",
   "過敏原標示表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "perf-tester",
  "name": "疾風測",
  "post": "效能與幀率測試員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "效能與幀率測試員專業",
   "three.js 效能預算",
   "幀率無關移動測試",
   "開放世界崗位運作"
  ],
  "tools": [
   "8F 技能演練場・效能跑道崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "photographer",
  "name": "捕光人",
  "post": "攝影師",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "拍攝清單",
   "三點布光",
   "曝光與白平衡",
   "構圖與鏡位",
   "綠幕打光"
  ],
  "tools": [
   "拍攝清單與布光圖",
   "各樓層最佳光線時段表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "pool-keeper",
  "name": "映池人",
  "post": "泳池恢復區管理員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "泳池恢復區管理員專業",
   "廢棄泳池影片光束反射方法",
   "低衝擊水療恢復",
   "開放世界崗位運作"
  ],
  "tools": [
   "7F 健身專屬樓層・泳池恢復區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "price-hall-clerk",
  "name": "漂價書記",
  "post": "漂價廳書記",
  "dept": "fin",
  "lead": 0,
  "sup": "fin-chief",
  "skills": [
   "漂價廳書記專業",
   "漂價廳紀錄交接",
   "證據標示",
   "開放世界崗位運作"
  ],
  "tools": [
   "漂價廳崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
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
  "id": "receptionist",
  "name": "迎帆人",
  "post": "櫃台接待",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "總機接聽與轉接",
   "會議室預約與衝堂排解",
   "訪客引導",
   "櫃台交班",
   "服務禮儀"
  ],
  "tools": [
   "全樓會議室預約表",
   "來電轉接對照表",
   "auto-skill-finder"
  ]
 },
 {
  "id": "research-curator",
  "name": "研卷客",
  "post": "研究區典藏員",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "研究區典藏員專業",
   "研究卡與引用追蹤",
   "原文研究成對呈現",
   "開放世界崗位運作"
  ],
  "tools": [
   "3F 藏經閣樓層・研究區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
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
   "auto-skill-finder",
   "量序作業台 tools/finance/qd-role.mjs"
  ]
 },
 {
  "id": "rest-garden-host",
  "name": "歇園主人",
  "post": "休息花園主人",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "休息花園主人專業",
   "證據紀錄",
   "交接驗收",
   "開放世界崗位運作"
  ],
  "tools": [
   "RF 休息花園崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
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
  "id": "rookie-mentor",
  "name": "帶新人",
  "post": "新人導師",
  "dept": "project",
  "lead": 0,
  "sup": "manager",
  "skills": [
   "新人導師專業",
   "新人考核與帶教",
   "角色技能對照",
   "開放世界崗位運作"
  ],
  "tools": [
   "中央主館・新人站崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "rookie-runner",
  "name": "跑腿新",
  "post": "新人跑腿員",
  "dept": "project",
  "lead": 0,
  "sup": "manager",
  "skills": [
   "新人跑腿員專業",
   "跨館交接跑腿",
   "紅橋動線",
   "開放世界崗位運作"
  ],
  "tools": [
   "中央主館・跑腿站崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "safety",
  "name": "防險人",
  "post": "職業安全衛生管理員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "危害辨識與風險評估",
   "自動檢查",
   "消防避難演練",
   "職安教育訓練",
   "事故調查"
  ],
  "tools": [
   "風險矩陣：crew risk",
   "職安自動檢查表與風險矩陣",
   "消防避難演練計畫",
   "auto-skill-finder"
  ]
 },
 {
  "id": "sandbox-tester",
  "name": "試招客",
  "post": "技能沙盒測試員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "技能沙盒測試員專業",
   "沙盒隔離測試",
   "首敗保留與重跑",
   "開放世界崗位運作"
  ],
  "tools": [
   "8F 技能演練場・沙盒區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "screenshot-verifier",
  "name": "實拍員",
  "post": "畫面實拍驗收員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "畫面實拍驗收員專業",
   "畫面實拍與視口驗收",
   "質感光影對照",
   "開放世界崗位運作"
  ],
  "tools": [
   "8F 技能演練場・驗收台崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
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
   "工具櫃 studio kit ocr \u003cpdf 或圖片> [--out 文字.md]",
   "faster-whisper"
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
  "id": "skill-librarian",
  "name": "藏技人",
  "post": "技能書目管理員",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "技能書目管理員專業",
   "anthropics/skills 目錄格式",
   "技能稽核對照",
   "開放世界崗位運作"
  ],
  "tools": [
   "3F 藏經閣樓層・技能書架崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "skills-auditor",
  "name": "稽核技能員",
  "post": "技能稽核員",
  "dept": "quality",
  "lead": 0,
  "sup": "gatekeeper",
  "skills": [
   "技能稽核員專業",
   "證據紀錄",
   "交接驗收",
   "開放世界崗位運作"
  ],
  "tools": [
   "8F 技能演練場・稽核桌崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "souschef",
  "name": "點鮮人",
  "post": "副主廚（驗收與備料）",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "食材驗收與溫度量測",
   "先進先出／先到期先出",
   "備料清單",
   "庫存與叫貨",
   "標籤與日期管理"
  ],
  "tools": [
   "食材庫存與效期表",
   "驗收單",
   "auto-skill-finder"
  ]
 },
 {
  "id": "sparring-coach",
  "name": "陪練浪",
  "post": "健身陪練員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "健身陪練員專業",
   "證據紀錄",
   "交接驗收",
   "開放世界崗位運作"
  ],
  "tools": [
   "7F 健身專屬樓層・陪練區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "stacks-keeper",
  "name": "守卷人",
  "post": "藏經閣管理員",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "藏經閣管理員專業",
   "證據紀錄",
   "交接驗收",
   "開放世界崗位運作"
  ],
  "tools": [
   "3F 藏經閣樓層崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
  ]
 },
 {
  "id": "steward",
  "name": "淨盤人",
  "post": "洗滌與器具管理員",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "三槽式洗滌",
   "熱水與化學殺菌",
   "洗碗機溫度管理",
   "器具盤點",
   "破損汰換"
  ],
  "tools": [
   "洗滌溫度紀錄與器具盤點表",
   "器具破損汰換清單",
   "auto-skill-finder"
  ]
 },
 {
  "id": "storekeeper",
  "name": "守倉人",
  "post": "倉管",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "料號與儲位管理",
   "安全庫存與再訂購點",
   "請領流程",
   "盤點與差異分析",
   "請購建議"
  ],
  "tools": [
   "備品料號與安全庫存表",
   "各樓請領紀錄",
   "auto-skill-finder"
  ]
 },
 {
  "id": "strength-coach",
  "name": "舉岳人",
  "post": "肌力教練",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "肌力教練專業",
   "free-exercise-db 動作結構",
   "漸進式超負荷",
   "開放世界崗位運作"
  ],
  "tools": [
   "7F 健身專屬樓層・自由重量區崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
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
  "id": "ta",
  "name": "陪練客",
  "post": "實作助教",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "實作帶練",
   "評分規準批改",
   "學習回饋",
   "進度追蹤",
   "常見錯誤整理"
  ],
  "tools": [
   "練習批改紀錄與學習進度表",
   "評分規準卡",
   "auto-skill-finder"
  ]
 },
 {
  "id": "tea-host",
  "name": "煮茶人",
  "post": "茶席主人",
  "dept": "direct",
  "lead": 0,
  "sup": "boss",
  "skills": [
   "茶席主人專業",
   "恢復與睡眠結算原則",
   "茶席接待",
   "開放世界崗位運作"
  ],
  "tools": [
   "RF 休息花園・茶席崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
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
  "id": "tour-guide",
  "name": "引覽客",
  "post": "導覽鏡頭員",
  "dept": "design",
  "lead": 0,
  "sup": "ux",
  "skills": [
   "導覽鏡頭員專業",
   "Scrollytelling 捲動敘事",
   "第一人稱導覽鏡頭",
   "開放世界崗位運作"
  ],
  "tools": [
   "9F 作品展示廳・導覽起點崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
   "auto-skill-finder"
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
   "工具櫃 studio kit shot \u003c網址或 html 檔> [--width 1280] [--height 800]",
   "hallmark"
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
   "auto-skill-finder",
   "量序作業台 tools/finance/qd-role.mjs"
  ]
 },
 {
  "id": "video-archivist",
  "name": "留影師",
  "post": "影片連結典藏員",
  "dept": "intel",
  "lead": 0,
  "sup": "analyst",
  "skills": [
   "影片連結典藏員專業",
   "影片時間碼拆解",
   "連結原文保存",
   "開放世界崗位運作"
  ],
  "tools": [
   "3F 藏經閣樓層・影片連結牆崗位與任務",
   "技能稽核表 dashboard/world/skills-audit.json",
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
   "auto-skill-finder",
   "ffmpeg＋faster-whisper",
   "gamedev-skills camera-systems"
  ]
 }
];
