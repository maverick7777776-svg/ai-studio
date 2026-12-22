# GitHub 成品觀摩清單 × 老闆技巧連結影片運用對照表（2026-12-22）

> 來源：只用 `~/workspace/research_notes/` 與工作室 hidden_files 既有紀錄盤點，**沒證據標待觀摩、不編造**。星數／授權為紀錄當下快照（2026-12-14／12-20），引用前重查。原則：學方法架構、不抄程式內容設計；付費跳過；無授權只學概念；未驗證不安裝。
> 運用狀態口徑（嚴格）：「已運用」須有落地證據（commit／截圖／probe／AGENTS 方法紀錄）；只有研究筆記＝「已觀摩未落地」；只有標題／索引＝「待觀摩」。

## 1. GitHub 成品觀摩清單（既有紀錄已觀摩者）

### 1.1 索引庫（只當目錄，不當成品證據）
| 庫 | 紀錄 | 授權（快照） | 學什麼 | 狀態 |
|---|---|---|---|---|
| flowith-ai/awesome-gpt-6.3-astra | astra63-github-products-20261214、github-astra63-finished-20261214 | CC0-1.0 | 大型作品庫索引＋skill 搜尋組織法，可套圖書館 | 已觀摩未落地；含導流，排除當證據 |
| fengyiqicoder/awesome-gpt-6.3-astra | 同上 | CC0-1.0 | 只收可開啟可玩、逐連結驗證的策展標準 | 已觀摩未落地 |
| cheercheung/awesome-gpt-6-3-astra-guide-and-use-cases | 同上 | NOASSERTION（未明） | 任務家族分類＋新舊模型對照版式 | 已觀摩未落地；授權待逐檔查 |
| carpentry-liu/awesome-astra-3d | 同上 | NOASSERTION／另一紀錄標 MIT（衝突） | 3D 案例牆呈現 | 已觀摩未落地；**授權兩紀錄不一致，待重查** |
| BeatAPI/awesome-3d-prompts | 同上 | MIT | prompt 附來源驗證、藍圖化派工包 | 已觀摩未落地；付費 API 導流跳過 |
| TripoGrowthLab/awesome-astra-prompts、magiccreator-ai/awesome-gpt-6-astra | github-astra63-finished-20261214 | MIT／無 LICENSE | 多語目錄／索引 | 待觀摩（僅索引層級） |

### 1.2 3D 世界／遊戲成品（可跑證據層級不一，逐項標）
| 庫 | 證據層級（紀錄原文口徑） | 授權 | 學什麼 → 落點 | 狀態 |
|---|---|---|---|---|
| ShivankXD/Explorable-bunker | 真成品：線上 demo＋85 秒導覽＋原始碼，README/LICENSE 已讀 | 自訂 Attribution（須署名） | 烘焙光影＋即時活動件分工、品質/FPS 開關、腳本鏡頭導覽 → AI 機櫃剖面、星圖導覽 | 已觀摩未落地 |
| Rising1234Sun/qingmingshanghetu | 真成品：線上體驗＋原始碼 | 未找到 LICENSE（不明，只學方法） | Blender Python 程序建模→合併靜態幾何壓 GLB→Three.js；載入進度 → 產業島建築 | 已觀摩未落地 |
| fatasia/within | 真成品：18 世界線上體驗＋原始碼 | MIT（第三方資產另計） | 多場景切換、靜態部署 → 十境界每境一舞台 | 已觀摩未落地 |
| derek-wangpch/OpenCityMaker | 真成品 | MIT | 程序建築生成、階梯成長視覺、天氣/光照、存檔 → 產業島建築群 | 已觀摩未落地 |
| coding-nanami/davinci-mechanics | 真成品：單檔零素材 | MIT | 零素材單檔、程序材質、機械拆解視圖 → AI 機櫃拆解 | 已觀摩未落地 |
| octopus7/AstraEffort | README 列六款遊戲＋啟動指令；作者宣稱未獨立重跑 | 無授權（只學不抄） | 同題新舊模型對照、effort 分級、體積預算 | 已觀摩（README 層級）未落地 |
| cktang88/3d-fps | 庫描述層級 | MIT | 雙模型分工、寫實材質管線 | 待觀摩（未逐檔讀） |
| StarKnightt/storm-run、Ixe1/3d-pinball-gpt-astra-6-3、LJM-lucky/Horizon-Tokyo-6 | 庫描述／Pages 連結層級 | 無 | 單場景氛圍、離線單檔、單檔賽車＋天氣 | 待觀摩 |
| ammosu/aurelia-isle-of-light | homepage 200、程序島嶼零資產 | MIT | 程序生成島嶼架構 → 浮島/學習島嶼 | 已觀摩（連通檢查）未落地 |
| limit-coding/bupt-xitucheng-3d | homepage 200、OSM 真建築輪廓 | MIT | 真實地圖資料生成 3D 建築 → 大樓平面轉 3D | 已觀摩（連通檢查）未落地 |
| 索引內代表作（Sunwind·Aurelia、BLACK RAIN、Kōenji Station、Vespers、Keyboard Skies） | 作者宣稱，未逐一重跑 | 逐件待查 | 單檔世界、Blender Python 程序建模管線等 | **待觀摩**，不引用其數字 |

### 1.3 方法零件庫（github-methods-20261220，已查 README 摘要、未實測）
| 庫 | 授權 | 學什麼 → 落點 | 狀態 |
|---|---|---|---|
| mrdoob/three.js | MIT（範例素材另計） | InstancedMesh／BatchedMesh／LOD／剔除 → 全區重複物件、鳥瞰 | 方法已運用（園區本體即 three.js；分塊/LOD 紀律待逐區驗） |
| agargaro/instanced-mesh | MIT | 逐實例剔除、per-instance LOD → 戶外六區、書海 | 已觀摩未落地（須分支 A/B 幀率實測） |
| zeux/meshoptimizer | MIT | 離線 LOD/壓縮管線 → 資產入庫 | 已觀摩未落地 |
| workadventure/workadventure | AGPL＋Commons Clause | 區域觸發、靠近互動（只學架構） | 已觀摩，不搬（授權/架構不合） |
| kevinshen56714/SkyOffice | MIT，停更約一年 | 狀態同步分層、proximity chat | 已觀摩，不搬（2D、不支援手機） |
| greensock/GSAP＋ScrollTrigger | **非 MIT**，GreenSock no-charge 專有授權 | Pin＋Scrub＋canvas 影格序列 → 入口導覽/鳥瞰介紹 | 方法已運用於導覽層規劃；引入前留授權紀錄 |
| basementstudio/scrollytelling | MIT＋GSAP 附註，停更 | 宣告式段落拆分概念 | 已觀摩，不加依賴 |
| greensock/gsap-skills | MIT（skills 本體） | 派工檢查清單（cleanup/refresh/reduced-motion） | 已觀摩未落地 |
| affaan-m/ECC | MIT；Pro 付費跳過 | skills 按需載入、hooks 分級、審查分工 → 四 AI 派工檢查表 | 已觀摩，**未安裝**（hooks 自動執行，待老闆批准審查挑零件） |
| jstrait/city-tour | MIT，老專案 | 藍圖與渲染分離、seed 可重現 → 街區生成管線 | 已觀摩未落地 |
| achrefelouafi/ProceduralBuildingsThreeJS | MIT（星數未回傳） | 模組 kit＋instancing 組建築 → 金融街/產業外牆、凹窗框 | **已運用**（r20/r21 recessWin、curtainWall 學方法自寫，見 district-function-audit） |
| Thre4dripper/Infinity-Castle-ThreeJs | 程式 MIT、音檔不在 MIT 內 | 座標雜湊生成文法 → 遠景街區 | 已觀摩未落地，不取素材 |
| isaac-mason/recast-navigation-js | MIT | navmesh＋Crowd → 100+ 角色群體移動（第二階段） | 已觀摩未落地（先門口節點圖） |
| gkjohnson/three-mesh-bvh | MIT | BVH 拾取/碰撞查詢 → 點選互動 | 已觀摩未落地 |
| Mugen87/yuka | MIT | steering/狀態機概念 → 角色日常行為 | 已觀摩未落地 |
| pmndrs/zustand | MIT | persist 介面（partialize/version/migrate）→ 存檔格式 | 方法已運用（存檔分層/冪等結算自寫實作） |
| jakearchibald/idb-keyval | **授權標示矛盾待查** | IndexedDB keyval → 大狀態存檔 | 待查授權，未依賴 |
| Tonejs/Tone.js、goldfire/howler.js | MIT | 合成/排程分層、空間音量/crossfade → 各區環境音 | 方法已運用（r8 自寫薄層，不引入依賴、不抄程式） |
| MengTo/Skills threejs-weather | MIT（紀錄標） | 雨錨視錐、積水貼花、濺水圈 → r18 雨景 | **已運用**（學方法自寫） |
| Gaxil Unity-InteriorMapping、wolffe/three.js-skills、jeantimex/tokyo | MIT（紀錄標） | 種子化每窗變化、玻璃後室內層 → r17/r21 | **已運用**（學方法自寫） |
| azakhary/humanoit、paprika3d、CRT vehicle-generator、AirsupHQ/machine-skill | MIT（資產另授權不取；部分來源授權未明只學概念） | 臉手比例、凹窗框、車側影/內裝、風機葉片參數化 → r19/r20 | **已運用**（學架構自寫，見 audit） |
| Bndrwe/bob | **授權未查、待查** | 逐零件體檢方法 → 02 體檢表規格 | 待觀摩查證（既有紀錄查無，只學方法概念） |

### 1.4 量化／學習成品（分流，不進工作室建造）
51bodila/awesome-chatgpt-trading、maxdeg0/awesome-astra-trading（NOASSERTION）、Carm1ne6/quant-strategies（MIT）、sleeplesshan/dual-brain（MIT）、papersgpt/papersgpt-for-zotero（AGPL）：已觀摩，結論為量化研究佇列／四 AI 驗收迴圈參考；績效與自主交易宣稱未驗證不引用，進影子前走量化驗證流程。破甲/jailbreak、繞付費類：淘汰。

## 2. 老闆技巧連結影片運用對照表

| 技巧連結（來源） | 已讀範圍 | 學到的方法 | 運用落點與證據 | 狀態 |
|---|---|---|---|---|
| Threads @leo.web.dev scrollytelling（2026-12-10） | 方法筆記存 AGENTS.md；未逐幀複核原影片；驗證帳本標「仍卡關（原帖缺）」 | 分鏡圖→生成影片→ffmpeg 切 webp→canvas 逐幀→GSAP ScrollTrigger | 入口導覽規劃（link-methods C4、landing C4 自寫 IntersectionObserver 版，未加 GSAP）；學習影片流程 | 部分運用；原帖/授權待補，補齊重驗 |
| @poonce_official 轉貼 Meta Threads 演算法（2026-12-07 官方文） | 官方文原則已讀；對方 6 張圖未抄、未全覆蓋 | 回覆擴散、個人化 feed、早期表現決定擴散 | AGENTS.md 方法紀錄；行銷區面板規劃（檢視/唯一受眾分欄） | 方法已存，工作室未落地 |
| booby_tu 斜杠代號（2026-12-14） | 清單原文待逐條定義補齊 | 分真內建/提示詞代號/繪圖代號，先定義才有效 | AGENTS.md 紀錄；秘書台命令來源/作用域規劃；四 AI 派工自定代號 | 部分運用；付費買清單跳過 |
| learn.invest AI 伺服器 1–14 集＋81 支 | 14 集整理、81 支清單；逐字稿未取得、數字未逐項查證；Ep15 主文已讀、carousel 圖中小字與影片未逐字看完（卡關） | 機櫃拆解節點、S2 電力路徑 | S1 14 站落位（01 規格）、產業鏈節點盤點、圖書館條目 | 已運用於落位；站名順序待回原頁核對 |
| stockvistaai 產業圖 | 主貼文已讀，回覆區/圖片/卡關篇未系統補完 | 產業節點組織法 | 原創圖補、不抄圖；第一批 12 圖上學習網站 | 部分運用 |
| 鉅墨遊戲《每天一點 AI 遊戲開發小技巧》 | 78 則（#1–#81 缺 #21–#23） | 碰撞/尋路、UI、效能、角色、存檔等（link-methods A–E 多處） | 工作室建造方法主力來源 | 已運用（方法層）；#82 起每週跟進 |
| AI 做遊戲五則 Threads（HD2D、Astra 3D 原型、Sumiro、Saltline、PixelFX） | 5 則全整理；作者時間/用量未驗證 | concept art 先行、程序化資產、音效盲點 | link-methods A1/C7/C8 | 方法已存，逐項落地待驗 |
| Eric @erichuang0613 電子雞養成 | 1 則貼文 | 每日養成回訪感 | 曾用進舊版靈獸養成屋；現行英文站已改《回聲港》 | 已運用（舊版），工作室待落地 |
| Astra 展示連結批（約 31 支，2026-12-15） | 逐支點看為 AI 影視/遊戲/3D 概念；逐支作者/提示詞對照未回填 | 重點學「怎麼問 Astra 6.3」：提示詞原文、問句結構、輸出要求 | astra63-concept-video-prompt-template；create 區分類 | 部分運用；提示詞逐支補齊待辦 |
| masahiro Suno 製作 | 研究包 masahiro-suno-20261214 | Suno 製作規格（聲部/樂器/Bridge/物件貫穿） | 作曲偏好定版、歌曲製作 | 已運用（音樂）；權利另核 |
| @a_random_samoyed、@ken680124、@klaroinvest、@labspeculation | 時刻關注、逐篇察看進行中（ken 總數約 3,690、已看約 27） | 決策品質、產業/策略/指標內容拆零件 | 量化養分/學習歸位/工作室整理三邊分送 | 進行中，未看完不宣稱 |
| Signova 台股 AI 解盤 | 會員版已登入、10 套策略包已拆；回測逾時等卡關仍在 | 策略獵手條件拆零件 | QuantDesk 候選關卡養分，驗證更好才進影子 | 部分運用，數字回官方核對 |

## 3. 待觀摩／待查清單（不編造，逐項補證據才升級狀態）

1. Bndrwe/bob：查倉庫 README、授權、更新時間、體檢方法原文；查清前只學方法概念。
2. 索引內代表作五件與 cktang88/3d-fps、StarKnightt/storm-run 等：逐件開站台驗證可開、讀 README/授權，才從「待觀摩」升級。
3. carpentry-liu/awesome-astra-3d 授權兩紀錄衝突（NOASSERTION vs MIT）、jakearchibald/idb-keyval 授權矛盾：讀 LICENSE 原文定版。
4. leo.web.dev 原帖與 booby_tu 清單原文、poonce 六圖：補原文與授權後重驗（驗證帳本既定流程）。
5. learn.invest 14 站站名順序、Ep15 carousel 圖中小字與影片：補看後更新 01 規格站名。
6. 所有星數為 2026-12-14／12-20 快照，實際採用任何零件前重查星數、更新、授權並分支實測。
