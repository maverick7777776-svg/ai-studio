# 自動驗證報告 2026-12-06T01:06:54.053Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1168，mb=8.84，reqs=28，fps=2 |
| office-desktop | loadMs=31016，mb=2.82，reqs=46，calls=900，tris=938108，geos=532，texs=79，meshes=11686，inst=52，lights=9，mats=2212，dpr=1，gfx=high，dolls=64，floors=12，heap=304，fps=0.8 |
| sim-desktop | ms=685，moved=51，total=64，stuck=["揉糖人"]，nan=[]，states={"x-bsod":1,"peek-reaction":1,"x-airhead":2,"meeting-room":2,"x-overtime":2,"mobile-game":4,"pantry-gossip":2,"whiteboard":4,"oden":3,"in-tray":1,"x-proud":1,"x-idea":4,"box":5,"spiral-eyes":1,"burnt-white":2,"coffee-first":3,"sparkle":1,"instant-noodles":2,"anime-chat":2,"ticket":1,"go-home":5,"x-tsundere":1,"onigiri":1,"stone":1,"x-chuuni":1,"x-think":2,"stamp-fist":2,"red-circles":2,"boba":1,"hand-over":1,"peek-boss":1,"menacing":1,"x-darksmile":1} |
| journey-desktop | loadMs=12700，mb=1.33，reqs=20，fps=1 |
| intro-phone | loadMs=1682，mb=8.84，reqs=28，fps=3.2 |
| office-phone | loadMs=28559，mb=2.82，reqs=46，calls=938，tris=968562，geos=557，texs=80，meshes=11686，inst=52，lights=9，mats=2210，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.8 |
| sim-phone | ms=953，moved=53，total=64，stuck=[]，nan=[]，states={"pushed-back":1,"x-think":2,"hand-over":1,"x-chuuni":1,"x-meeting":1,"sweat":1,"focus":5,"box":5,"highest-praise":1,"x-airhead":2,"pineapple-cake":1,"go-home":2,"instant-noodles":3,"x-angry":1,"in-tray":2,"burnt-white":1,"soul-leaving":2,"x-faint":2,"sticky-notes":1,"meeting-room":1,"rooftop-cat":1,"boba":1,"oden":2,"sparkle":1,"mobile-game":1,"peek-reaction":3,"coffee-first":4,"glasses-glint":2,"pantry-gossip":3,"sig":1,"x-patrol":1,"ticket":1,"spiral-eyes":1,"anime-chat":1,"solitaire":1,"headphones":1,"stand-at-door":1,"whiteboard":1,"x-idea":1} |
| journey-phone | loadMs=11480，mb=1.33，reqs=20，fps=2.2 |

## 問題

- **中**｜大樓 desktop｜draw calls 900 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 938 偏高（手機目標 ≤400、電腦 ≤800）