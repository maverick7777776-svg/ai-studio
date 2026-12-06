# 自動驗證報告 2026-11-25T01:15:16.345Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1401，mb=8.84，reqs=28，fps=1.4 |
| office-desktop | loadMs=37838，mb=2.51，reqs=33，calls=1265，tris=802090，geos=673，texs=68，meshes=7756，inst=17，lights=9，mats=1621，dpr=1，gfx=high，dolls=35，floors=12，heap=269，fps=0.4 |
| sim-desktop | ms=502，moved=22，total=35，stuck=["對跡師"]，nan=[]，states={"stand-at-door":1,"box":2,"boba":1,"solitaire":1,"x-ghostot":1,"peek-boss":1,"mushroom-corner":1,"stretch":1,"chairs-bed":1,"onigiri":1,"pantry-gossip":1,"pineapple-cake":2,"menacing":1,"x-scold":1,"go-home":2,"nap-drool":1,"watch-show":1,"online-shopping":1,"pushed-back":2,"angel-devil":1,"burnt-white":1,"x-faint":1,"x-pudding":1,"hand-over":1,"x-chuuni":1,"sweat":1,"x-think":1,"x-angry":1,"in-tray":1,"focus":1,"stamp-fist":1} |
| journey-desktop | loadMs=19861，mb=1.28，reqs=20，fps=0.5 |
| intro-phone | loadMs=4331，mb=8.84，reqs=28，fps=2.2 |
| office-phone | loadMs=57616，mb=2.51，reqs=33，calls=1253，tris=718110，geos=673，texs=68，meshes=7824，inst=39，lights=9，mats=1650，dpr=2，gfx=mid，dolls=35，floors=12，heap=254，fps=0.3 |
| sim-phone | ms=564，moved=27，total=35，stuck=[]，nan=[]，states={"peek-boss":2,"x-darksmile":1,"sig":1,"coffee-first":1,"anime-chat":3,"rooftop-cat":1,"mushroom-corner":2,"pantry-gossip":3,"public-lecture":1,"go-home":2,"not-quite":1,"x-think":1,"pushed-back":2,"x-overtime":1,"snot-bubble":1,"energy-drink":2,"spiral-eyes":1,"hand-over":2,"x-ghostot":1,"x-pudding":1,"headphones":1,"oden":1,"focus":1,"fired-up":1,"x-compile":1} |
| journey-phone | loadMs=16252，mb=1.28，reqs=20，fps=0.9 |

## 問題

- **中**｜大樓 desktop｜draw calls 1265 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1253 偏高（手機目標 ≤400、電腦 ≤800）