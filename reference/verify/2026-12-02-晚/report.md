# 自動驗證報告 2026-12-02T13:27:04.480Z

嚴重 0・中 1・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=125，mb=10.7，reqs=28，fps=1.3 |
| office-desktop | loadMs=66039，mb=2.78，reqs=44，calls=771，tris=840708，geos=445，texs=75，meshes=11687，inst=50，lights=10，mats=2183，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.3 |
| sim-desktop | ms=624，moved=30，total=64，stuck=[]，nan=[]，states={"off-work":29,"x-airhead":1,"focus":1,"rooftop-cat":1,"angel-devil":1,"sig":1,"x-doze":1,"box":5,"hand-over":1,"go-home":3,"whiteboard":1,"coffee-first":1,"pantry-gossip":1,"mobile-game":1,"x-idea":2,"in-tray":1,"x-think":3,"x-meeting":1,"x-zen":2,"sparkle":1,"x-chuuni":1,"stretch":1,"watch-show":1,"instant-noodles":1,"x-tsundere":1,"anime-chat":1} |
| journey-desktop | loadMs=22649，mb=1.33，reqs=20，fps=0.4 |
| intro-phone | loadMs=4699，mb=10.7，reqs=28，fps=2.2 |
| office-phone | loadMs=62286，mb=2.78，reqs=44，calls=753，tris=839986，geos=435，texs=74，meshes=11578，inst=20，lights=10，mats=2146，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.3 |
| sim-phone | ms=522，moved=30，total=64，stuck=[]，nan=[]，states={"off-work":31,"oden":4,"x-doze":1,"x-idea":4,"sweat":1,"stand-at-door":1,"onigiri":1,"x-darksmile":1,"x-think":4,"x-tsundere":1,"coffee-first":1,"pen-spin":1,"box":1,"pushed-back":1,"chant":2,"go-home":1,"x-shock":1,"pantry-gossip":1,"angel-devil":1,"x-fakework":1,"mobile-game":1,"meeting-room":1,"spiral-eyes":1,"sticky-notes":1} |
| journey-phone | loadMs=16708，mb=1.33，reqs=20，fps=0.7 |

## 問題

- **中**｜大樓 phone｜draw calls 753 偏高（手機目標 ≤400、電腦 ≤800）