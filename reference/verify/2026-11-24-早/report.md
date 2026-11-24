# 自動驗證報告 2026-11-24T01:03:48.093Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=828，mb=8.84，reqs=28，fps=1.7 |
| office-desktop | loadMs=30041，mb=2.03，reqs=27，calls=1369，tris=864236，geos=737，texs=73，meshes=7576，inst=19，lights=9，mats=1450，dpr=1，gfx=high，dolls=35，floors=12，heap=212，fps=0.6 |
| sim-desktop | ms=347，moved=29，total=35，stuck=[]，nan=[]，states={"go-home":4,"x-ghostot":1,"chant":1,"stamp-fist":1,"public-lecture":1,"x-chicken":1,"focus":1,"x-idea":1,"pen-spin":1,"chairs-bed":1,"meeting-room":1,"x-think":2,"x-bsod":3,"hand-over":1,"box":1,"sig":1,"in-tray":1,"headphones":1,"angel-devil":1,"glasses-glint":1,"anime-chat":1,"stand-at-door":1,"stretch":1,"coffee-first":1,"x-tsundere":1,"x-meeting":1,"x-zen":1,"oden":1,"mushroom-corner":1} |
| intro-phone | loadMs=1450，mb=8.84，reqs=28，fps=3.4 |
| office-phone | loadMs=33136，mb=2.03，reqs=27，calls=1293，tris=751196，geos=699，texs=72，meshes=7576，inst=19，lights=9，mats=1450，dpr=2，gfx=mid，dolls=35，floors=12，heap=239，fps=0.6 |
| sim-phone | ms=363，moved=29，total=35，stuck=[]，nan=[]，states={"sig":2,"box":2,"mobile-game":1,"glasses-glint":1,"x-faint":2,"x-think":3,"angel-devil":1,"x-idea":2,"soul-leaving":1,"x-shock":1,"pantry-gossip":2,"anime-chat":1,"sticky-notes":1,"mushroom-corner":1,"focus":1,"onigiri":1,"headphones":1,"x-ghostot":1,"chant":1,"x-darksmile":1,"x-compile":1,"go-home":1,"snot-bubble":1,"x-bsod":1,"stretch":1,"boba":1,"x-zen":1,"x-meeting":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1369 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1293 偏高（手機目標 ≤400、電腦 ≤800）