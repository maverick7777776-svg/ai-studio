# 驗收指令與判讀

[回總報告](README.md) · [逐器材](acceptance.md) · [量測](performance.md) · [來源](sources.md)

## 本機結果

在獨立工作樹重跑 [.github/workflows/test.yml](../../.github/workflows/test.yml) 的建置、檢查及單元測試步驟。Linux x86_64，Node 22.24.0，Chromium 156，Playwright 1.62.1，Three.js 0.180.0。這一頁記錄本機驗證，GitHub Actions 狀態應以遠端實際執行紀錄為準。

|檢查|結果|邊界|
|---|---|---|
|npm ci、build、lint、typecheck|通過|ESLint 與 TypeScript checkJs 覆蓋工作室變更範圍，非全庫 JS 改寫|
|validate、npm test、verify --offline|通過|100 角色、4 專案、4 流程。完整套件 193 項通過、0 失敗、0 跳過。離線驗證跳過外部專案盤點|
|office:prove、variants、navigation、roster|通過|重新產生的證書、走道、名冊和比例無差異。只有指定代理範圍|
|library/build --check --no-thumbs、skills.sha256|通過|逐冊欄位和私人持倉資料檢查，94 份原有技能檔 SHA-256|
|office-browser、office-regressions、audit、bridge|通過|走完任務、查書、MOCK 問答及教練課程，驗證主流程無未處理例外及 console error。正式工作室另測無金鑰|
|--rig、--frames、--zones、office:clearance|通過|152 張三維、76 張雙人圖、24 處設施。核對幀序與三維截圖雜湊|
|audio、profile|量測完成|224 筆音場資料。16 項場景 p95 均未達 16.7 ms|
|人工複查|見[各輪紀錄](README.md)|視覺核對含對照拼圖和選定圖特寫，聲音回聽限匯出片段，沒有宣稱所有幀的所有像素都無穿模|

第一次缺 detect-secrets、opencc、duckdb 和瀏覽器工具。補裝後另發現舊截圖測試只檢查 /opt/pw-browsers 且 file URL 被本機 Chromium 政策拒絕。讓 shot.mjs 接受與工具櫃一致的 CHROME_PATH，測試對同一份畫出視窗的選單改用獨立的本機 HTTP fixture。保留 PNG、角色紀錄與越界異議的斷言。修正測試註冊間的非同步載入造成的暫存目錄過早清除。單跑和全套都實際通過。缺選用套件的環境仍會清楚列出跳過項目。

## 從乾淨功能分支複驗

操作會重建索引與狀態文件，建議使用獨立 checkout，勿將自動重寫的無關盤點檔混入提交。腳本預設 Chromium 位於 /usr/bin/chromium，可用 CHROME_BIN 指定；原有工具櫃用 CHROME_PATH 和 npm 全域 Playwright。以下以暫存目錄隔離選用工具。

```sh
set -e
qa=$(mktemp -d)
python3 -m venv "$qa/qa-venv"
export PATH="$qa/qa-venv/bin:$PATH"
export NPM_CONFIG_PREFIX="$qa/qa-npm"
export npm_config_prefix="$NPM_CONFIG_PREFIX"
export CHROME_BIN=/usr/bin/chromium CHROME_PATH=/usr/bin/chromium
python3 -m pip install opencc==1.4.2 detect-secrets==1.5.0 duckdb==2.0.1
npm install -g playwright@1.62.1
npm ci
npm run build
npm run lint
npm run typecheck
npm run office:prove
node tools/astra/variants.mjs
node tools/astra/navigation.mjs
node tools/astra/roster.mjs
npm run office:clearance
git diff --exit-code -- docs/astra63/continuous.json docs/astra63/routes.json docs/astra63/variants.json docs/astra63/looks.json docs/astra63/roster.md projects/astra63/evidence/clearance.json
sha256sum --quiet -c docs/astra63/skills.sha256
npm run validate
npm test
node tools/library/build.mjs --check --no-thumbs
npm run verify -- --offline
```

## 瀏覽器與音場

另開一個終端執行 `node tools/astra/preview.mjs`。此服務只綁 127.0.0.1:4321，永遠回傳帶 MOCK 標記的測試資料。使用新的證據路徑可保留隨附的各輪基準。依序跑，避免同時開多個瀏覽器影響量測。

```sh
set -e
export OFFICE_EVIDENCE=$(mktemp -d)
node tools/astra/office-browser.mjs --rig
npm run office:clearance
node tools/astra/office-browser.mjs --frames
node tools/astra/office-browser.mjs
node tools/astra/office-regressions.mjs
node tools/astra/audit.mjs
node tools/astra/office-browser.mjs --zones
node tools/astra/audio.mjs
node tools/astra/profile.mjs measured
```

正式伺服器無金鑰測試另需既有 QuantDesk 在本機提供 TW-SYN- 合成快照。以 `STUDIO_QUANTDESK_ORIGIN=http://127.0.0.1:3107 node tools/studio.mjs serve --port 4327` 啟動工作室，第二個終端執行 `OFFICE_ORIGIN=http://127.0.0.1:4327 node tools/astra/bridge.mjs`。無此金融服務時，離線與 MOCK 測試仍可獨立執行。未用模型憑證，沒有 live 問答證據。

[測試實拍](../../projects/astra63/evidence) 包含 415 張 JPEG、2 段 WAV 與 14 份 JSON，含優化前後及中途批次。每次重新截圖都應重跑 clearance 產生對應雜湊。檔案因時鐘、動作時點和硬體不同，新的圖片雜湊不必等於本批。
