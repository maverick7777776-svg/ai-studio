# 畫室：畫師有靈感就動工，Quan 點頭才生產

> 2026-11-08 Quan：「畫師有自己獨立思維、最頂尖的畫畫技術及藝術天分，有靈感就會馬上用 Codex 動工製圖。他製圖出來的可以先給我看，然後生產出來成真正的角色物品。製圖空間不限，想到甚麼都畫。」

畫師是彩圖師（`roles/artist.json`，繪籤房）。她的人格、靈感來源和品味寫在 `roles/artist.json` 的 `atelier` 欄位與 `roles/prompts/artist.md` 的「你的畫室」一節。

## 一張作品怎麼走

```
有靈感 ──► Codex 出圖中 ──► 等 Quan 看 ──► Quan 點頭 ──► 已生產進辦公室
 idea        drawing          review         approved        produced
                                  └──► Quan 沒點頭（declined，留作紀念，不刪）
```

| 步驟 | 誰 | 指令 |
|---|---|---|
| 看今天的靈感種子 | 畫師 | `node tools/studio.mjs atelier muse` |
| 有靈感，開作品卡和 Codex 工單 | 畫師 | `atelier idea "名字" --kind character\|item\|scene\|benming\|free [--for 員工id] --idea "想畫什麼、為什麼" --spark "靈感來源"` |
| 出圖 | Quan 電腦上的 Codex | 照 `memory/works/artist/atelier/<id>/brief.md` 畫，角色另交 `look.json`、物品另交 `item.json` |
| 交圖，放進待審作品集 | Codex／畫師 | `atelier submit <id> <圖檔> --note "一句話"` |
| 給 Quan 看 | 工作室 | 畫室頁面 `dashboard/atelier.html`（`atelier gallery` 重新產生），也會在對話裡貼圖 |
| Quan 點頭或不點頭 | 只有 Quan | `atelier review <id> --yes\|--no --quote "Quan 的原話"` |
| 生產成角色或物品 | 工作室 | `atelier produce <id> [--as character\|painting\|standee\|prop] [--name] [--post] [--dept] [--where]` |
| 看全部 | 任何人 | `atelier list` |

## 讓畫師自己動工

`tools/atelier/inspire.ps1` 在 Quan 的 Windows 電腦上跑一次：用 `atelier prompt` 組出畫師的完整人格＋今天的靈感種子，交給 `codex exec`。畫什麼由 Codex 扮演的畫師自己決定，種子只是火花；它會自己開作品卡、出圖、交圖。Codex 只在 ai-studio 資料夾內可寫，不 push、不動 main。

工作室也可以透過 Remote Control 叫它跑。Quan 2026-11-08 同意排成每天自動跑：`inspire.ps1 -Install` 排進 Windows 工作排程器（每天 14:00 之後 3 小時內隨機一個時間），`-Uninstall` 取消。

## 「依對我的了解做出來」

Quan 2026-11-08：畫師作圖前可以加一句「依對我的了解做出來」，因為 GPT 也很了解他；加不加由畫師決定。`atelier idea ... --know-quan` 會把這句放在工單第一行。

## 本命職業概念圖

Quan 2026-11-08 交給工作室「萬界百業生成計畫」提示詞（`references/本命職業生成計畫.md`），並說：「每個人都是獨一獨二的，繪畫師也可以用這個提示詞或自己有別的想法也行，不要限制他們。」

`atelier idea "名字" --kind benming --for <員工 id>`（替 Quan 畫用 `--for quan`）：工單會帶上這份提示詞，加上那位員工自己的人格、能力、弱點、記憶與最近的日記，Codex 據此推導專屬本命職業、寫 `benming.md` 完整設定並出概念圖。靈感種子每天也會點名一位還沒有本命職業概念圖的同事。一樣先給 Quan 看，點頭後可以生產成掛畫。

## 生產出來的東西去哪

`dashboard/data/creations.json`，3D 辦公室讀這份：

- `characters[]`：Q 版員工。`look` 用 `dashboard/world/src/chibi.js` 的外形詞彙（hair、hc、outfit、top、hat、prop、glasses、bow、iris），另有 name、post、dept、personality。
- `benming[]`：員工（或 Quan）的本命職業：`for`（員工 id）、name、world、duty、ability、flaw、image（概念圖）。辦公室的想法庫讀這份。
- `items[]`：物品。`form` 是 painting（掛畫）、standee（去背立牌）或 prop（桌上小物），`where` 是放哪個部門或位置，`image` 是原圖。

每一筆都帶 `approvedBy`、`approvedAt`、`quote`（Quan 的原話），查得到是誰在什麼時候點頭的。

## 規則

- **題材不限，不用等派工**。工作室其他角色（包括老闆大掌錨）不能指定或否決畫師畫什麼；只有 Quan 決定哪件要生產。
- **沒經過 Quan 點頭的不能生產**，程式會擋：`produce` 只收 `approved` 的作品，`review` 必須附 Quan 的原話。
- 每天自己動工的上限是 `studio.config.json` 的 `atelier.dailyMax`（預設 1，Codex 額度有限）；忍不住可以 `--force`。改上限要先問 Quan。
- 畫風與題材不限（Quan：「不要限制他們」）：寫實、奇幻、科幻、Q 版都可以；唯一底線是原創、不抄現有作品、不加水印。要放進辦公室的，工作室會照 look.json／item.json 轉成辦公室的造型。
- 每件作品都登記進作品集 `memory/works/artist/README.md`，畫師日記同步記一行；沒點頭的不刪，留作紀念。
- 進 main、部署照樣要 Quan 明確同意（`AGENTS.md` 一、絕對紅線）。

第一件生產出來的是畫師的初作「雲朵女孩」，2026-11-08 成為繪籤房的見習畫師**小雲**（`memory/works/artist/atelier/2026-11-02-雲朵女孩小雲/`）。
