# 自動驗證報告 2026-11-30T13:22:15.137Z

嚴重 0・中 1・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1217，mb=10.7，reqs=28，fps=1.4 |
| office-desktop | loadMs=57876，mb=2.7，reqs=39，calls=720，tris=699180，geos=412，texs=71，meshes=11621，inst=47，lights=10，mats=2146，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.4 |
| sim-desktop | ms=931，moved=28，total=64，stuck=[]，nan=[]，states={"off-work":28,"whiteboard":1,"x-bsod":1,"energy-drink":4,"x-pudding":1,"stretch":1,"x-meeting":2,"pineapple-cake":2,"x-think":2,"x-idea":1,"meeting-room":2,"sparkle":1,"box":3,"sig":1,"coffee-first":1,"soul-leaving":1,"mobile-game":1,"x-zen":1,"go-home":1,"x-overtime":2,"peek-reaction":1,"onigiri":1,"watch-show":1,"x-proud":1,"rooftop-cat":1,"snot-bubble":1,"in-tray":1} |
| journey-desktop | loadMs=20548，mb=1.33，reqs=20，fps=0.5 |
| intro-phone | loadMs=5014，mb=10.7，reqs=28，fps=2.5 |
| office-phone | loadMs=63266，mb=2.7，reqs=39，calls=773，tris=731032，geos=444，texs=75，meshes=11621，inst=47，lights=10，mats=2146，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.3 |
| sim-phone | ms=369，moved=31，total=64，stuck=[]，nan=[]，states={"off-work":30,"coffee-first":1,"menacing":3,"x-chicken":1,"x-idea":2,"x-overtime":1,"go-home":1,"ticket":2,"soul-leaving":2,"stretch":1,"solitaire":1,"x-ghostot":1,"red-circles":1,"fired-up":1,"glasses-glint":1,"x-pudding":1,"chant":1,"rooftop-cat":1,"instant-noodles":2,"in-tray":1,"boba":1,"x-scold":1,"meeting-room":1,"nap-drool":1,"x-think":1,"sweat":1,"pushed-back":1,"x-zen":2} |
| journey-phone | loadMs=16605，mb=1.33，reqs=20，fps=0.7 |

## 問題

- **中**｜大樓 phone｜draw calls 773 偏高（手機目標 ≤400、電腦 ≤800）