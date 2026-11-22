# 自動驗證報告 2026-11-21T20:14:58.417Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=3400，mb=10.7，reqs=28，fps=1 |
| office-desktop | loadMs=44446，mb=1.77，reqs=17，calls=1374，tris=854910，geos=710，texs=72，meshes=6579，inst=13，lights=10，mats=1113，dpr=1，gfx=high，dolls=34，floors=12，heap=225，fps=0.5 |
| sim-desktop | ms=89，moved=5，total=34，stuck=[]，nan=[]，states={"online-shopping":1,"off-work":26,"nap-drool":2,"x-tsundere":1,"x-faint":1,"x-think":1,"focus":1,"whiteboard":1} |
| intro-phone | loadMs=363，mb=10.7，reqs=28，fps=2.5 |
| office-phone | loadMs=45445，mb=1.77，reqs=17，calls=1362，tris=770930，geos=710，texs=72，meshes=6579，inst=13，lights=10，mats=1115，dpr=2，gfx=mid，dolls=34，floors=12，heap=212，fps=0.4 |
| sim-phone | ms=141，moved=8，total=34，stuck=[]，nan=[]，states={"chant":1,"off-work":26,"soul-leaving":1,"anime-chat":1,"sweat":1,"sig":1,"x-think":2,"pantry-gossip":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1374 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1362 偏高（手機目標 ≤400、電腦 ≤800）