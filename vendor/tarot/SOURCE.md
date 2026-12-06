# tarot 塔羅技能（來源說明）

- 來源：`daman-ovo-0404/tarot-skill`
- 版本：commit `b69652426f5bcfd37a9294a1c962c0c0b23647a9`（2026-11-24 收錄）
- 授權：MIT（見同資料夾 LICENSE），免費可用、可改、可放進 repo。原檔未改動（coverage/ 覆蓋率報告沒收）。
- 內容：SKILL.md（流程、解讀方法、輸出格式）、references/ 四份牌義與牌陣文件、scripts/draw.py（抽牌）、tests/。

## 安全檢查（2026-11-24 靜態審查，沒有執行外部下載的程式）

- draw.py 只用 Python 標準函式庫（argparse、hashlib、json、os、random、time、datetime）。沒有網路連線、沒有寫檔、沒有子程序、沒有遙測。
- 全 repo 搜過 http、socket、subprocess、eval、exec、telemetry，無任何命中。
- 實測 `python3 -I scripts/draw.py --spread three` 能正常輸出 JSON。

## 已知落差，使用前要知道

1. README 寫「78 張完整牌義、cards.md 約 1100 行」，實際 `references/cards.md` 只有約 500 位元組的「牌義紀律」摘要，沒有逐張牌義。逐張解讀靠模型本身的塔羅知識，不要當成有完整牌庫。
2. SKILL.md 把抽牌指令寫死成 `/Users/umu/.agents/skills/tarot/scripts/draw.py`，在工作室要改成 `vendor/tarot/scripts/draw.py`（相對 repo 根目錄）。
3. draw.py 輸出的牌名、位置名是簡體（愚者、权杖六、过去）。給 Quan 的成品要轉成繁體，並用台灣慣用名：宝剑→寶劍、权杖→權杖、圣杯→聖杯、星币→星幣。
4. 安全邊界寫的是中國大陸心理援助熱線 400-161-9995，**在台灣不適用**。工作室改用：安心專線 1925（24 小時）、生命線 1995、張老師 1980；緊急情況打 119 或 110。明確自傷表達時暫停占卜，只做陪伴與轉介。
5. 「真隨機」其實是密碼學隨機數（os.urandom）產生種子，再用 Python 的 random 抽牌；同一組 seed 加 time_factor 可重現，用途是占卜娛樂與反思，不是安全用途。

## 給哪些角色用

| 角色 | 什麼時候用 |
|---|---|
| 問霧人（product） | 需求訪談、專案回顧、Quan 想不清楚時，當成「提問鏡子」：用牌面逼出更好的問題，不當預測 |
| 彩圖師（artist） | 找創意靈感、世界觀與角色設定的象徵語彙、牌面插畫構想（只借象徵意義，不抄既有牌組圖） |

## 工作室紅線（套在原技能之上）

- 只做自我觀察與創意啟發。不預測股價，不給買賣建議；金融辦公室（漂價廳）的角色不使用，投顧法紅線優先。
- 不做醫療、法律、重大人生決定的建議。
- 結論一律附「牌顯示的是當下能量，選擇權在你」，且必須列出 seed 與 time_factor。
