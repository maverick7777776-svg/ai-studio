# 角色對照表

100 位角色，行主陽台加六個部門（含漂價廳＝金融操盤室）。完整名冊與篩選理由見 [ROSTER.md](ROSTER.md)；關印司的完整角色卡見 [cards/gatekeeper.md](cards/gatekeeper.md)。

每個角色的真實職能與工具箱寫在 `roles/<id>.json` 的 `toolkit`，總表見 [docs/TOOLS-GAP.md](../docs/TOOLS-GAP.md)。每個角色三份檔案：設定 `roles/<id>.json`、提示詞 `roles/prompts/<id>.md`、記憶 `memory/roles/<id>.md`；人事檔在 `memory/hr/ledger/<id>.json`。舊 id 保留不改，舊流程與紀錄照樣能用。

新角色一律照 [docs/ROLE-STANDARD.md](../docs/ROLE-STANDARD.md) 的 21 項建立（草稿放 `roles/drafts/`，`node tools/studio.mjs role check <id>` 全過才上工）；現有角色的成績單在 [docs/ROLE-SCORES.md](../docs/ROLE-SCORES.md)。

## 行主陽台

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| boss | 大掌錨（主管） | 老闆 | claude-code | complex | Quan（幕後決策者） |
| secretary | 掌屜書記 | 秘書 | claude-code | routine | boss |
| awakener | 點墨師 | 工作室管理 | claude-code | complex | boss |
| chef | 掌杓人 | 廚師 | claude-code | routine | boss |
| facility | 巡脈人 | 機電值班工程師 | claude-code | routine | boss |
| guard | 留燈人 | 大樓管理員（保全），1F 接待大廳 | claude-code | routine | boss |
| mailclerk | 接舷人 | 收發員，B1 收發室 | claude-code | routine | boss（日常聽 secretary） |
| cleaner | 拂塵人 | 清潔員，全樓巡迴 | claude-code | routine | boss（日常聽 facility） |
| gardener | 養根人 | 園藝師，RF 屋頂花園 | claude-code | routine | boss（日常聽 facility） |
| instructor | 授槳人 | AI 講師，2F AI 學習教室 | claude-code | standard | boss（日常聽 awakener） |
| barista | 萃杯人 | 咖啡師，6F 咖啡吧 | claude-code | routine | boss（日常聽 chef） |
| souschef | 點鮮人 | 副主廚（驗收與備料），9F | claude-code | routine | boss（日常聽 chef） |
| hygiene | 驗溫司 | 食品衛生管理員，9F | claude-code | standard | boss |
| dietitian | 衡食師 | 營養師，9F 員工餐廳 | claude-code | standard | boss |
| receptionist | 迎帆人 | 櫃台接待，1F 接待大廳櫃台（日班） | claude-code | routine | boss（日常聽 secretary） |
| parking | 引車人 | 停車場管理員，B1 停車場 | claude-code | routine | boss（日常聽 facility） |
| storekeeper | 守倉人 | 倉管，B1 物流備品室 | claude-code | routine | boss（日常聽 facility） |
| avtech | 連幕師 | 會議室視聽技術員，2F 會議室 | claude-code | routine | boss（日常聽 secretary） |
| ta | 陪練客 | 實作助教，2F AI 實作教室 | claude-code | routine | boss（日常聽 instructor） |
| community | 理座人 | 共享空間經理，6F 開放座位與交誼區 | claude-code | routine | boss（日常聽 manager） |
| nurse | 守息師 | 職場護理師，8F 休憩區（健康服務室） | claude-code | standard | boss |
| hr | 排班司 | 人力資源專員，7F 彈性辦公區 | claude-code | routine | boss |
| safety | 防險人 | 職業安全衛生管理員，7F 擴充預留區（職安室） | claude-code | standard | boss |
| pastry | 揉糖人 | 甜點師，9F 備料區（烘焙角） | claude-code | routine | boss（日常聽 chef） |
| linecook | 掌火手 | 熱廚廚師（大量烹調），9F 熱廚區 | claude-code | routine | boss（日常聽 chef） |
| steward | 淨盤人 | 洗滌與器具管理員，9F 洗滌區 | claude-code | routine | boss（日常聽 chef） |
| housekeeper | 理宅人 | 居家管家，8F 家庭餐飲與靜修書房 | claude-code | routine | boss |

## 引航室

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| manager | 引航令（主管） | 專案經理 | claude-code | complex | boss |
| product | 問霧人 | 產品經理 | claude-code | complex | manager |
| proposal | 說契使 | 提案顧問 | claude-code | routine | manager |
| support | 關口守 | 客服 | claude-code | routine | manager |

## 墨工房

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| architect | 繪界師（主管） | 架構師 | claude-code | complex | boss |
| frontend | 展圖匠 | 前端工程師 | claude-code | complex | architect |
| builder | 鑄樁匠 | 後端工程師 | claude-code | complex | architect |

## 驗圖檯

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| gatekeeper | 關印司（主管） | 守門員 | claude-code | quick（審下屬用 complex） | boss |
| inventory | 點屜師 | 盤點員 | claude-code | routine | gatekeeper |
| verifier | 對跡師 | 核驗員 | claude-code | complex | gatekeeper |
| tester | 踩霧匠 | 測試員 | claude-code | routine | gatekeeper |
| reviewer | 驗墨師 | 審查員 | claude-code | complex | gatekeeper |
| legal | 刻契人 | 合約與法遵 | claude-code | complex | gatekeeper |
| devicelab | 試機匠 | 裝置相容性測試工程師，4F 測試實驗室（裝置牆） | claude-code | routine | gatekeeper |

## 繪籤房

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| ux | 量步師（主管） | 體驗設計師 | claude-code | complex | boss |
| artist | 彩圖師 | 視覺設計師 | claude-code | complex | ux |
| copywriter | 題籤人 | 文案 | claude-code | routine | ux |
| composer | 聽霧師 | 音樂創作師 | claude-code | routine | ux |
| growth | 插旗人 | 成長行銷 | claude-code | routine | ux |
| curator | 懸卷師 | 策展人，1F 作品展示牆 | claude-code | routine | ux |
| audio | 磨音匠 | 錄音與混音工程師，5F 錄音室 | claude-code | routine | ux |
| eventplanner | 張燈客 | 活動企劃，1F 活動舞台 | claude-code | routine | ux |
| photographer | 捕光人 | 攝影師，5F 內容創作工作室（綠幕） | claude-code | routine | ux |
| colorist | 染幀師 | 剪輯調色師，5F 後製剪輯室 | claude-code | routine | ux |

## 契檯

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| analyst | 數漂人（主管） | 資料分析師 | claude-code | complex | boss |
| researcher | 遠鏡客 | 研究員 | claude-code | complex | analyst |
| librarian | 索典人 | 研究圖書館員，3F 投資研究圖書館 | claude-code | routine | analyst |
| finance | 秤契師 | 財務分析師 | claude-code | routine | analyst |

## 金融辦公室（獨立部門，不屬於萬象股界）

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| fin-chief | 觀漂令（主管） | 金融辦公室主任 | claude-code | complex | boss |
| fin-research | 點島客 | 股票研究員 | claude-code | complex | fin-chief |
| fin-model | 秤島匠 | 估值建模師 | claude-code | complex | fin-chief |

用法：`node tools/studio.mjs stock 2330 --agents`（給股票名稱或代號，整理成完整研究卷宗）。完整說明見 [docs/FINANCE-OFFICE.md](../docs/FINANCE-OFFICE.md)。

## 原建置員、美術員怎麼對應

- **建置員 → 鑄樁匠**（id 仍是 `builder`，墨工房，Claude Code）。它是工作室主要的動手執行者：後端、建置、指令、資料；前端畫面交給展圖匠，架構決定由繪界師拍板。
- **美術員 → 彩圖師**（id 仍是 `artist`，繪籤房，Claude Code）。由 Claude 主持（寫工單、管品牌與授權），正式圖優先交給 Quan 電腦上的 Codex 出圖（他的 ChatGPT Plus 已含 Codex，不另外付費），Codex 不在線時用 Figma 生圖；體驗與版面由量步師決定。步驟見 docs/TOOLS-GAP.md。

## 三條工作規則（每份提示詞都有）

1. **先各自寫，再看別人。** 形成結論前看不到 `mind.blindTo` 裡角色的結論。
2. **異議要留紀錄。** 異議原文寫進紀錄與看板，關印司蓋印前必須看過。
3. **誰裁決。** 部門內由部門主管裁決；跨部門由大掌錨裁決；要出霧關（推 main、部署、刪除、付費、交付、合約）由 Quan 決定。查詢：`node tools/studio.mjs arbiter <角色A> <角色B> [--action deploy]`。
