# 自動驗證報告 2026-11-21T20:49:11.294Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=124，mb=10.7，reqs=28，fps=1.1 |
| office-desktop | loadMs=43964，mb=1.94，reqs=22，calls=1302，tris=802322，geos=667，texs=69，meshes=7307，inst=14，lights=10，mats=1295，dpr=1，gfx=high，dolls=35，floors=12，heap=212，fps=0.2 |
| sim-desktop | ms=117，moved=8，total=35，stuck=[]，nan=[]，states={"off-work":27,"box":1,"highest-praise":1,"pantry-gossip":1,"anime-chat":1,"x-idea":2,"x-think":2} |
| intro-phone | loadMs=406，mb=10.7，reqs=28，fps=2.4 |
| office-phone | loadMs=44839，mb=1.94，reqs=22，calls=1290，tris=718342，geos=667，texs=69，meshes=7307，inst=14，lights=10，mats=1295，dpr=2，gfx=mid，dolls=35，floors=12，heap=225，fps=0.5 |
| sim-phone | ms=146，moved=8，total=35，stuck=[]，nan=[]，states={"off-work":27,"focus":1,"whiteboard":1,"spiral-eyes":1,"pantry-gossip":2,"ticket":1,"burnt-white":1,"anime-chat":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1302 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1290 偏高（手機目標 ≤400、電腦 ≤800）