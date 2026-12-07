# Claude 外掛大全 42 項：查證、安裝與分配

> 2026-12-03。Quan 傳來 5 張截圖（@jasonxtsai「Claude 外掛大全」）要求全部裝進工作室。每項先查來源、授權、遙測、會不會執行遠端程式，再決定怎麼裝。
> 只收文字說明檔進 `vendor/`；有腳本、hooks、要登入帳號的部分不收。工作室只研究、不自動下單的紅線不變。

## 結果總覽

| 狀態 | 項目 |
|---|---|
| 已收進 repo 並分配（6） | 01 Superpowers、11 impeccable、12 taste-skill、13 emil-design-eng、24 Humanizer、39 Caveman（皆 MIT 或 Apache-2.0，見各 `vendor/*/SOURCE.md`） |
| 工作室早就有（17） | 04 GitHub CLI、05 Vercel（vercel-skills）、06 Playwright、07 Codex（Quan 電腦）、09 Figma、10 ui-ux-pro-max、14 HyperFrames、19 Claude in Chrome、23 Gemini（Quan 帳號）、26 GPT Image（Codex 出圖）、30 Google Drive、33 Python、34 Notion、35 Gmail、36 Google 日曆、40 find-skills、41 Node.js |
| 免費，已加進安裝腳本（2） | 16 ffmpeg、32 Whisper（用 faster-whisper 1.2.1，MIT，本機跑，不上傳音檔）→ `tools/setup/install-free-tools.sh` |
| 免費但要在 Quan 電腦裝（1） | 42 Ollama（MIT，裝在他的 Windows，雲端沒有意義；模型多大由他決定） |
| 要 Quan 給金鑰或登入（9） | 17 Higgsfield、18 Perplexity、20 Firecrawl、21 Apify、28 ElevenLabs、25 Metricool、37 Slack、38 Zapier、31 Granola |
| 暫不裝，原因見下（7） | 02 gstack、03 graphify、08 Claude HUD、15 Remotion、22 last30days、27 Nano Banana、29 Puppeteer |

## 暫不裝的原因（供應鏈風險）

| 項目 | 原因 | 之後怎麼處理 |
|---|---|---|
| 02 gstack | 72 個技能、約 100MB，含瀏覽器常駐程式；掃到約 490 個檔含網路或遙測字樣，沒辦法逐支審 | 之後挑單一技能審過再收 |
| 03 graphify | 要 `pip install graphifyy`（官方套件名是雙 y，PyPI 上其他 graphify* 與它無關，倉庫 Graphify-Labs/graphify）；安裝腳本會自動 pip，語意抽取會把程式碼送 Gemini | 值得用。Quan 同意後在他電腦用 `uv tool install graphifyy` 固定版本，不設 Gemini 金鑰時只跑本機抽取 |
| 08 Claude HUD | 是 Claude Code 狀態列外掛，要在他電腦的 Claude Code 裝，雲端用不到 | Quan 要的話，在他電腦用 `/plugin` 裝（MIT） |
| 15 Remotion | 授權是 Remotion 公司授權，三人以上公司要付費，不是一般開源 | 影片先用 HyperFrames＋ffmpeg；要商用再看授權 |
| 22 last30days | 技能會跑腳本去爬社群平台，一堆選配金鑰（X、Reddit 代理、OpenAI 等），內容含網路與 Bash 權限 | 想用時先決定給哪些金鑰；研究先用現有 deep-research 與 Bright Data |
| 27 Nano Banana | 是 Gemini 圖片模型，不是技能；要 Gemini 金鑰 | 美術照既有流程：Codex、Figma 生圖 |
| 29 Puppeteer | npm 安裝時 postinstall 會下載 Chromium；功能與已有的 Playwright 重複 | 合併到 Playwright（HTML 轉圖卡用 Playwright 截圖） |

## 要 Quan 做的一步

| 項目 | 一步 |
|---|---|
| 18 Perplexity／20 Firecrawl／21 Apify／28 ElevenLabs | 想用哪個，給 API 金鑰（都是付費或有額度限制，你說用才接；沒給前研究員照用 Bright Data） |
| 37 Slack | 到 claude.ai 連接器設定登入 Slack |
| 38 Zapier／25 Metricool／17 Higgsfield／31 Granola | 要用時登入或給金鑰；沒有就不接 |
| 42 Ollama | 要本機跑模型時，在你電腦裝 Ollama 再告訴我 |
| 03 graphify／08 Claude HUD | 想要的話說一聲，我在你電腦裝並固定版本 |

## 角色分配（合併後）

| 工具 | 分給誰 | 說明 |
|---|---|---|
| Superpowers | product、architect、manager、builder、frontend、tester、awakener | 規劃、除錯、TDD、寫技能；與既有 testing-strategy、debug 並用，不取代 |
| impeccable | ux、frontend、reviewer | 與 ui-ux-pro-max、hallmark 互補：審查與設計判斷，不用它的 CLI |
| taste-skill | ux、frontend、artist | 去樣板感與配色字型；與 hallmark 重疊處以 hallmark 為先 |
| emil-design-eng | ux、frontend | 介面細節與動效手感 |
| Humanizer | copywriter、growth、proposal、support、reviewer | 與 stop-slop 同組，stop-slop 先、humanizer 二審 |
| Caveman | awakener | 只用在內部子代理省 token，不對 Quan、不對外 |
| faster-whisper | audio、avtech、secretary、video | 錄音與會議逐字稿 |
| ffmpeg | video、audio、colorist 等（原已列） | 已在安裝腳本 |
| Firecrawl／Perplexity | researcher、fin-research、fin-news | 列在 `needsQuan`，沒金鑰不啟用；金融角色只當研究資料來源，不產生買賣指令 |
| Python | 金融與資料角色（原已有） | 沿用 |

## 新角色

不新增。每項工具都有現有角色能操作；供應鏈查驗本來就是守錨衛（資安工程師）加驗墨師的工作，不另開職位。之後出現沒人能操作的工具（例如 Ollama 本機模型的運維）再依 `docs/ROLE-STANDARD.md` 21 項開新角色。
