# 自動驗證報告 2026-12-02T12:59:55.313Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=4009，mb=10.7，reqs=28，fps=1.3 |
| office-desktop | loadMs=67138，mb=2.77，reqs=43，calls=827，tris=874654，geos=479，texs=77，meshes=11568，inst=20，lights=10，mats=2137，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.4 |
| sim-desktop | ms=883，moved=29，total=64，stuck=[]，nan=[]，states={"off-work":28,"energy-drink":3,"rooftop-cat":1,"x-angry":1,"x-chicken":1,"sig":1,"headphones":1,"burnt-white":1,"coffee-first":2,"go-home":2,"x-vanish":1,"hand-over":1,"public-lecture":1,"x-idea":2,"stand-at-door":1,"x-think":2,"oden":2,"x-meeting":1,"sticky-notes":1,"soul-leaving":2,"onigiri":1,"x-pudding":1,"ticket":1,"x-airhead":1,"red-circles":1,"pineapple-cake":1,"box":1,"fired-up":1,"instant-noodles":1} |
| intro-phone | loadMs=845，mb=10.7，reqs=28，fps=2.4 |
| office-phone | loadMs=62017，mb=2.77，reqs=43，calls=753，tris=839986，geos=435，texs=74，meshes=11568，inst=20，lights=10，mats=2137，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.4 |
| sim-phone | ms=661，moved=30，total=64，stuck=["守漂哨","捕光人"]，nan=[]，states={"off-work":28,"coffee-first":1,"pantry-gossip":1,"go-home":4,"sig":2,"box":5,"sweat":2,"soul-leaving":1,"oden":1,"highest-praise":1,"whiteboard":1,"x-chuuni":1,"energy-drink":3,"x-idea":3,"nap-drool":2,"x-think":2,"boba":1,"meeting-room":1,"stretch":1,"mushroom-corner":2,"instant-noodles":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 827 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 753 偏高（手機目標 ≤400、電腦 ≤800）