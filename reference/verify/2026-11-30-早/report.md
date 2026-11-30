# 自動驗證報告 2026-11-30T01:32:33.105Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=141，mb=8.84，reqs=28，fps=1.6 |
| office-desktop | loadMs=40920，mb=2.69，reqs=37，calls=849，tris=801768，geos=499，texs=74，meshes=11558，inst=29，lights=9，mats=2129，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.4 |
| sim-desktop | ms=926，moved=54，total=64，stuck=[]，nan=[]，states={"stone":1,"focus":2,"go-home":7,"oden":2,"rooftop-cat":2,"menacing":1,"x-idea":4,"x-think":3,"sig":2,"coffee-first":1,"mobile-game":1,"peek-boss":1,"x-fakework":2,"peek-reaction":1,"mushroom-corner":1,"boba":1,"anime-chat":1,"sparkle":1,"box":5,"x-meeting":2,"sweat":2,"chant":1,"ticket":2,"online-shopping":2,"meeting-room":2,"hand-over":1,"spiral-eyes":1,"glasses-glint":2,"x-angry":1,"not-quite":1,"x-pudding":3,"energy-drink":1,"x-darksmile":1,"headphones":1,"pantry-gossip":1,"instant-noodles":1} |
| journey-desktop | loadMs=17392，mb=1.33，reqs=20，fps=0.5 |
| intro-phone | loadMs=3828，mb=8.84，reqs=28，fps=2.6 |
| office-phone | loadMs=50783，mb=2.69，reqs=37，calls=874，tris=825704，geos=520，texs=77，meshes=11558，inst=29，lights=9，mats=2129，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.4 |
| sim-phone | ms=851，moved=55，total=64，stuck=[]，nan=[]，states={"focus":2,"instant-noodles":2,"x-meeting-listen":9,"pantry-gossip":3,"solitaire":2,"x-idea":3,"onigiri":1,"anime-chat":3,"fired-up":1,"x-patrol":1,"stretch":2,"x-angry":1,"x-printer":1,"x-proud":2,"headphones":2,"mushroom-corner":1,"soul-leaving":1,"pineapple-cake":1,"x-darksmile":1,"go-home":1,"stand-at-door":3,"x-meeting":3,"x-ghostot":1,"x-doze":1,"sparkle":1,"rooftop-cat":1,"x-think":3,"box":2,"x-chicken":1,"ticket":1,"x-shock":2,"x-pudding":1,"chairs-bed":1,"whiteboard":1,"stamp-fist":1,"oden":1} |
| journey-phone | loadMs=13311，mb=1.33，reqs=20，fps=0.9 |

## 問題

- **中**｜大樓 desktop｜draw calls 849 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 874 偏高（手機目標 ≤400、電腦 ≤800）