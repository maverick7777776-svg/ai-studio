# 自動驗證報告 2026-12-01T01:28:51.977Z

嚴重 0・中 1・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1306，mb=8.84，reqs=28，fps=1.3 |
| office-desktop | loadMs=56432，mb=2.71，reqs=40，calls=778，tris=762656，geos=457，texs=75，meshes=11599，inst=40，lights=9，mats=2145，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.3 |
| sim-desktop | ms=815，moved=52，total=64，stuck=[]，nan=[]，states={"stand-at-door":2,"red-circles":1,"x-think":1,"anime-chat":1,"highest-praise":1,"headphones":2,"onigiri":1,"x-vanish":2,"peek-reaction":1,"ticket":2,"go-home":5,"x-meeting-listen":4,"x-meeting":2,"fired-up":1,"box":3,"stretch":1,"burnt-white":1,"oden":2,"focus":2,"energy-drink":2,"solitaire":1,"pineapple-cake":1,"coffee-first":6,"glasses-glint":1,"x-overtime":2,"x-tsundere":2,"x-proud":2,"sparkle":2,"snot-bubble":1,"x-angry":1,"pen-spin":2,"spiral-eyes":1,"x-airhead":1,"meeting-room":1,"whiteboard":1,"x-idea":1,"x-patrol":1} |
| journey-desktop | loadMs=20325，mb=1.33，reqs=20，fps=0.4 |
| intro-phone | loadMs=6634，mb=8.84，reqs=28，fps=2.1 |
| office-phone | loadMs=62506，mb=2.71，reqs=40，calls=843，tris=795268，geos=496，texs=74，meshes=11599，inst=40，lights=9，mats=2145，dpr=2，gfx=mid，dolls=64，floors=12，heap=304，fps=0.3 |
| sim-phone | ms=887，moved=55，total=64，stuck=[]，nan=[]，states={"focus":2,"highest-praise":1,"x-meeting-listen":9,"box":3,"peek-reaction":2,"fired-up":1,"anime-chat":2,"go-home":5,"oden":4,"x-idea":4,"meeting-room":1,"x-overtime":2,"coffee-first":2,"spiral-eyes":1,"stretch":3,"glasses-glint":1,"sparkle":1,"x-chuuni":2,"watch-show":1,"x-meeting":2,"sig":1,"x-think":2,"instant-noodles":3,"chairs-bed":1,"rooftop-cat":1,"x-doze":1,"angel-devil":1,"x-chicken":1,"onigiri":2,"peek-boss":1,"menacing":1} |
| journey-phone | loadMs=15993，mb=1.33，reqs=20，fps=0.7 |

## 問題

- **中**｜大樓 phone｜draw calls 843 偏高（手機目標 ≤400、電腦 ≤800）