# 自動驗證報告 2026-12-13T12:59:27.492Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1573，mb=10.7，reqs=28，fps=2.4 |
| office-desktop | loadMs=31370，mb=3，reqs=52，calls=829，tris=860122，geos=475，texs=86，meshes=12120，inst=86，lights=10，mats=2407，dpr=1，gfx=high，dolls=65，floors=12，heap=342，fps=1 |
| sim-desktop | ms=561，moved=30，total=65，stuck=[]，nan=[]，states={"off-work":28,"gym-run":1,"mobile-game":2,"x-think":2,"box":2,"rooftop-cat":1,"oden":3,"x-proud":1,"sweat":1,"instant-noodles":2,"headphones":3,"x-shock":1,"coffee-first":1,"go-home":4,"ticket":1,"x-airhead":1,"angel-devil":1,"stand-at-door":2,"menacing":1,"x-scold":1,"snot-bubble":1,"spiral-eyes":1,"not-quite":1,"burnt-white":1,"watch-show":1,"x-idea":1} |
| intro-phone | loadMs=471，mb=10.7，reqs=28，fps=5.4 |
| office-phone | loadMs=29363，mb=3，reqs=52，calls=893，tris=889910，geos=514，texs=86，meshes=12120，inst=86，lights=10，mats=2407，dpr=2，gfx=mid，dolls=65，floors=12，heap=342，fps=0.9 |
| sim-phone | ms=399，moved=32，total=65，stuck=[]，nan=[]，states={"off-work":28,"soul-leaving":1,"pantry-gossip":2,"box":3,"instant-noodles":1,"solitaire":1,"oden":4,"go-home":3,"whiteboard":1,"burnt-white":1,"x-scold":1,"red-circles":1,"headphones":1,"boba":1,"x-think":1,"x-fakework":1,"ticket":2,"x-ghostot":1,"x-tsundere":1,"x-zen":1,"stand-at-door":2,"angel-devil":1,"gym-coach":1,"energy-drink":1,"chant":1,"fired-up":1,"sparkle":1,"stone":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 829 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 893 偏高（手機目標 ≤400、電腦 ≤800）