# 全 bug 檢查修復批（2026-12-13）

逐模組巡檢：開放世界、角色思考感情、生命、金融、AI 伺服器、圖書館分類、健身、質感進化參數。
分支 `muse/open-world-gym-p0-20261213`（PR #114），未直接改 main。

## 找到並修復的 bug

### 資料
- plan.json NPC id 重複（tour-guide、acceptance-clerk 各兩筆）→ 第二崗位加 `-ai` 後綴，對話鎖定不再歧義。
- 14 位 NPC 座標落在所屬區域外（AI 伺服器 4 位 y=-21 在區外、藏經閣/主館多位）→ 夾回所屬區內並錯開重疊點。
- gym-config.json 缺 `virtual: true` 頂層標示 → 補上，驗證器改嚴格檢查。

### 核心引擎邊界（NaN/Infinity/null 不進引擎）
- moveBoss/dialogue/zone/settle/mileage/worldToMap/spatialAudio/roomSync/lighting：null 與 NaN 不再拋錯或產出 NaN。
- 角色：moodState/thinkLoop/characterLine/managerDispatch/emotionState/relationshipBond 對 null 角色/記憶/任務安全，拒絕理由不再出現 undefined。
- antiTemplateAudit 空清單誤判通過 → 改為不通過。
- 生命：season/activity NaN 月份、yearEndParty 空名單 winner undefined、lifeStage NaN 誤判離世、lifecycleTick 負年齡 → 全部夾制。
- 金融：負股數/零買價產出負動作 → 過濾不合法庫存、股數價格夾制。
- 存檔：循環參照爆棧、__proto__ 鍵、未來版本硬讀、備份槽被 null 浪費 → WeakSet 防循環、擋原型鍵、未來版本退備份、先過濾再輪替。
- 安全掃描漏 Bearer/JWT/secret 賦值 → 補三類偵測（只報類型不回傳秘密）。
- 無障礙 fontScale NaN、效能 fps NaN 誤判 high、retry 負次數/超上限 → 夾制，超上限標 giveUp。
- architectureAudit/validateWorldData 漏檢：區域/NPC/書目 id 重複、NPC 不在區內、紅橋自連/連不存在區、研究連結斷裂、區域尺寸不合法 → 補檢。
- classifyItem 標題含 Skill 的研究/原文被誤分技能區 → 顯式 kind 優先（絕密仍最優先）。
- aiServerTour ep=NaN 回空、缺欄位拋錯 → 預設第 1 站、欄位安全存取。
- 進化參數：NaN/字串/負數參數進引擎、easing 名稱不合法、觸控 <44 → resolveExperienceConfig 全數值夾制。
- velocity/spring/dialoguePresentation/adaptiveQualityV2/fatigue/audio/lighting/stateEvolution NaN 安全。
- 事件匯流排 emit('*') 萬用字元重複投遞、on 非函式 → 修復。

### 頁面/手機/無障礙
- open-world.html：WASD 劫持搜尋輸入框 → 可編輯元素不攔截；對話 aria-live 每幀重寫洗版 → 只在變化時更新；fetch 不查 ok；台北時間午夜 24 時；roundRect 舊瀏覽器崩潰 fallback；健身標籤座標寫死改依 gym 區；AI 伺服器跳轉點在區外修正；減動效導覽無反應改跳點+說明；音效 interval 不清理/AudioContext 未 resume；存檔 localStorage 拋錯未捕捉、讀檔座標未驗證、匯出 revoke 太早；疲勞/光影誤用本地時間改台北時間。
- open-world-bridge.js：書名/健身資料 innerHTML 未跳脫（XSS）→ escapeHtml；aria-expanded/aria-live 補齊；鍵盤攔截 textarea/select/contentEditable；dolls/role/body 缺失防護；fetch 查 ok；里程 NaN 安全；對話只在變化時更新。

## 測試
- 新增 4 項 bug 批回歸測試（邊界、金融/存檔/安全、資料完整性、分類/參數/事件）。
- `npm test`：144 通過、0 失敗、4 跳過（環境缺工具）。
- `npm run validate`：通過，角色 100、專案 4、流程 4。

## 缺口誠實標
- 畫面實拍：本環境無 Chromium/Playwright，未實拍，不宣稱畫面驗收通過。請 serve 後開 `open-world.html` 與 `office3d.html` 老闆操控實拍桌面/手機寬度。
- 手機真機 fps/觸控、即時 LLM 對話待後續。
