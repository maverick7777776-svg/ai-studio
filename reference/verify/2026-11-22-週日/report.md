# 自動驗證報告 2026-11-22T01:22:58.320Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1225，mb=8.84，reqs=28，fps=1.2 |
| office-desktop | loadMs=45404，mb=1.94，reqs=22，calls=1331，tris=833192，geos=696，texs=71，meshes=7420，inst=29，lights=9，mats=1351，dpr=1，gfx=high，dolls=35，floors=12，heap=212，fps=0.4 |
| sim-desktop | ms=574，moved=25，total=35，stuck=[]，nan=[]，states={"meeting-room":1,"boba":2,"x-bsod":2,"pineapple-cake":2,"x-angry":1,"box":2,"highest-praise":1,"x-meeting":1,"pantry-gossip":1,"x-vanish":1,"nap-drool":1,"go-home":1,"pushed-back":1,"focus":1,"x-patrol":2,"angel-devil":1,"energy-drink":1,"stand-at-door":2,"snot-bubble":1,"oden":1,"instant-noodles":1,"anime-chat":1,"menacing":1,"whiteboard":1,"x-chuuni":1,"sticky-notes":1,"soul-leaving":2,"onigiri":1} |
| journey-desktop | loadMs=20964，mb=1.28，reqs=20，fps=0.4 |
| intro-phone | loadMs=5310，mb=8.84，reqs=28，fps=2 |
| office-phone | loadMs=41537，mb=1.94，reqs=22，calls=1361，tris=783378，geos=723，texs=75，meshes=7359，inst=14，lights=9，mats=1323，dpr=2，gfx=mid，dolls=35，floors=12，heap=225，fps=0.3 |
| sim-phone | ms=916，moved=29，total=35，stuck=["秤契師"]，nan=[]，states={"onigiri":1,"x-think":5,"focus":1,"x-idea":5,"whiteboard":1,"x-patrol":1,"mobile-game":1,"sparkle":1,"x-vanish":1,"boba":1,"instant-noodles":1,"x-printer":1,"glasses-glint":2,"stamp-fist":3,"chant":1,"coffee-first":1,"energy-drink":1,"pantry-gossip":1,"go-home":3,"peek-boss":1,"x-airhead":1,"spiral-eyes":1} |
| journey-phone | loadMs=18583，mb=1.28，reqs=20，fps=0.7 |

## 問題

- **中**｜大樓 desktop｜draw calls 1331 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1361 偏高（手機目標 ≤400、電腦 ≤800）