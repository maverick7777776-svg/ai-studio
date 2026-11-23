# 自動驗證報告 2026-11-23T02:39:55.484Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=119，mb=8.84，reqs=28，fps=1.3 |
| office-desktop | loadMs=38963，mb=1.97，reqs=23，calls=1423，tris=896110，geos=755，texs=76，meshes=7471，inst=17，lights=9，mats=1369，dpr=1，gfx=high，dolls=35，floors=12，heap=225，fps=0.5 |
| sim-desktop | ms=583，moved=33，total=35，stuck=[]，nan=[]，states={"x-idea":2,"go-home":3,"stretch":1,"mobile-game":1,"x-think":2,"sticky-notes":1,"pineapple-cake":1,"focus":2,"sig":2,"x-pudding":1,"onigiri":1,"hand-over":2,"boba":2,"chairs-bed":1,"peek-boss":1,"soul-leaving":1,"x-meeting-listen":7,"x-meeting":2,"box":1,"x-ghostot":1} |
| intro-phone | loadMs=457，mb=8.84，reqs=28，fps=2.7 |
| office-phone | loadMs=40480，mb=1.97，reqs=23，calls=1411，tris=812274，geos=755，texs=76，meshes=7471，inst=17，lights=9，mats=1369，dpr=2，gfx=mid，dolls=35，floors=12，heap=212，fps=0.5 |
| sim-phone | ms=483，moved=30，total=35，stuck=[]，nan=[]，states={"peek-boss":1,"coffee-first":5,"stamp-fist":1,"go-home":1,"meeting-room":1,"whiteboard":1,"x-faint":1,"anime-chat":1,"soul-leaving":1,"x-meeting":4,"x-meeting-listen":13,"box":1,"x-zen":1,"online-shopping":1,"pantry-gossip":1,"x-airhead":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1423 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1411 偏高（手機目標 ≤400、電腦 ≤800）