# 自動驗證報告 2026-11-22T11:19:13.063Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1233，mb=10.7，reqs=28，fps=1.3 |
| office-desktop | loadMs=40630，mb=1.94，reqs=22，calls=1342，tris=835408，geos=693，texs=73，meshes=7359，inst=14，lights=10，mats=1323，dpr=1，gfx=high，dolls=35，floors=12，heap=239，fps=0.6 |
| sim-desktop | ms=333，moved=18，total=35，stuck=["刻線師"]，nan=[]，states={"pantry-gossip":1,"oden":1,"off-work":7,"energy-drink":2,"x-compile":1,"x-overtime":2,"headphones":1,"peek-reaction":1,"watch-show":1,"go-home":1,"red-circles":1,"sparkle":1,"box":1,"soul-leaving":2,"chant":1,"focus":2,"x-think":2,"x-idea":1,"x-faint":1,"x-airhead":1,"instant-noodles":2,"glasses-glint":1,"sticky-notes":1} |
| intro-phone | loadMs=502，mb=10.7，reqs=28，fps=2.3 |
| office-phone | loadMs=46590，mb=1.94，reqs=22，calls=1338，tris=749324，geos=697，texs=72，meshes=7359，inst=14，lights=10，mats=1323，dpr=2，gfx=mid，dolls=35，floors=12，heap=225，fps=0.5 |
| sim-phone | ms=487，moved=23，total=35，stuck=[]，nan=[]，states={"solitaire":1,"x-think":4,"off-work":7,"x-idea":3,"chant":1,"stretch":1,"ticket":1,"sticky-notes":1,"soul-leaving":2,"go-home":1,"meeting-room":1,"x-angry":1,"box":2,"focus":1,"peek-reaction":1,"anime-chat":1,"x-pudding":2,"mobile-game":1,"instant-noodles":1,"x-proud":1,"watch-show":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1342 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1338 偏高（手機目標 ≤400、電腦 ≤800）