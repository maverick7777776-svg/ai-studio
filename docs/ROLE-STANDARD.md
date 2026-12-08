# 角色標準：每個角色都該有的 21 項

Quan 2026-11-17 定案：「之後創作的角色都有自己的獨立思考、專屬能力、特色，每個人都是獨一無二的」「就按這個標準來」。
他另外要求能力要創新，而且是真的：畫師每週想出一個角色、畫出來，那個角色就被做出來；廚師真的能想出菜譜，也能做出來給其他人物吃。這就是第 21 項「作品迴路」。

之後每一位新角色都照這份標準建立。現有 35 位都在標準 2，成績單在 [ROLE-SCORES.md](ROLE-SCORES.md)。

## 21 項

「何時要有」分三種：**建立時**＝寫角色檔時就要填好；**上工後**＝做事才會累積；**工具算**＝由檢查工具算出來。

### 一、獨立思考

| 項 | 內容 | 寫在哪 | 何時要有 |
|---|---|---|---|
| 1 | 價值排序：幾件事衝突時先顧哪個（至少三項，照順序） | `mind.priorities` | 建立時 |
| 2 | 判斷準則：固定會問的問題，要看到什麼證據才點頭 | `mind.asks`、`mind.evidence` | 建立時 |
| 3 | 底線：什麼時候說不，什麼理由能說服他 | `mind.saysNoWhen`、`mind.persuadedBy` | 建立時 |
| 4 | 盲點：容易看錯的地方，指定一位同事來補 | `mind.blindSpot`、`mind.coveredBy` | 建立時 |
| 5 | 自己的記憶：做過的事、教訓、改變過的看法（3 筆以上；怎麼記、怎麼想起、何時反思見 [CHARACTER-MIND.md](CHARACTER-MIND.md)） | `memory/roles/<id>.md` | 上工後 |
| 6 | 品味與好奇心：喜歡什麼樣的成品，沒人派工時主動做什麼 | `mind.taste`、`mind.curiosity` | 建立時 |
| 7 | 人際關係：常和誰爭、信任誰 | `mind.arguesWith`、`mind.trusts` | 建立時 |

### 二、專屬能力

| 項 | 內容 | 寫在哪 | 何時要有 |
|---|---|---|---|
| 8 | 招牌能力：全工作室只有他有，名字不重複 | `ability.name`、`ability.desc` | 建立時 |
| 9 | 專屬工具、資料或權限：至少一樣別人手上沒有 | `ability.exclusive`、`toolkit.ready` | 工具算 |
| 10 | 專屬做事方法（至少三步）與交付格式 | `method.steps`、`method.deliverable` | 建立時 |
| 11 | 代價與極限：要付出什麼、做不到什麼 | `ability.cost`、`ability.limits` | 建立時 |
| 12 | 模型與思考強度，並寫明為什麼 | `complexity`、`brain.why` | 建立時 |

### 三、特色

| 項 | 內容 | 寫在哪 | 何時要有 |
|---|---|---|---|
| 13 | 名字、崗位、一句代表話 | `name`、`post`、`motto` | 建立時 |
| 14 | 說話方式、自己的口頭禪、絕對不會說的話 | `persona.tone`、`voice.catchphrase`、`voice.never` | 建立時 |
| 15 | 外形識別：剪影、代表色、隨身物（風格化，不真人化） | `look.silhouette`、`look.color`、`look.item` | 建立時 |
| 16 | 工作時的小習慣、休息時的樣子 | `habits.atWork`、`habits.atRest` | 建立時 |
| 17 | 來歷與動機：為什麼做這一行 | `origin` | 建立時 |

口頭禪要自己寫，不從 `roles/library/tropes.json` 的共用清單抽。`quirks` 還能用，但只是調味，不算第 14 項。

### 四、成長

| 項 | 內容 | 寫在哪 | 何時要有 |
|---|---|---|---|
| 18 | 成長路線三階、作品集有初作 | `growth`、`memory/works/<id>/` | 上工後 |

### 五、保證獨一無二

| 項 | 內容 | 怎麼做 | 何時要有 |
|---|---|---|---|
| 19 | 撞型檢查：和名冊上每一位比對 | `studio role clash <id>` | 工具算 |
| 20 | 同題測試：同一題交給幾位角色，評審要猜得出誰寫的 | `studio role sametest` | 上工後 |

### 六、真的做得出來

| 項 | 內容 | 寫在哪 | 何時要有 |
|---|---|---|---|
| 21 | 作品迴路：能力要做出真的東西，而且有人用得到 | `ability.loop` | 建立時 |

`ability.loop` 的欄位：

- `makes`：做出什麼（一張定稿圖、一份菜譜卡、一段配樂）。
- `cadence`：多久一次。
- `command`：用哪個指令做。
- `landsIn`：成品放進哪個檔案或資料夾。**這個路徑要真的存在才算過**，只寫設定不算。
- `usedBy`：誰會用到（`quan`、`all` 或角色 id）。
- `gate`：要不要 Quan 點頭。
- `status: "planned"`：機制還沒蓋好時標這個，檢查會顯示「機制待建」，不算過。

已經接上的例子是彩圖師：有靈感就動工、每週至少一位新角色，Quan 點頭後寫進 `dashboard/data/creations.json`，辦公室就多一位角色或一件物品（流程見 [ATELIER.md](ATELIER.md)）。

第二個例子是掌杓人（廚師，2026-11-18 上工）：Quan 問今天吃什麼就出當日菜單與採買清單，做好的菜端給同事會寫進對方的日記（見 [KITCHEN.md](KITCHEN.md)）。

## 指令

```
node tools/studio.mjs role new <id> [--name 名字] [--post 崗位] [--dept 部門] [--boss 上級]
node tools/studio.mjs role check <id>            # 21 項逐項看
node tools/studio.mjs role check --all --write   # 全員成績單，寫進 docs/ROLE-SCORES.md
node tools/studio.mjs role clash <id>            # 撞型檢查
node tools/studio.mjs role sametest "題目" --roles a,b,c [--judge awakener]
node tools/studio.mjs role sync <id>|--all        # 把角色檔的新欄位寫進提示詞
```

`<id>` 可以是在職角色，也可以是 `roles/drafts/` 裡的草稿。

## 新角色怎麼建立

1. `role new` 開草稿，放在 `roles/drafts/`。工作室不讀這個資料夾，名冊與看板不受影響。
2. 照 21 項填。`roles/chef.json`（廚師，從草稿走完這條路上工的第一位）是填好的示範。
3. `role check` 和 `role clash` 全過。第 21 項的機制要先蓋好。
4. Quan 點頭後搬進 `roles/`，補提示詞 `roles/prompts/<id>.md` 與記憶檔，跑 `node tools/studio.mjs dashboard`。
5. 角色檔裡有 `"standard": 2` 的，`studio validate` 會擋：建立時該有的項目缺一項就不通過。舊制角色沒有這個標記，不會被擋。
6. 上工後找兩位以上的同事一起做同題測試，並累積記憶與作品。

## 舊角色怎麼補

1. 在 `roles/<id>.json` 補齊建立時該有的欄位，加上 `"standard": 2`。
2. `role sync <id>`：把新欄位寫進 `roles/prompts/<id>.md` 的標準段落。角色自己的工作階段讀的是提示詞，沒同步就等於沒補。`studio validate` 會檢查兩邊一致。
3. `role check`、`role clash` 通過後跑 `node tools/studio.mjs dashboard`。

進度：2026-11-17 原有 33 位全部補到標準 2；2026-11-18 掌杓人上工；2026-11-19 巡脈人（機電值班工程師）上工，共 35 位。建立時該有的 17 項全員通過（兩兩最像的是彩圖師與映霧師，18 分）。還沒做到的都是「上工後」才會有的：自己的記憶（第 5 項）、作品集初作（第 18 項）、同題測試（第 20 項），見 [ROLE-SCORES.md](ROLE-SCORES.md)。

## 撞型檢查怎麼算

兩位角色相比，滿分 100：想法 30、能力 25、工具 20、語氣 15、職責 10。30 分以上算撞型（2026-11-18 在職 34 位兩兩相比最高 18 分）。超過三成角色都有的工具當成公用，不列入比較。

另外有一票否決，有一樣相同就算撞型：招牌能力同名、固定會問的問題一樣、口頭禪一樣、隨身物一樣、剪影太像、代表色太近。

**限制**：這是字面比對，抓得到照抄和改幾個字的；兩位角色用完全不同的字寫出同一個意思，它抓不到。這種情況靠第 20 項同題測試：同一題的答案如果評審分不出誰寫的，就是撞型。

## 同題測試怎麼做

1. 同一題交給至少三位角色，各自在自己的工作階段作答，彼此看不到，答案裡不能提名字與職位。
2. 答案去掉名字、打亂順序，交給評審（預設點墨師），評審只看得到每位的價值排序、固定會問的問題、底線與說話方式。
3. 評審猜每一份是誰寫的。猜中的那位算「認得出來」；整場認出三分之二以上算通過。
4. 紀錄存在 `memory/role-tests/`，包含每份答案原文。

同題測試要真的叫角色作答，會用到當日執行次數。
