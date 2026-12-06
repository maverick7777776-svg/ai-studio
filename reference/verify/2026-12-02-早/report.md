# 自動驗證報告 2026-12-02T01:16:19.155Z

嚴重 0・中 1・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=279，mb=8.84，reqs=28，fps=1.3 |
| office-desktop | loadMs=61347，mb=2.75，reqs=42，calls=752，tris=850604，geos=442，texs=73，meshes=11631，inst=37，lights=9，mats=2164，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.3 |
| sim-desktop | ms=1185，moved=50，total=64，stuck=[]，nan=[]，states={"coffee-first":7,"oden":2,"energy-drink":1,"x-meeting":3,"go-home":4,"hand-over":1,"in-tray":2,"peek-boss":1,"x-doze":1,"x-vanish":1,"stand-at-door":3,"x-meeting-listen":3,"rooftop-cat":2,"sticky-notes":1,"box":2,"pineapple-cake":2,"anime-chat":1,"x-tsundere":1,"x-overtime":2,"instant-noodles":2,"focus":3,"boba":1,"x-idea":1,"x-think":2,"solitaire":2,"meeting-room":1,"x-pudding":1,"spiral-eyes":2,"peek-reaction":1,"headphones":2,"x-darksmile":1,"x-fakework":1,"stretch":1,"k-count":1,"fired-up":1,"ticket":1} |
| journey-desktop | loadMs=20627，mb=1.33，reqs=20，fps=0.4 |
| intro-phone | loadMs=5917，mb=8.84，reqs=28，fps=2.4 |
| office-phone | loadMs=66468，mb=2.75，reqs=42，calls=858，tris=914432，geos=507，texs=76，meshes=11631，inst=37，lights=9，mats=2164，dpr=2，gfx=mid，dolls=64，floors=12，heap=304，fps=0.3 |
| sim-phone | ms=1033，moved=53，total=64，stuck=[]，nan=[]，states={"in-tray":1,"oden":5,"go-home":6,"pushed-back":1,"anime-chat":3,"focus":3,"x-think":2,"x-tsundere":1,"whiteboard":1,"ticket":1,"coffee-first":4,"pantry-gossip":2,"instant-noodles":2,"box":2,"x-meeting":2,"x-zen":3,"x-meeting-listen":3,"x-pudding":1,"energy-drink":2,"x-airhead":1,"nap-drool":1,"x-doze":1,"meeting-room":3,"x-idea":1,"stretch":1,"stone":1,"spiral-eyes":1,"menacing":1,"x-scold":1,"rooftop-cat":1,"k-count":1,"headphones":1,"red-circles":2,"boba":1,"hand-over":1} |
| journey-phone | loadMs=16217，mb=1.33，reqs=20，fps=0.9 |

## 問題

- **中**｜大樓 phone｜draw calls 858 偏高（手機目標 ≤400、電腦 ≤800）