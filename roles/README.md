# 角色對照表

27 位角色，老闆直屬加六個部門（含獨立的金融辦公室）。完整名冊與篩選理由見 [ROSTER.md](ROSTER.md)；千渠閘印師的完整角色卡見 [cards/gatekeeper.md](cards/gatekeeper.md)。

每個角色的真實職能與工具箱寫在 `roles/<id>.json` 的 `toolkit`，總表見 [docs/TOOLS-GAP.md](../docs/TOOLS-GAP.md)。每個角色三份檔案：設定 `roles/<id>.json`、提示詞 `roles/prompts/<id>.md`、記憶 `memory/roles/<id>.md`；人事檔在 `memory/hr/ledger/<id>.json`。舊 id 保留不改，舊流程與紀錄照樣能用。

## 老闆直屬

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| boss | 城舵公（主管） | 老闆 | claude-code | complex | Quan（幕後決策者） |
| secretary | 掌燈書記 | 秘書 | claude-code | routine | boss |
| awakener | 點靈師 | 工作室管理 | claude-code | complex | boss |

## 專案部

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| manager | 排舟令官（主管） | 專案經理 | claude-code | complex | boss |
| product | 問舟人 | 產品經理 | claude-code | complex | manager |
| proposal | 迎港使 | 提案顧問 | claude-code | routine | manager |
| support | 渡口守 | 客服 | claude-code | routine | manager |

## 研發部

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| architect | 渠圖師（主管） | 架構師 | claude-code | complex | boss |
| frontend | 帆面匠 | 前端工程師 | claude-code | complex | architect |
| builder | 龍骨匠 | 後端工程師 | claude-code | complex | architect |

## 品質部

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| gatekeeper | 千渠閘印師（主管） | 守門員 | claude-code | quick（審下屬用 complex） | boss |
| inventory | 點艙師 | 盤點員 | claude-code | routine | gatekeeper |
| verifier | 照艙鏡師 | 核驗員 | claude-code | complex | gatekeeper |
| tester | 試水匠 | 測試員 | claude-code | routine | gatekeeper |
| reviewer | 驗木師 | 審查員 | claude-code | complex | gatekeeper |
| legal | 契紋師 | 合約與法遵 | claude-code | complex | gatekeeper |

## 設計內容部

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| ux | 描舷師（主管） | 體驗設計師 | claude-code | complex | boss |
| artist | 紙紋師 | 視覺設計師 | claude-code | complex | ux |
| copywriter | 吟籤人 | 文案 | claude-code | routine | ux |
| composer | 潮音師 | 音樂創作師 | claude-code | routine | ux |
| growth | 放燈人 | 成長行銷 | claude-code | routine | ux |

## 帳與情報部

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| analyst | 數浪人（主管） | 資料分析師 | claude-code | complex | boss |
| researcher | 遠望塔哨 | 研究員 | claude-code | complex | analyst |
| finance | 秤銀師 | 財務分析師 | claude-code | routine | analyst |

## 金融辦公室（獨立部門，不屬於萬象股界）

| id | 本命職業 | 崗位 | 引擎 | 模型難度 | 上級 |
|---|---|---|---|---|---|
| fin-chief | 觀潮令（主管） | 金融辦公室主任 | claude-code | complex | boss |
| fin-research | 點星客 | 股票研究員 | claude-code | complex | fin-chief |
| fin-model | 度量匠 | 估值建模師 | claude-code | complex | fin-chief |

用法：`node tools/studio.mjs stock 2330 --agents`（給股票名稱或代號，整理成完整研究卷宗）。完整說明見 [docs/FINANCE-OFFICE.md](../docs/FINANCE-OFFICE.md)。

## 原建置員、美術員怎麼對應

- **建置員 → 龍骨匠**（id 仍是 `builder`，研發部，Claude Code）。它是工作室主要的動手執行者：後端、建置、指令、資料；前端畫面交給帆面匠，架構決定由渠圖師拍板。
- **美術員 → 紙紋師**（id 仍是 `artist`，設計內容部，Claude Code）。由 Claude 主持（寫工單、管品牌與授權），正式圖優先交給 Quan 電腦上的 Codex 出圖（他的 ChatGPT Plus 已含 Codex，不另外付費），Codex 不在線時用 Figma 生圖；體驗與版面由描舷師決定。步驟見 docs/TOOLS-GAP.md。

## 三條工作規則（每份提示詞都有）

1. **先各自寫，再看別人。** 形成結論前看不到 `mind.blindTo` 裡角色的結論。
2. **異議要留紀錄。** 異議原文寫進紀錄與看板，千渠閘印師蓋印前必須看過。
3. **誰裁決。** 部門內由部門主管裁決；跨部門由城舵公裁決；要進主河（推 main、部署、刪除、付費、交付、合約）由 Quan 決定。查詢：`node tools/studio.mjs arbiter <角色A> <角色B> [--action deploy]`。
