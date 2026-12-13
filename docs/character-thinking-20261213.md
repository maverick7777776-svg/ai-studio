# 角色思考批（2026-12-13）

使用者：角色很 AI、沒有自己思考能力。
改法：100 位每位個性、缺點、習慣、口頭禪、語氣不重複（原缺點/盲點/品味/好奇/休息習慣各 34 位撞模板、絕不說/拒絕理由各 26 位撞，已逐位改寫清零）；記憶日記接續上次；思考迴圈看狀況→依個性技能想兩三種做法→選一做完→寫日記學習；關係（信任/吵架/互補）、心情忙累、會拒絕說理由；主管依技能決策派工，員工提方案、不同意說理由、卡住查圖書館或找信任的人；防模板重複率驗收（任一欄位重複率 <5%）。全自動，不等指令。
實作：dashboard/world/world-core.mjs（thinkLoop/characterLine/moodState/managerDispatch/antiTemplateAudit/repetitionRate）、dashboard/world/character-minds.json（100 位索引）。
