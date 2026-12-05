# 自動驗證報告 2026-12-05T20:23:57.428Z

嚴重 0・中 1・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=2151，mb=10.7，reqs=28，fps=1.5 |
| office-desktop | loadMs=54290，mb=2.82，reqs=46，calls=624，tris=748482，geos=352，texs=69，meshes=11686，inst=52，lights=10，mats=2213，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=0.6 |
| sim-desktop | ms=149，moved=7，total=64，stuck=[]，nan=[]，states={"off-work":49,"x-think":3,"soul-leaving":1,"nap-drool":2,"sweat":1,"x-chuuni":1,"spiral-eyes":1,"x-idea":3,"x-patrol":1,"x-overtime":1,"x-meeting":1} |
| journey-desktop | loadMs=17189，mb=1.33，reqs=20，fps=0.7 |
| intro-phone | loadMs=2173，mb=10.7，reqs=28，fps=2.1 |
| office-phone | loadMs=56017，mb=2.82，reqs=46，calls=623，tris=748480，geos=352，texs=68，meshes=11686，inst=52，lights=10，mats=2213，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.5 |
| sim-phone | ms=155，moved=13，total=64，stuck=[]，nan=[]，states={"off-work":49,"focus":1,"x-overtime":1,"x-airhead":1,"anime-chat":1,"coffee-first":1,"pantry-gossip":1,"x-think":2,"x-idea":1,"soul-leaving":2,"online-shopping":1,"chairs-bed":1,"box":1,"go-home":1} |
| journey-phone | loadMs=14977，mb=1.33，reqs=20，fps=1.6 |

## 問題

- **中**｜大樓 phone｜draw calls 623 偏高（手機目標 ≤400、電腦 ≤800）