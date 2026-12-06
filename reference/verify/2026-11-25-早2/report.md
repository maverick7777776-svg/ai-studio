# 自動驗證報告 2026-11-25T01:30:50.571Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=136，mb=8.84，reqs=28，fps=1.2 |
| office-desktop | loadMs=57339，mb=2.51，reqs=33，calls=1463，tris=927130，geos=798，texs=77，meshes=7824，inst=39，lights=9，mats=1650，dpr=1，gfx=high，dolls=35，floors=12，heap=239，fps=0.4 |
| sim-desktop | ms=615，moved=29，total=35，stuck=["聽霧師"]，nan=[]，states={"x-bsod":2,"x-meeting":2,"pantry-gossip":2,"solitaire":1,"rooftop-cat":1,"x-idea":2,"x-angry":1,"x-meeting-listen":3,"go-home":2,"x-think":1,"pineapple-cake":1,"pushed-back":1,"x-chicken":1,"box":2,"chant":1,"spiral-eyes":2,"coffee-first":2,"watch-show":1,"headphones":1,"x-printer":1,"sticky-notes":1,"focus":1,"x-patrol":1,"x-ghostot":1,"chairs-bed":1} |
| journey-desktop | loadMs=19778，mb=1.28，reqs=20，fps=0.5 |
| intro-phone | loadMs=4287，mb=8.84，reqs=28，fps=2.5 |
| office-phone | loadMs=56824，mb=2.51，reqs=33，calls=1353，tris=779068，geos=736，texs=73，meshes=7824，inst=39，lights=9，mats=1650，dpr=2，gfx=mid，dolls=35，floors=12，heap=269，fps=0.3 |
| sim-phone | ms=314，moved=29，total=35，stuck=[]，nan=[]，states={"public-lecture":1,"x-meeting-listen":8,"stretch":1,"x-proud":1,"stand-at-door":1,"not-quite":1,"x-pudding":1,"x-think":3,"x-fakework":1,"headphones":1,"soul-leaving":1,"box":1,"whiteboard":1,"x-meeting":2,"instant-noodles":2,"x-idea":2,"x-darksmile":1,"coffee-first":2,"focus":1,"in-tray":1,"stamp-fist":1,"onigiri":1} |
| journey-phone | loadMs=15776，mb=1.28，reqs=20，fps=0.9 |

## 問題

- **中**｜大樓 desktop｜draw calls 1463 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1353 偏高（手機目標 ≤400、電腦 ≤800）