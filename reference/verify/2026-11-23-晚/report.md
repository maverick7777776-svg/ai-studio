# 自動驗證報告 2026-11-23T13:06:34.521Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=892，mb=10.7，reqs=28，fps=1.4 |
| office-desktop | loadMs=40033，mb=1.98，reqs=24，calls=1302，tris=802322，geos=667，texs=69，meshes=7505，inst=19，lights=9，mats=1399，dpr=1，gfx=high，dolls=35，floors=12，heap=225，fps=0.6 |
| sim-desktop | ms=484，moved=18，total=35，stuck=[]，nan=[]，states={"off-work":14,"x-think":2,"x-idea":2,"online-shopping":1,"go-home":3,"sweat":1,"not-quite":1,"meeting-room":2,"soul-leaving":1,"x-chuuni":1,"hand-over":1,"x-darksmile":1,"energy-drink":1,"stand-at-door":1,"anime-chat":1,"focus":1,"rooftop-cat":1} |
| intro-phone | loadMs=481，mb=10.7，reqs=28，fps=2.6 |
| office-phone | loadMs=43244，mb=1.98，reqs=24，calls=1392，tris=780092，geos=731，texs=75，meshes=7505，inst=19，lights=10，mats=1399，dpr=2，gfx=mid，dolls=35，floors=12，heap=212，fps=0.5 |
| sim-phone | ms=299，moved=19，total=35，stuck=[]，nan=[]，states={"off-work":14,"go-home":4,"coffee-first":1,"mushroom-corner":2,"fired-up":1,"public-lecture":1,"x-vanish":1,"x-printer":1,"x-idea":2,"meeting-room":1,"x-think":2,"sweat":1,"online-shopping":1,"headphones":2,"peek-boss":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1302 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1392 偏高（手機目標 ≤400、電腦 ≤800）