# 自動驗證報告 2026-12-08T01:07:46.041Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=754，mb=8.84，reqs=28，fps=1.6 |
| office-desktop | loadMs=40797，mb=2.9，reqs=49，calls=962，tris=956476，geos=565，texs=87，meshes=11708，inst=33，lights=9，mats=2267，dpr=1，gfx=high，dolls=64，floors=12，heap=342，fps=0.8 |
| sim-desktop | ms=1540，moved=55，total=64，stuck=["試機匠","淨盤人"]，nan=[]，states={"rooftop-cat":2,"x-idea":3,"stand-at-door":3,"x-think":3,"oden":2,"peek-boss":1,"headphones":1,"stretch":2,"coffee-first":5,"x-meeting-listen":2,"x-meeting":1,"meeting-room":2,"instant-noodles":1,"sig":1,"energy-drink":1,"pineapple-cake":1,"pantry-gossip":3,"x-tsundere":1,"mobile-game":1,"whiteboard":3,"x-overtime":1,"anime-chat":1,"watch-show":1,"public-lecture":1,"online-shopping":1,"go-home":3,"nap-drool":1,"box":3,"x-chicken":1,"sparkle":1,"pushed-back":1,"boba":3,"x-airhead":1,"x-fakework":1,"x-chuuni":1,"focus":1,"hand-over":1,"stone":1,"spiral-eyes":1} |
| intro-phone | loadMs=621，mb=8.84，reqs=28，fps=3.2 |
| office-phone | loadMs=40383，mb=2.9，reqs=49，calls=855，tris=894160，geos=499，texs=82，meshes=11708，inst=33，lights=9，mats=2269，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.7 |
| sim-phone | ms=1458，moved=53，total=64，stuck=["磨音匠"]，nan=[]，states={"go-home":7,"x-idea":3,"stretch":2,"meeting-room":2,"burnt-white":3,"whiteboard":2,"glasses-glint":2,"x-vanish":1,"pantry-gossip":3,"x-think":4,"anime-chat":1,"stand-at-door":1,"peek-reaction":2,"not-quite":1,"headphones":1,"box":4,"coffee-first":2,"ticket":1,"x-bsod":2,"pen-spin":1,"spiral-eyes":2,"watch-show":2,"x-zen":2,"menacing":1,"boba":1,"stamp-fist":1,"x-printer":1,"soul-leaving":1,"mobile-game":1,"highest-praise":1,"sig":1,"oden":1,"instant-noodles":1,"solitaire":1,"red-circles":1,"x-pudding":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 962 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 855 偏高（手機目標 ≤400、電腦 ≤800）