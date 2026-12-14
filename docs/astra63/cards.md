# 新增技能登記卡的適用性

來源為 ai-studio [#120 登記檔](https://github.com/maverick7777776-svg/ai-studio/blob/7faa5f2a049690691a4c40517ec8ccf262989bc6/dashboard/world/claude-skills.json)。順序從 1 起算，名稱與群組保留供查找。僅參考登記用途，未執行外掛或宣稱取得缺失的全文。實作路徑及證據相對於[主表](../virtual-office-astra63-traceability.md)所列資料夾。

|序|群組及名稱|用途摘要|系統|檔案|證據|狀態及取捨|
|---|---|---|---|---|---|---|
|1|自有 · floorplan-walkthrough-video|平面圖→白模→運鏡→看房影片|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|2|自有 · hd2d-pixel-scene|HD-2D 像素場景＋14 條畫面審查|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|3|自有 · design-revision|修改既有設計，先定範圍再逐頁檢查|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|4|自有 · benming-world-forge|本命世界／職業設定|角色及進度|world.js、main.js、training.js|reload.jpg、task.jpg|採角色分工、本機保存與防重複獎勵|
|5|自有 · higgsfield-video-effects|口說影片加特效|範圍外|—|—|不剪輯口播或直式影片，驗收以原始遊戲畫面為準|
|6|自有 · auto-skill-finder|找有沒有現成技能|來源整理|books.json、docs/astra63/sources.md|library.jpg、skills.sha256|核對書目與現有技能，標出原文缺件|
|7|自有 · video-vfx|影片做成 9:16 特效|範圍外|—|—|不剪輯口播或直式影片，驗收以原始遊戲畫面為準|
|8|自有 · save-token-quota|省額度、選模型|金融工作台|tools/astra/research.mjs|office-research.test.js|採成本上限、資料驗證、來源約束，無外網爬取|
|9|自有 · trade-timemachine|交易模擬時光機|策略入口|research.js|office-regressions.mjs|連回既有策略回測，沒有新交易撮合|
|10|自有 · hyperframes-talking-head-edit|剪口播影片|範圍外|—|—|不剪輯口播或直式影片，驗收以原始遊戲畫面為準|
|11|自有 · short-video-hyperframes|逐字稿＋截圖做直式短影音|範圍外|—|—|不剪輯口播或直式影片，驗收以原始遊戲畫面為準|
|12|自有 · receiving-code-review|收到審查意見先驗證再改|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|13|自有 · verification-before-completion|證據先於宣稱完成|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|14|自有 · tw-stock-research|臺股公司研究|金融工作台|tools/astra/research.mjs|office-research.test.js|採成本上限、資料驗證、來源約束，無外網爬取|
|15|自有 · wanxiang-scene-pwa|2.5D 場景、PWA 存檔、部署|角色及進度|world.js、main.js、training.js|reload.jpg、task.jpg|採角色分工、本機保存與防重複獎勵|
|16|自有 · wanxiang-learning-engine|學習系統、XP 防重複、間隔複習|角色及進度|world.js、main.js、training.js|reload.jpg、task.jpg|採角色分工、本機保存與防重複獎勵|
|17|自有 · wanxiang-industry-data|臺股產業資料管線|金融工作台|tools/astra/research.mjs|office-research.test.js|採成本上限、資料驗證、來源約束，無外網爬取|
|18|自有 · skill-1|遊戲修改需求寫成可驗收指令、審 AI 改動|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|19|內建 · artifact-emulator|看自己做的頁面實際長相|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|20|內建 · docs|可協作文件|交接|docs/astra63/README.md|docs/astra63/sources.md|以版本化報告保留證據與已知差距|
|21|內建 · computer-use|操作你電腦上的 App|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|22|內建 · chrome-browser|用你的 Chrome|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|23|內建 · built-in-browser|Claude 內建瀏覽器|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|24|內建 · deep-research|多來源研究|來源整理|books.json、docs/astra63/sources.md|library.jpg、skills.sha256|核對書目與現有技能，標出原文缺件|
|25|內建 · import-memory|匯入其他 AI 的記憶|範圍外|—|—|不匯入其他帳號或個人記憶|
|26|內建 · morning|早晨簡報|範圍外|—|—|沒有委託定時寄送或晨報|
|27|內建 · skill-creator|做新 Skill|範圍外|—|—|無建立或發布新技能的交付需求|
|28|內建 · xlsx|試算表|範圍外|—|—|交付 Git 與 Markdown，沒有 Office 格式檔案轉換|
|29|內建 · pptx|簡報|範圍外|—|—|交付 Git 與 Markdown，沒有 Office 格式檔案轉換|
|30|內建 · pdf|PDF|來源整理|books.json、docs/astra63/sources.md|library.jpg、skills.sha256|核對書目與現有技能，標出原文缺件|
|31|內建 · docx|Word|範圍外|—|—|交付 Git 與 Markdown，沒有 Office 格式檔案轉換|
|32|engineering · architecture|寫架構決策紀錄、比較技術取捨|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|33|engineering · code-review|審查程式改動的正確性與安全|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|34|engineering · debug|重現、隔離、找根因再修|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|35|engineering · deploy-checklist|部署前檢查清單|範圍外|—|—|禁止部署，僅驗證建置和回滾|
|36|engineering · documentation|寫技術文件與說明|交接|docs/astra63/README.md|docs/astra63/sources.md|以版本化報告保留證據與已知差距|
|37|engineering · incident-response|事故分級、溝通、事後檢討|範圍外|—|—|沒有生產事故或需代發的例會通知|
|38|engineering · standup|整理每日進度|範圍外|—|—|沒有生產事故或需代發的例會通知|
|39|engineering · system-design|設計系統與資料模型|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|40|engineering · tech-debt|找出並排序技術債|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|41|engineering · testing-strategy|設計測試策略與驗收計畫|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|42|design · accessibility-review|WCAG 無障礙檢查|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|43|design · design-critique|結構化評畫面|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|44|design · design-handoff|設計交接規格|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|45|design · design-system|設計系統稽核與擴充|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|46|design · research-synthesis|整理研究成主題與洞見|來源整理|books.json、docs/astra63/sources.md|library.jpg、skills.sha256|核對書目與現有技能，標出原文缺件|
|47|design · user-research|規劃使用者研究|範圍外|—|—|本次為自動驗收，無真人受訪資料|
|48|design · ux-copy|介面文字|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|49|data · analyze|回答資料問題|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|50|data · explore-data|資料剖析與品質|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|51|data · validate-data|分析前品質檢查|金融工作台|tools/astra/research.mjs|office-research.test.js|採成本上限、資料驗證、來源約束，無外網爬取|
|52|data · statistical-analysis|統計方法|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|53|data · create-viz|用 Python 畫圖|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|54|data · data-visualization|圖表設計原則|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|55|data · build-dashboard|做互動儀表板|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|56|data · data-context-extractor|把資料知識做成技能|範圍外|—|—|沒有此項外部服務連接或新增工作流的需求|
|57|data · sql-queries|寫 SQL|範圍外|—|—|資料源為唯讀 HTTP 及 JSON，沒有 SQL 連線|
|58|data · write-query|把需求轉成 SQL|範圍外|—|—|資料源為唯讀 HTTP 及 JSON，沒有 SQL 連線|
|59|product-management · write-spec|寫功能規格|工程驗收|world.js、office.css、tools/astra/audit.mjs|office-systems.test.js、mobile.jpg|套用可測條件及回歸檢查|
|60|product-management · sprint-planning|排衝刺範圍|範圍外|—|—|未委託產品排程、競品分析或市場研究|
|61|product-management · roadmap-update|更新路線圖|交接|docs/astra63/README.md|docs/astra63/sources.md|以版本化報告保留證據與已知差距|
|62|product-management · stakeholder-update|進度更新|交接|docs/astra63/README.md|docs/astra63/sources.md|以版本化報告保留證據與已知差距|
|63|product-management · synthesize-research|彙整研究與回饋|來源整理|books.json、docs/astra63/sources.md|library.jpg、skills.sha256|核對書目與現有技能，標出原文缺件|
|64|product-management · brainstorm|產品發想夥伴|範圍外|—|—|未委託產品排程、競品分析或市場研究|
|65|product-management · product-brainstorming|產品發想與挑戰假設|範圍外|—|—|未委託產品排程、競品分析或市場研究|
|66|product-management · metrics-review|指標回顧|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|67|product-management · competitive-brief|競品簡報|範圍外|—|—|未委託產品排程、競品分析或市場研究|
|68|figma · figma-generate-diagram|畫流程圖、架構圖|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|69|figma · figma-generate-design|把頁面做進 Figma|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|70|figma · figma-use|操作 Figma 檔（前置必讀）|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|71|figma · figma-3d-transforms|加 3D 透視、景深|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|72|figma · figma-implement-motion|把 Figma 動畫轉成程式|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|73|figma · figma-use-motion|在 Figma 做關鍵影格動畫|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|74|figma · figma-design-to-code|Figma 稿轉程式（前置必讀）|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|75|figma · figma-create-new-file|開新 Figma 檔|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|76|figma · figma-use-figjam|FigJam 白板|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|77|figma · figma-spec|Figma 規格文件|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|78|figma · figma-generate-library|從程式碼建設計系統|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|79|figma · figma-shaders|自訂著色器效果|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|80|figma · figma-code-workflows|把頁面匯進 Figma|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|81|figma · figma-code-connect|元件對應程式碼|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|82|figma · figma-generative-plugins|可重用的生成外掛|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|83|figma · figma-use-slides|Figma 簡報|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|84|figma · figma-swiftui|SwiftUI 與 Figma 互轉|範圍外|—|—|沒有設計稿節點或編輯 Figma 的工作，直接以 WebGL 實作與驗證|
|85|product-tracking-skills · model-product|建立產品模型|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|86|product-tracking-skills · audit-current-tracking|盤點現有追蹤|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|87|product-tracking-skills · design-tracking-plan|設計追蹤計畫|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|88|product-tracking-skills · generate-implementation-guide|產生埋點指南|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|89|product-tracking-skills · implement-tracking|產生追蹤程式|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|90|product-tracking-skills · instrument-new-feature|新功能更新追蹤計畫|本機觀測|architect.js、tools/astra/profile.mjs|final.json、whiteboard.jpg|採用 HUD、樣本分位或本機圖表，無外部追蹤|
|91|product-tracking-skills · business-case|寫追蹤的商業理由|範圍外|—|—|沒有此項外部服務連接或新增工作流的需求|
|92|brightdata-plugin · live-research|即時多來源研究|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|93|brightdata-plugin · discover-api|依意圖排序的網頁搜尋|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|94|brightdata-plugin · search|搜尋引擎結果|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|95|brightdata-plugin · scrape|抓網頁內容|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|96|brightdata-plugin · agent-onboarding|Bright Data 入門設定|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|97|brightdata-plugin · brand-listening|社群口碑監測|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|98|brightdata-plugin · brd-browser-debug|除錯抓取瀏覽器|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|99|brightdata-plugin · bright-data-best-practices|整合最佳做法|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|100|brightdata-plugin · bright-data-mcp|Bright Data MCP 網頁操作|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|101|brightdata-plugin · brightdata-cli|Bright Data 命令列|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|102|brightdata-plugin · competitive-intel|競品情報|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|103|brightdata-plugin · data-feeds|現成結構化資料|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|104|brightdata-plugin · design-mirror|複製網站視覺風格|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|105|brightdata-plugin · js-sdk-best-practices|JS SDK 用法|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|106|brightdata-plugin · price-comparison|比價|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|107|brightdata-plugin · proxy|代理網路|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|108|brightdata-plugin · python-sdk-best-practices|Python SDK 用法|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|109|brightdata-plugin · rag-pipeline|檢索增強生成管線|金融工作台|tools/astra/research.mjs|office-research.test.js|採成本上限、資料驗證、來源約束，無外網爬取|
|110|brightdata-plugin · scraper-builder|打造爬蟲|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|111|brightdata-plugin · scraper-studio|AI 生成爬蟲|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|112|brightdata-plugin · seo-audit|用即時資料做 SEO 稽核|範圍外|—|—|金融工具只讀既有合成快照，無代理、爬取或外購資料|
|113|searchfit-seo · technical-seo|技術 SEO、速度、可爬性|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|114|searchfit-seo · seo-check|單頁 SEO 快檢|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|115|searchfit-seo · broken-links|找壞連結|入口|tools/dashboard.template.html、research.js|office-regressions.mjs|驗證看板及金融跳轉|
|116|searchfit-seo · schema-markup|JSON-LD 結構化資料|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|117|searchfit-seo · generate-schema|產生結構化資料|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|118|searchfit-seo · internal-linking|內部連結策略|入口|tools/dashboard.template.html、research.js|office-regressions.mjs|驗證看板及金融跳轉|
|119|searchfit-seo · ai-visibility|AI 回答中的品牌能見度|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|120|searchfit-seo · content-brief|內容簡報|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|121|searchfit-seo · content-strategy|內容策略|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|122|searchfit-seo · content-translation|內容在地化|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|123|searchfit-seo · create-content|產生 SEO 文章|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|124|searchfit-seo · create-topic|主題規劃|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|125|searchfit-seo · keyword-cluster|關鍵字分群|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|126|searchfit-seo · keyword-clustering|關鍵字分群（完整）|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|127|searchfit-seo · on-page-seo|單頁優化|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|128|searchfit-seo · seo-audit|完整 SEO 稽核|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|129|searchfit-seo · translate-content|翻譯與在地化|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|130|marketing · brand-review|品牌語氣檢查|全棟巡檢|render.js、tools/astra/audit.mjs|floor-1.jpg、status.jpg|採遠近、構圖與前後對照，不製作商業廣告|
|131|marketing · content-creation|行銷內容撰寫|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|132|marketing · draft-content|草擬內容|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|133|marketing · campaign-plan|活動企劃|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|134|marketing · competitive-brief|競品定位|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|135|marketing · email-sequence|電子報序列|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|136|marketing · performance-report|行銷成效報告|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|137|marketing · seo-audit|SEO 稽核|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
|138|finance · audit-support|稽核支援|範圍外|—|—|本機研究練習不操作帳冊、稽核底稿或關帳|
|139|finance · close-management|月結管理|範圍外|—|—|本機研究練習不操作帳冊、稽核底稿或關帳|
|140|finance · financial-statements|財務報表|範圍外|—|—|本機研究練習不操作帳冊、稽核底稿或關帳|
|141|finance · journal-entry|分錄|範圍外|—|—|本機研究練習不操作帳冊、稽核底稿或關帳|
|142|finance · journal-entry-prep|月結分錄準備|範圍外|—|—|本機研究練習不操作帳冊、稽核底稿或關帳|
|143|finance · reconciliation|對帳|範圍外|—|—|本機研究練習不操作帳冊、稽核底稿或關帳|
|144|finance · sox-testing|SOX 控制測試|範圍外|—|—|本機研究練習不操作帳冊、稽核底稿或關帳|
|145|finance · variance-analysis|差異分析|範圍外|—|—|本機研究練習不操作帳冊、稽核底稿或關帳|
|146|productivity · memory-management|兩層記憶系統|角色及進度|world.js、main.js、training.js|reload.jpg、task.jpg|採角色分工、本機保存與防重複獎勵|
|147|productivity · task-management|共用待辦清單|角色及進度|world.js、main.js、training.js|reload.jpg、task.jpg|採角色分工、本機保存與防重複獎勵|
|148|productivity · update|同步待辦與記憶|範圍外|—|—|不接外部筆記、帳號或自動派工服務|
|149|productivity · start|初始化生產力系統|範圍外|—|—|不接外部筆記、帳號或自動派工服務|
|150|desktop-commander · terminal|持續的終端與長時間程序|工具及環境|tools/astra/profile.mjs|final.json|記錄本機瀏覽器與繪圖環境|
|151|desktop-commander · desktop-commander-overview|Desktop Commander 能力總覽|工具及環境|tools/astra/profile.mjs|final.json|記錄本機瀏覽器與繪圖環境|
|152|desktop-commander · knowledge-base|Markdown 知識庫|工具及環境|tools/astra/profile.mjs|final.json|記錄本機瀏覽器與繪圖環境|
|153|desktop-commander · computer-health-check|電腦健康檢查|工具及環境|tools/astra/profile.mjs|final.json|記錄本機瀏覽器與繪圖環境|
|154|desktop-commander · ai-tools-setup|設定 Claude Desktop 與 MCP|範圍外|—|—|不接外部筆記、帳號或自動派工服務|
|155|desktop-commander · obsidian-vault|整理 Obsidian 筆記庫|範圍外|—|—|不接外部筆記、帳號或自動派工服務|
|156|handoff · save|存交接|交接|docs/astra63/README.md|docs/astra63/sources.md|以版本化報告保留證據與已知差距|
|157|handoff · pickup|接手交接|交接|docs/astra63/README.md|docs/astra63/sources.md|以版本化報告保留證據與已知差距|
|158|handoff · check|檢查交接狀態|交接|docs/astra63/README.md|docs/astra63/sources.md|以版本化報告保留證據與已知差距|
|159|cowork-plugin-management · create-cowork-plugin|從零做外掛|範圍外|—|—|無建立或發布新技能的交付需求|
|160|cowork-plugin-management · cowork-plugin-customizer|客製外掛|範圍外|—|—|無建立或發布新技能的交付需求|
|161|zoom-plugin · build-zoom-bot|會議機器人|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|162|zoom-plugin · build-zoom-meeting-app|嵌入會議|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|163|zoom-plugin · choose-zoom-approach|選 Zoom 架構|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|164|zoom-plugin · cobrowse-sdk|共同瀏覽|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|165|zoom-plugin · contact-center|客服中心|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|166|zoom-plugin · debug-zoom|Zoom 除錯|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|167|zoom-plugin · debug-zoom-integration|Zoom 整合除錯|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|168|zoom-plugin · design-mcp-workflow|Zoom MCP 流程|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|169|zoom-plugin · general|Zoom 共通參考|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|170|zoom-plugin · meeting-sdk|Meeting SDK|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|171|zoom-plugin · oauth|Zoom 驗證|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|172|zoom-plugin · phone|Zoom Phone|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|173|zoom-plugin · plan-zoom-integration|Zoom 整合計畫|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|174|zoom-plugin · plan-zoom-product|選 Zoom 產品面|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|175|zoom-plugin · probe-sdk|會前環境檢測|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|176|zoom-plugin · rest-api|Zoom REST API|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|177|zoom-plugin · rivet-sdk|Rivet SDK|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|178|zoom-plugin · rtms|即時媒體串流|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|179|zoom-plugin · scribe|轉錄服務|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|180|zoom-plugin · setup-zoom-mcp|設定 Zoom MCP|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|181|zoom-plugin · setup-zoom-oauth|設定 Zoom OAuth|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|182|zoom-plugin · start|Zoom 入口|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|183|zoom-plugin · team-chat|Team Chat|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|184|zoom-plugin · ui-toolkit|視訊 UI 套件|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|185|zoom-plugin · video-sdk|Video SDK|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|186|zoom-plugin · virtual-agent|虛擬客服|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|187|zoom-plugin · webhooks|Zoom Webhooks|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|188|zoom-plugin · websockets|Zoom WebSockets|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|189|zoom-plugin · zoom-apps-sdk|Zoom Apps SDK|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|190|zoom-plugin · zoom-mcp|Zoom MCP 連接器|範圍外|—|—|會議在遊戲內本機模擬，沒有 Zoom 帳號、連線或錄音|
|191|postiz · postiz|排程發社群貼文|範圍外|—|—|沒有對外行銷、網站收錄或社群發文|
