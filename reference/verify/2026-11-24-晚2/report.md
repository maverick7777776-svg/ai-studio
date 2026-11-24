# 自動驗證報告 2026-11-24T14:39:18.101Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=129，mb=10.7，reqs=28，fps=1.1 |
| office-desktop | loadMs=78021，mb=2.49，reqs=32，calls=1284，tris=802202，geos=674，texs=69，meshes=7776，inst=47，lights=9，mats=1583，dpr=1，gfx=high，dolls=35，floors=12，heap=254，fps=0.3 |
| sim-desktop | ms=128，moved=9，total=35，stuck=[]，nan=[]，states={"off-work":22,"fired-up":1,"stamp-fist":1,"chant":1,"highest-praise":1,"oden":1,"box":1,"not-quite":1,"red-circles":1,"instant-noodles":1,"stretch":1,"boba":1,"focus":1,"coffee-first":1} |
| journey-desktop | loadMs=21655，mb=1.28，reqs=20，fps=0.4 |
| intro-phone | loadMs=6857，mb=10.7，reqs=28，fps=2.2 |
| office-phone | loadMs=60749，mb=2.49，reqs=32，calls=1272，tris=718222，geos=674，texs=69，meshes=7776，inst=47，lights=9，mats=1583，dpr=2，gfx=mid，dolls=35，floors=12，heap=269，fps=0.3 |
| sim-phone | ms=241，moved=10，total=35，stuck=["關口守"]，nan=[]，states={"off-work":22,"nap-drool":1,"go-home":1,"energy-drink":2,"sig":1,"onigiri":1,"x-doze":1,"x-printer":1,"x-think":1,"x-idea":2,"watch-show":1,"instant-noodles":1} |
| journey-phone | loadMs=18407，mb=1.28，reqs=20，fps=0.7 |

## 問題

- **中**｜大樓 desktop｜draw calls 1284 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1272 偏高（手機目標 ≤400、電腦 ≤800）