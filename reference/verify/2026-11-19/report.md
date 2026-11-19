# 自動驗證報告 2026-11-19T17:06:40.111Z

嚴重 0・中 3・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1458，mb=10.7，reqs=28，fps=1.4 |
| office-desktop | loadMs=39188，mb=1.77，reqs=17，calls=1366，tris=853826，geos=706，texs=72，meshes=6581，inst=13，lights=10，mats=1115，dpr=1，gfx=high，dolls=34，floors=12，heap=212，fps=0.5 |
| sim-desktop | ms=155，moved=7，total=34，stuck=[]，nan=[]，states={"anime-chat":1,"off-work":26,"hand-over":1,"pantry-gossip":2,"x-idea":2,"x-think":2} |
| journey-desktop | loadMs=19468，mb=1.28，reqs=20，fps=0.5 |
| intro-phone | loadMs=5811，mb=10.7，reqs=28，fps=2.6 |
| office-phone | loadMs=37419，mb=1.77，reqs=17，calls=1362，tris=770930，geos=710，texs=72，meshes=6581，inst=13，lights=10，mats=1115，dpr=2，gfx=mid，dolls=34，floors=12，heap=225，fps=0.4 |
| sim-phone | ms=203，moved=7，total=34，stuck=[]，nan=[]，states={"anime-chat":2,"off-work":26,"x-think":1,"x-ghostot":1,"box":1,"pantry-gossip":1,"soul-leaving":1,"highest-praise":1} |
| journey-phone | loadMs=15877，mb=1.28，reqs=20，fps=0.8 |

## 問題

- **中**｜大樓 desktop｜draw calls 1366 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 desktop、大樓 phone｜模擬 60 秒只有 7/34 位角色有移動，看起來太死
- **中**｜大樓 phone｜draw calls 1362 偏高（手機目標 ≤400、電腦 ≤800）