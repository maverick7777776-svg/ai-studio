# 自動驗證報告 2026-11-25T01:40:09.237Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=113，mb=8.84，reqs=28，fps=1.4 |
| office-desktop | loadMs=54299，mb=2.51，reqs=33，calls=1319，tris=832126，geos=706，texs=72，meshes=7756，inst=17，lights=9，mats=1621，dpr=1，gfx=high，dolls=35，floors=12，heap=254，fps=0.5 |
| sim-desktop | ms=353，moved=28，total=35，stuck=["秤島匠"]，nan=[]，states={"x-meeting-listen":11,"sig":2,"mushroom-corner":1,"x-shock":2,"hand-over":1,"snot-bubble":2,"x-vanish":1,"onigiri":2,"box":2,"energy-drink":1,"x-meeting":3,"x-darksmile":1,"burnt-white":1,"glasses-glint":1,"stand-at-door":1,"headphones":1,"x-chuuni":1,"x-angry":1} |
| intro-phone | loadMs=515，mb=8.84，reqs=28，fps=3 |
| office-phone | loadMs=58688，mb=2.51，reqs=33，calls=1301，tris=749044，geos=703，texs=71，meshes=7756，inst=17，lights=9，mats=1621，dpr=2，gfx=mid，dolls=35，floors=12，heap=269，fps=0.4 |
| sim-phone | ms=439，moved=26，total=35，stuck=[]，nan=[]，states={"x-overtime":1,"x-meeting-listen":8,"x-compile":2,"angel-devil":1,"chant":1,"focus":1,"headphones":1,"x-think":1,"instant-noodles":1,"meeting-room":1,"go-home":1,"energy-drink":1,"x-meeting":3,"pineapple-cake":1,"stand-at-door":1,"x-airhead":1,"anime-chat":2,"x-idea":1,"pantry-gossip":2,"x-pudding":1,"coffee-first":1,"x-chuuni":1,"stretch":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1319 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1301 偏高（手機目標 ≤400、電腦 ≤800）