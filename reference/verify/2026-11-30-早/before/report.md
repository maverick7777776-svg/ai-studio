# 自動驗證報告 2026-11-30T00:57:08.577Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=3665，mb=8.84，reqs=28，fps=1.5 |
| office-desktop | loadMs=52052，mb=2.68，reqs=36，calls=1619，tris=1033236，geos=885，texs=84，meshes=11520，inst=17，lights=9，mats=2106，dpr=1，gfx=high，dolls=64，floors=12，heap=342，fps=0.6 |
| sim-desktop | ms=1184，moved=51，total=64，stuck=["懸卷師"]，nan=[]，states={"ticket":1,"x-doze":3,"x-chicken":2,"stand-at-door":2,"solitaire":1,"sig":3,"x-angry":1,"x-think":3,"go-home":4,"headphones":1,"peek-reaction":1,"x-fakework":1,"sticky-notes":1,"x-darksmile":2,"x-overtime":1,"focus":4,"spiral-eyes":1,"box":6,"menacing":1,"public-lecture":2,"x-idea":3,"oden":1,"peek-boss":1,"pantry-gossip":2,"anime-chat":2,"nap-drool":1,"chant":1,"not-quite":1,"highest-praise":1,"pushed-back":1,"stretch":1,"energy-drink":1,"boba":1,"rooftop-cat":1,"glasses-glint":1,"sweat":1,"pineapple-cake":1,"instant-noodles":1,"fired-up":1} |
| intro-phone | loadMs=1702，mb=8.84，reqs=28，fps=2.9 |
| office-phone | loadMs=47973，mb=2.69，reqs=36，calls=1514，tris=885404，geos=828，texs=80，meshes=11520，inst=17，lights=9，mats=2106，dpr=2，gfx=mid，dolls=64，floors=12，heap=304，fps=0.5 |
| sim-phone | ms=843，moved=53，total=64，stuck=[]，nan=[]，states={"go-home":3,"stretch":1,"x-darksmile":2,"x-think":3,"stand-at-door":1,"chant":1,"boba":2,"pineapple-cake":1,"anime-chat":1,"x-idea":4,"x-vanish":1,"x-printer":2,"x-meeting-listen":2,"x-meeting":1,"x-angry":1,"box":6,"sparkle":1,"whiteboard":1,"x-proud":1,"focus":1,"pushed-back":2,"energy-drink":2,"public-lecture":2,"ticket":1,"not-quite":2,"onigiri":2,"sig":1,"red-circles":1,"online-shopping":1,"x-pudding":1,"rooftop-cat":1,"instant-noodles":1,"glasses-glint":1,"x-fakework":1,"x-faint":1,"x-chicken":2,"meeting-room":2,"oden":1,"chairs-bed":1,"peek-reaction":1,"x-doze":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1619 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1514 偏高（手機目標 ≤400、電腦 ≤800）