# Quan 的需求對照表

逐項對照 Quan 提過的需求與 repo 裡實際做到的地方，2026-11-01 查核。「依據」寫的是可以打開看的檔案或可以跑的指令。

| # | Quan 說的 | 做到了什麼 | 依據 |
|---|---|---|---|
| 1 | 不只連接專案，什麼項目都接 | 有 repo 的專案用 `studio register` 只連接、不搬檔；沒有 repo 的事（任務、研究、創作、營運）用 `studio take` 接，再用 `studio run task <id> --agents` 跑 | docs/COMPANY.md 第十節、`tools/studio.mjs`、測試「接任何項目：不需要 repo」 |
| 2 | 員工私底下有想法都可以做簡報 | 任何角色都能寫提案簡報（問題、想法、好處、代價、第一步）；`--agents` 時工作中想到的點子會自動變成提案 | `studio propose`、`memory/proposals/`、docs/COMPANY.md 第八節 |
| 3 | 每隔一段時間舉辦創意活動，有想法都能參加，獎勵制 | 每 7 天一屆創意大賽，所有新提案都參加；各角色在自己的工作階段投票，不能投自己；前三名拿積分和額外每日用量（真的提高上限） | `studio contest`、`studio.config.json` 的 `creative`、測試「創意大賽」 |
| 4 | 每個角色的決策與一舉一動都寫成筆記日記，各一本；公司決策另一本；上網查怎麼記筆記 | 每位角色一本 `memory/journals/<角色>/YYYY-MM.md`，公司一本 `memory/journals/company/`。採用三種方法：決策日誌（Farnam Street，在決定當下寫情境、選項、預期與信心，之後回顧）、時間戳工作日誌（Interstitial Journaling，每換一件事寫一筆）、Zettelkasten（定期把心得萃取到角色記憶） | `references/README.md` 第 5 節（含來源連結）、`studio reviews`、測試「日記：每個角色一本」 |
| 5 | 狀態可以有很多種：工作（摸魚、看劇、打遊戲、打盹）、等待（補眠、點心、飲料）、完成（交給上級、被退回修改好幾遍）、錯誤（挨罵、重做、回家反省），融合動漫漫畫職場的奇葩趣事 | 四種大狀態底下有 50 種小狀態，分成日常、摸魚、打盹、等名額、等簽核、被退回、過關、挨罵、回家反省。每筆有 `id`、`pose`（給 3D 辦公室）、漫畫效果。「被退回」是上級真的退回重做（最多 2 次）；「挨罵」會自動重做一次；「回家反省」會真的停止派工到隔天 | `docs/STATES.md`（自動產生）、`studio.config.json` 的 `moods`、測試「小狀態」「紀律」 |
| 6 | 動漫、漫畫中各公司角色的奇葩、有趣、奇怪、異類都可以融入 | 職場動漫典型庫 18 種（社畜過勞型、摸魚高手、天然呆新人、毒舌上司、笑臉黑心老闆、神祕前輩、永遠在開會的主管、咖啡成癮者等），每位角色 1 到 2 個當性格調味，會影響口頭禪與偏好的小狀態；只借典型，全部原創，不放任何作品的角色或名字 | `roles/library/README.md`、`roles/library/tropes.json`、提示詞的「性格調味」段 |
| 7 | 模型自行調整：複雜或日常用 Opus 5.5，簡單效率用 Sonnet 5.5，快答用 Haiku 5.5 | `complexity` 分 complex／routine／quick，對應 Opus 5.5／Sonnet 5.5／Haiku 5.5；流程步驟可以覆寫；關印司閘門用 Haiku、審下屬用 Opus | `studio.config.json` 的 `models`、docs/COMPANY.md 第九節、測試「依難度選模型」 |

## 視覺部分

小狀態的畫面（3D 辦公室裡的小人姿勢）由 3D 那串負責，它只要讀 `docs/STATES.md` 的資料格式：`roles[].state.mood.pose`。
