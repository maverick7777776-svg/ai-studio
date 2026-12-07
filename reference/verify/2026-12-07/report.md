# 自動驗證報告 2026-12-07T02:57:43.815Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1298，mb=8.84，reqs=28，fps=2 |
| office-desktop | loadMs=35611，mb=2.86，reqs=47，calls=926，tris=946214，geos=546，texs=78，meshes=11714，inst=57，lights=9，mats=2242，dpr=1，gfx=high，dolls=64，floors=12，heap=342，fps=0.8 |
| sim-desktop | ms=996，moved=56，total=64，stuck=[]，nan=[]，states={"stamp-fist":1,"x-idea":2,"box":4,"x-think":2,"x-darksmile":1,"oden":1,"spiral-eyes":1,"menacing":1,"sparkle":3,"red-circles":1,"rooftop-cat":2,"glasses-glint":1,"whiteboard":2,"coffee-first":3,"x-meeting-listen":14,"peek-reaction":1,"x-meeting":4,"stand-at-door":1,"pantry-gossip":1,"anime-chat":2,"mobile-game":1,"public-lecture":1,"burnt-white":2,"onigiri":1,"go-home":2,"soul-leaving":1,"solitaire":1,"energy-drink":1,"meeting-room":1,"x-printer":1,"ticket":3,"x-patrol":1} |
| intro-phone | loadMs=697，mb=8.84，reqs=28，fps=4.8 |
| office-phone | loadMs=32417，mb=2.86，reqs=47，calls=830，tris=910728，geos=490，texs=76，meshes=11627，inst=31，lights=9，mats=2202，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=1 |
| sim-phone | ms=655，moved=55，total=64，stuck=["接舷人","衡食師"]，nan=[]，states={"go-home":4,"x-think":4,"meeting-room":4,"hand-over":1,"coffee-first":1,"x-idea":2,"box":3,"x-proud":1,"x-printer":1,"in-tray":1,"x-meeting-listen":13,"online-shopping":2,"x-meeting":3,"sticky-notes":1,"sparkle":1,"x-airhead":1,"instant-noodles":4,"x-patrol":1,"onigiri":1,"oden":3,"x-darksmile":1,"stone":2,"not-quite":1,"public-lecture":1,"anime-chat":1,"ticket":1,"boba":1,"x-tsundere":1,"stamp-fist":1,"snot-bubble":1,"headphones":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 926 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 830 偏高（手機目標 ≤400、電腦 ≤800）