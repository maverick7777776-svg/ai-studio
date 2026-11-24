# 自動驗證報告 2026-11-24T14:20:04.085Z

嚴重 2・中 3・輕 1

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1588，mb=10.7，reqs=28，fps=1.1 |
| office-desktop | loadMs=85180，mb=2.49，reqs=32，calls=1284，tris=802202，geos=674，texs=69，meshes=7680，inst=19，lights=9，mats=1547，dpr=1，gfx=high，dolls=35，floors=12，heap=254，fps=0.3 |
| sim-desktop | ms=268，moved=13，total=35，stuck=[]，nan=[]，states={"off-work":21,"x-faint":1,"soul-leaving":1,"x-think":2,"peek-reaction":1,"sticky-notes":1,"stand-at-door":1,"hand-over":1,"box":2,"x-idea":1,"peek-boss":1,"energy-drink":1,"x-zen":1} |
| journey-desktop | loadMs=21584，mb=1.28，reqs=20，fps=0.4 |
| intro-phone | loadMs=5512，mb=10.7，reqs=28，fps=2 |
| office-phone | loadMs=60495，mb=2.49，reqs=32，calls=1324，tris=748102，geos=707，texs=72，meshes=7680，inst=19，lights=10，mats=1553，dpr=2，gfx=mid，dolls=35，floors=12，heap=269，fps=0.3 |
| sim-phone | ms=291，moved=13，total=35，stuck=[]，nan=[]，states={"off-work":22,"soul-leaving":2,"pineapple-cake":2,"highest-praise":1,"x-idea":1,"sweat":1,"coffee-first":1,"stamp-fist":1,"x-shock":1,"box":1,"pantry-gossip":1,"anime-chat":1} |

## 問題

- **嚴重**｜大樓夜晚 phone｜主控台錯誤：載入逾時：page.goto: Target page, context or browser has been closed
Call log:
[2m  - navigating to "http://127.0.0.1:35071/offic
- **嚴重**｜大樓夜晚 phone｜主控台錯誤：3D 場景 240 秒內沒有啟動
- **中**｜大樓 desktop｜draw calls 1284 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1324 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜夜航 phone｜頁面在量幀數時關閉：browser.newContext: Target page, context or browser has been closed（雲端 swiftshader，待真機確認）
- **輕**｜截圖｜office-phone-night.jpg 截圖逾時（雲端沒 GPU 太慢）