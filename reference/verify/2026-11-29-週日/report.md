# 自動驗證報告 2026-11-29T01:05:01.490Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=2836，mb=8.84，reqs=28，fps=1.4 |
| office-desktop | loadMs=59397，mb=2.63，reqs=35，calls=1567，tris=986064，geos=857，texs=84，meshes=11421，inst=30，lights=9，mats=2026，dpr=1，gfx=high，dolls=64，floors=12，heap=304，fps=0.4 |
| sim-desktop | ms=795，moved=45，total=64，stuck=["觀漂令"]，nan=[]，states={"soul-leaving":1,"x-idea":2,"onigiri":1,"sticky-notes":2,"chant":1,"x-doze":1,"x-think":5,"x-overtime":2,"focus":4,"angel-devil":1,"x-chicken":1,"x-printer":1,"x-faint":1,"instant-noodles":6,"stand-at-door":1,"mushroom-corner":3,"stone":1,"x-angry":1,"solitaire":2,"box":2,"coffee-first":2,"go-home":1,"sig":1,"whiteboard":1,"hand-over":1,"pantry-gossip":2,"headphones":1,"peek-reaction":1,"energy-drink":1,"x-pudding":1,"boba":1,"highest-praise":1,"meeting-room":1,"chairs-bed":1,"in-tray":1,"not-quite":1,"watch-show":1,"x-scold":1,"x-fakework":1,"rooftop-cat":1,"k-count":1,"sweat":1,"spiral-eyes":1} |
| journey-desktop | loadMs=20009，mb=1.33，reqs=20，fps=0.5 |
| intro-phone | loadMs=4234，mb=8.84，reqs=28，fps=2.5 |
| office-phone | loadMs=60159，mb=2.63，reqs=35，calls=1485，tris=863740，geos=812，texs=81，meshes=11421，inst=30，lights=9，mats=2026，dpr=2，gfx=mid，dolls=64，floors=12，heap=286，fps=0.3 |
| sim-phone | ms=1058，moved=55，total=64，stuck=[]，nan=[]，states={"stand-at-door":3,"go-home":5,"x-proud":1,"hand-over":2,"sig":1,"sparkle":2,"stretch":1,"oden":1,"x-overtime":1,"menacing":1,"anime-chat":2,"pushed-back":2,"peek-boss":1,"sweat":1,"x-angry":1,"x-pudding":1,"x-darksmile":1,"rooftop-cat":4,"mushroom-corner":1,"box":8,"fired-up":1,"x-airhead":2,"pantry-gossip":3,"x-think":2,"meeting-room":2,"x-idea":2,"x-faint":1,"pen-spin":2,"focus":1,"stone":1,"mobile-game":1,"x-fakework":1,"boba":2,"x-compile":1,"pineapple-cake":1,"ticket":1} |
| journey-phone | loadMs=16647，mb=1.33，reqs=20，fps=0.9 |

## 問題

- **中**｜大樓 desktop｜draw calls 1567 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1485 偏高（手機目標 ≤400、電腦 ≤800）