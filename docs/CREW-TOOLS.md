# 大樓新角色的實際工具

這些工具給 PR #48 新增的大樓角色做日常工作用。全部免費、離線可跑，不用金鑰也不用付費服務。指令統一是 `node tools/studio.mjs crew <子指令>`，成果寫進 `memory/works/<角色>/`，並自動記進該角色的作品集（第一次標「🎖 初作」，同一天重跑會更新那一行，不會重複記）。

原則：只寫量得到、查得到的東西。沒量的溫度寫「未量（待核對）」，資料庫查不到的食材標「待核對」，不編數字。

| 角色 | 指令 | 做什麼 | 依據 | 成果 |
|---|---|---|---|---|
| 接舷人 mailclerk | `crew mail` | 掃 Quan 上傳的檔案，依檔頭判斷類型並登記。超過 3 天沒分送的會提醒；建檔以前就收到的舊件標「建檔前已收」 | 檔案魔術位元組 | `mailclerk/register.md`、`register.json` |
| 驗溫司 hygiene | `crew hygiene --fridge 4 --freezer -20 --hot 65 --rinse 82` | 每日衛生自主檢查表，溫度不合格時回傳錯誤碼 | 食品良好衛生規範準則（GHP）：冷藏 ≤ 7°C、冷凍 ≤ −18°C、熱藏 ≥ 60°C、餐具 80°C 2 分鐘或氯 200 ppm | `hygiene/checks/<日期>.md` |
| 衡食師 dietitian | `crew nutrition <菜譜 id 或 all>` | 依掌杓人的菜譜算每份熱量、蛋白質、脂肪、碳水和鈉 | 衛福部食藥署食品營養成分資料庫（政府資料開放授權，2,213 筆，存在 `dietitian/data/`）；比對不準的食材在 `match.json` 手動對照 | `dietitian/labels/<id>.md` |
| 磨音匠 audio | `crew loudness` | 量大樓播放清單每首的整合響度、真峰值和響度範圍，只量不改檔 | ffmpeg ebur128（ITU-R BS.1770），目標 −14 LUFS、峰值 ≤ −1 dBTP | `audio/loudness/<日期>.md` |
| 排班司 hr | `crew shifts --month 2026-11` | 排出 64 人的班別，檢查七休一，以及任何連續 7 天的工時是否超過 40 小時 | 勞動基準法（每日 8 小時、每週 40 小時、每月加班 46 小時上限、七休一） | `hr/shifts/<月>.md` |
| 守息師 nurse | `crew overwork --ot 50,40,30` | 依近幾個月的加班時數，判斷過勞風險是高、中或低 | 勞動部「異常工作負荷促發疾病預防指引」（100／80／45 小時門檻） | 終端輸出 |
| 防險人 safety | `crew risk <嚴重度 1–5> <可能性 1–5>` | 用風險矩陣打分，並給出該採取的行動 | 職安風險評估常用 5×5 矩陣（≥15 高、≥8 中） | 終端輸出 |
| 萃杯人 barista | `crew brew pour --cups 2` | 算手沖、義式或冷萃的粉量、水量、水溫、時間，並估計咖啡因 | 咖啡因是經驗估計值，會標出來；衛福部建議成人每日 300 毫克以下 | 終端輸出 |
| 揉糖人 pastry | `crew bake --formula "麵粉:100,奶油:60" --flour 200` | 依烘焙百分比換算各材料的公克數 | 業界通用烘焙百分比（麵粉 = 100%） | 終端輸出 |
| 掌火手 linecook | `crew scale <菜譜 id> --people 64` | 把菜譜放大成大鍋份量，調味料先少放，並附出餐溫度檢查欄 | 中心溫度 ≥ 75°C、熱藏 ≥ 60°C；調味料用 0.85 次方是廚房經驗值 | `linecook/batch/<id>-<人數>.md` |
| 養根人 gardener | `crew water` | 讀高雄即時天氣（`dashboard/weather.json`），決定屋頂花園今天要不要澆水 | 氣象署資料；有下雨就不澆 | `gardener/log/<日期>.md` |
| 索典人 librarian | `crew catalog` | 盤點研究資料、參考圖和文件，列成館藏目錄 | 檔案本身 | `librarian/catalog.md` |
| 懸卷師 curator | `crew exhibit --count 8` | 從大家的作品集挑出作品展清單，初作優先，每人最多 2 件；要給 Quan 看過才展出 | 各角色作品集 | `curator/exhibits/<日期>.md` |
| 試機匠 devicelab | `crew devices [頁面]` | 用 5 種螢幕尺寸開頁面，檢查橫向超出、小於 44 px 的按鈕、小於 12 px 的字和頁面錯誤，並附截圖 | Playwright（環境已內建） | `devicelab/runs/<日期>/report.md` |

## 還沒有專用工具的角色

留燈人、迎帆人、守倉人、淨盤人、點鮮人、拂塵人、引車人、連幕師、陪練客、張燈客、捕光人、染幀師、理座人、理宅人、授槳人。這些角色目前靠現有的工作室工具和 3D 大樓裡的行為運作。日後要補，照這份文件的格式加子指令。
