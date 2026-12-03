# 自動驗證報告 2026-12-03T01:10:59.015Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=149，mb=8.84，reqs=28，fps=1.7 |
| office-desktop | loadMs=35928，mb=2.8，reqs=45，calls=804，tris=882454，geos=474，texs=74，meshes=11651，inst=36，lights=9，mats=2187，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.7 |
| sim-desktop | ms=756，moved=57，total=64，stuck=[]，nan=[]，states={"meeting-room":3,"red-circles":1,"instant-noodles":1,"x-think":4,"x-pudding":1,"x-zen":3,"angel-devil":1,"oden":1,"x-idea":4,"x-airhead":1,"mushroom-corner":2,"anime-chat":2,"energy-drink":1,"pen-spin":2,"pantry-gossip":4,"fired-up":1,"box":2,"x-faint":1,"coffee-first":2,"x-bsod":1,"x-ghostot":1,"pineapple-cake":2,"x-doze":1,"whiteboard":1,"x-overtime":1,"stand-at-door":2,"ticket":2,"menacing":1,"rooftop-cat":2,"go-home":3,"solitaire":1,"sig":1,"pushed-back":1,"focus":2,"onigiri":1,"x-chicken":1,"x-fakework":1,"k-count":1,"boba":1} |
| journey-desktop | loadMs=13787，mb=1.33，reqs=20，fps=0.9 |
| intro-phone | loadMs=1863，mb=8.84，reqs=28，fps=2.6 |
| office-phone | loadMs=35699，mb=2.8，reqs=45，calls=974，tris=977756，geos=579，texs=79，meshes=11651，inst=36，lights=9，mats=2187，dpr=2，gfx=mid，dolls=64，floors=12，heap=342，fps=0.7 |
| sim-phone | ms=1122，moved=53，total=64，stuck=["說契使"]，nan=[]，states={"x-proud":1,"instant-noodles":3,"sparkle":1,"box":4,"x-tsundere":2,"peek-reaction":2,"rooftop-cat":1,"x-shock":1,"x-darksmile":1,"chant":1,"oden":4,"x-meeting-listen":6,"sig":2,"x-meeting":2,"anime-chat":3,"peek-boss":2,"x-patrol":1,"stretch":2,"whiteboard":1,"go-home":1,"x-faint":1,"x-angry":1,"hand-over":2,"stamp-fist":1,"ticket":1,"x-chicken":2,"boba":2,"x-idea":1,"x-printer":1,"snot-bubble":1,"x-bsod":1,"in-tray":1,"online-shopping":1,"pen-spin":1,"x-overtime":1,"coffee-first":2,"focus":1,"k-count":1,"sweat":1} |
| journey-phone | loadMs=11896，mb=1.33，reqs=20，fps=1.8 |

## 問題

- **中**｜大樓 desktop｜draw calls 804 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 974 偏高（手機目標 ≤400、電腦 ≤800）