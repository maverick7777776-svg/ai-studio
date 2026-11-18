# 廚房：掌杓人真的會出菜

Quan 2026-11-17：「廚師是真的能幫我想出菜譜，也能做出來給其它人物吃」。這是[角色標準](ROLE-STANDARD.md)第 21 項「作品迴路」的第二個實例（第一個是畫室）。

掌杓人 2026-11-18 經 Quan 同意正式上工（`roles/chef.json`），座位在主屋客廳・餐廳的廚房中島。

## Quan 怎麼用

```
node tools/studio.mjs kitchen menu --people 2 --minutes 20 --have 蛋,番茄 --tired
```

會回一份當日菜單：一道主食加一道配菜或湯、要買的東西（扣掉你說家裡有的）、每道菜的完整菜譜卡。規則：

- 時間：每道菜不超過你給的分鐘數。兩道可以同時做。
- `--tired`：只挑一個鍋、步驟少的。
- 當季的菜優先，手邊有的食材優先。
- 忌口簿裡你不吃的東西，整道菜跳過，並告訴你跳過了哪道、為什麼。

其他指令：

```
node tools/studio.mjs kitchen list                      # 菜譜簿全部
node tools/studio.mjs kitchen card tomato-egg-rice --people 4   # 單張菜譜卡，份量照人數換算
node tools/studio.mjs kitchen avoid quan --add 香菜,花生        # 記下你不吃什麼
node tools/studio.mjs kitchen invent --have 南瓜 --wish 想喝湯   # 請掌杓人想一道新菜
node tools/studio.mjs kitchen serve tomato-egg-rice --to tester,reviewer   # 端給同事
node tools/studio.mjs kitchen check                     # 重新檢查整本菜譜簿
```

## 什麼叫「真的做得出來」

每道菜進菜譜簿之前都要過檢查（`validateRecipe`），沒過就不收：

- 每樣材料有公克數；步驟有分鐘數與火候。
- 不准寫適量、少許、依個人口味。
- 材料表裡的每一樣都要在步驟裡用到。
- 至少一樣材料有替換食材；要寫鍋具，要寫「怎樣算做好」。

掌杓人想的新菜（`invent`）另外多兩關：不能用到吃的人忌口的東西，不能超過時間上限。沒過就退回。

## 端給同事吃

`kitchen serve` 做的事：

- 一道菜做幾份就只有幾個人吃得到，沒排到的記原因。
- 忌口的人不給，記原因。
- 吃到的人，自己的日記多一行（吃了什麼、吃完的狀態）；掌杓人的日記也記一行。
- 紀錄存在 `memory/works/chef/served.json`，當天的同步到 `dashboard/data/kitchen.json`。

## 資料放哪

| 東西 | 位置 |
|---|---|
| 菜譜簿 | `memory/works/chef/recipes/*.json` |
| 當日菜單 | `memory/works/chef/menu/<日期>.md` |
| 忌口簿 | `memory/works/chef/avoid.json` |
| 當季食材曆 | `memory/works/chef/pantry/seasonal.json` |
| 端菜紀錄 | `memory/works/chef/served.json` |
| 給辦公室讀的 | `dashboard/data/kitchen.json` |

## 還沒做到的

- 開張的十道菜是照一般家常做法寫的，過了格式檢查，但還沒有人實際照著做過。第一次做請回報份量或時間哪裡不對。
- 當季食材曆是依一般產季整理，還沒逐項對農業部資料核對（檔案裡標了待核對）。
- 忌口簿裡 Quan 那一格是空的，要他自己說。
- 沒有營養成分資料，所以不報熱量，也不做任何醫療飲食建議。
- `invent` 要叫掌杓人自己的工作階段，只用假的回覆測過流程，還沒有真的想過新菜。
- 辦公室畫面還沒接 `dashboard/data/kitchen.json`。廚房場景要等 GPT 的 2D 美術圖才能開工。
