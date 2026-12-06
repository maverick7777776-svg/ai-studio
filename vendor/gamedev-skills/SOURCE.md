# gamedev-skills 精選六個技能（來源說明）

- 來源：`gamedev-skills/awesome-gamedev-agent-skills`（Abhishek Barali 等），2026-12-05 每日外部成果整合帶回（GitHub 約 1.3 萬星）
- 版本：commit `523eb36dee00ab9c4c1d7a5eff1406e49ea5bc10`（2026-12-04）
- 授權：Apache-2.0（LICENSE、NOTICE 照原樣保留）。NOTICE 說明全部內容是作者依官方文件原創撰寫。
- 收錄範圍：79 個技能裡只挑跟工作室有關的 6 個，全是 Markdown（SKILL.md＋references/），沒有程式、沒有網路連線。原檔未改動。

| 技能 | 用在哪裡 | 給誰 |
|------|---------|------|
| threejs-scene-setup | 餘裕之境大樓場景結構、渲染器、resize、記憶體釋放 | 展圖匠 |
| threejs-materials-lighting | PBR 材質、燈光、陰影、色調映射，寫實升級直接用 | 展圖匠、調色的染幀師參考 |
| threejs-gltf-loading | 載入模型、動畫混合、壓縮格式 | 展圖匠 |
| camera-systems | 跟拍、取景、鏡頭平滑與碰撞（配 `docs/CAMERA-MOVES.md` 的運鏡） | 展圖匠、映霧師 |
| ai-behavior-trees-utility-ai | 行為樹＋效用評分：角色依自己的需求打分選行動，不寫死 | 點墨師（角色設計）、展圖匠 |
| performance-optimization | 效能分析、預算、手機分級畫質 | 展圖匠、試機匠 |

## 工作室注意

- 範例多是 C# 或通用寫法，照原理改成 JavaScript；大樓規則仍以 `docs/YUYU-FRAMEWORK.md` 為準。
- 效能技能只拿來「分級畫質、實例化」，不拿來降質（Quan 2026-11-11 最高指示）。
- 效用評分正好對上 Quan「角色行為不要寫死，由各自獨立思維決定」：每位角色依自己的性格權重打分。
