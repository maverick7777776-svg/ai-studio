# 自動驗證報告 2026-12-08T14:05:54.196Z

嚴重 0・中 1・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1947，mb=10.7，reqs=28，fps=2.1 |
| office-desktop | loadMs=41878，mb=2.91，reqs=50，calls=686，tris=766194，geos=385，texs=78，meshes=11866，inst=75，lights=10，mats=2330，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.8 |
| sim-desktop | ms=520，moved=21，total=64，stuck=[]，nan=[]，states={"off-work":40,"x-zen":1,"instant-noodles":2,"x-idea":3,"x-think":3,"x-ghostot":1,"sticky-notes":1,"sweat":1,"go-home":1,"coffee-first":2,"soul-leaving":1,"spiral-eyes":1,"oden":1,"x-faint":1,"ticket":1,"mobile-game":1,"x-compile":1,"pantry-gossip":1,"box":1} |
| intro-phone | loadMs=579，mb=10.7，reqs=28，fps=4.9 |
| office-phone | loadMs=38324，mb=2.91，reqs=50，calls=724，tris=795620，geos=410，texs=81，meshes=11866，inst=75，lights=10，mats=2330，dpr=2，gfx=mid，dolls=64，floors=12，heap=304，fps=0.9 |
| sim-phone | ms=299，moved=20，total=64，stuck=[]，nan=[]，states={"off-work":41,"boba":1,"go-home":1,"sig":2,"energy-drink":1,"instant-noodles":3,"x-think":3,"peek-boss":1,"x-idea":2,"rooftop-cat":1,"focus":2,"onigiri":1,"not-quite":1,"x-pudding":1,"x-zen":1,"highest-praise":1,"mushroom-corner":1} |

## 問題

- **中**｜大樓 phone｜draw calls 724 偏高（手機目標 ≤400、電腦 ≤800）