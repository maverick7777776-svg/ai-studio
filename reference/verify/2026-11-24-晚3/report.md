# 自動驗證報告 2026-11-24T14:59:22.826Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=112，mb=10.7，reqs=28，fps=1.4 |
| office-desktop | loadMs=60544，mb=2.49，reqs=32，calls=1390，tris=862118，geos=740，texs=75，meshes=7680，inst=19，lights=10，mats=1547，dpr=1，gfx=high，dolls=35，floors=12，heap=269，fps=0.5 |
| sim-desktop | ms=381，moved=9，total=35，stuck=[]，nan=[]，states={"off-work":24,"fired-up":1,"instant-noodles":1,"in-tray":2,"focus":1,"online-shopping":1,"rooftop-cat":1,"soul-leaving":1,"x-think":1,"x-fakework":1,"go-home":1} |
| intro-phone | loadMs=529，mb=10.7，reqs=28，fps=2.9 |
| office-phone | loadMs=53289，mb=2.49，reqs=32，calls=1272，tris=718222，geos=674，texs=69，meshes=7654，inst=19，lights=9，mats=1533，dpr=2，gfx=mid，dolls=35，floors=12，heap=269，fps=0.4 |
| sim-phone | ms=172，moved=8，total=35，stuck=[]，nan=[]，states={"off-work":24,"instant-noodles":1,"sig":1,"in-tray":1,"x-overtime":1,"pushed-back":1,"x-patrol":1,"box":2,"x-think":1,"glasses-glint":1,"coffee-first":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1390 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1272 偏高（手機目標 ≤400、電腦 ≤800）