# 自動驗證報告 2026-12-01T13:35:31.520Z

嚴重 0・中 1・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1203，mb=10.7，reqs=28，fps=1 |
| office-desktop | loadMs=70737，mb=2.74，reqs=41，calls=677，tris=779734，geos=385，texs=71，meshes=11650，inst=55，lights=10，mats=2165，dpr=1，gfx=high，dolls=64，floors=12，heap=342，fps=0.3 |
| sim-desktop | ms=281，moved=29，total=64，stuck=["刻線師","掌火手"]，nan=[]，states={"off-work":31,"x-printer":2,"anime-chat":1,"x-vanish":2,"angel-devil":1,"menacing":1,"spiral-eyes":1,"x-meeting":1,"snot-bubble":1,"red-circles":1,"peek-reaction":2,"instant-noodles":2,"sparkle":1,"meeting-room":1,"x-idea":2,"x-shock":1,"x-think":1,"x-pudding":1,"rooftop-cat":2,"hand-over":1,"x-chicken":1,"focus":1,"glasses-glint":1,"box":1,"burnt-white":1,"mushroom-corner":1,"stand-at-door":1,"oden":1} |
| journey-desktop | loadMs=21990，mb=1.33，reqs=20，fps=0.4 |
| intro-phone | loadMs=4878，mb=10.7，reqs=28，fps=2.2 |
| office-phone | loadMs=70704，mb=2.74，reqs=41，calls=677，tris=779734，geos=385，texs=71，meshes=11650，inst=55，lights=10，mats=2165，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.3 |
| sim-phone | ms=478，moved=23，total=64，stuck=[]，nan=[]，states={"off-work":33,"energy-drink":1,"x-think":2,"x-faint":1,"instant-noodles":4,"menacing":1,"coffee-first":1,"x-proud":1,"angel-devil":1,"spiral-eyes":1,"online-shopping":1,"pineapple-cake":1,"hand-over":1,"chant":1,"oden":1,"mushroom-corner":1,"soul-leaving":1,"x-airhead":1,"box":1,"x-angry":1,"red-circles":1,"x-compile":2,"x-idea":2,"focus":1,"stand-at-door":1,"stamp-fist":1} |
| journey-phone | loadMs=18227，mb=1.33，reqs=20，fps=0.7 |

## 問題

- **中**｜大樓 phone｜draw calls 677 偏高（手機目標 ≤400、電腦 ≤800）