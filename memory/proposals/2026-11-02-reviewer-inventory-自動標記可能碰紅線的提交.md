<!-- proposal {"title":"INVENTORY 自動標記可能碰紅線的提交","author":"reviewer","authorName":"審查員","date":"2026-11-02","status":"awarded","rank":3} -->
# INVENTORY 自動標記可能碰紅線的提交

提案人：審查員　日期：2026-11-02

## 我看到的問題
真實公司、真實資料、GPT 圖這三類容易被當成一般補登，每次都靠人眼抓

## 我的想法
盤點時用關鍵字（公司代號、真實資料、GPT、待 Quan）自動替提交加上「要 Quan 確認」標籤

## 好處
核驗員和審查員不容易漏掉；交給老闆的待決清單會比較完整

## 代價與風險
在 tools/studio.mjs 的盤點步驟加一份規則表，大約半天

## 第一步
在 projects/wanxiang-stock-world/project.json 加一個 flagPatterns 欄位，先放四條規則
