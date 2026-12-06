# 自動驗證報告 2026-11-25T04:42:54.718Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=1038，mb=8.84，reqs=28，fps=1.3 |
| office-desktop | loadMs=49728，mb=2.53，reqs=33，calls=1315，tris=834152，geos=704，texs=72，meshes=7780，inst=17，lights=9，mats=1643，dpr=1，gfx=high，dolls=35，floors=12，heap=254，fps=0.5 |
| sim-desktop | ms=694，moved=26，total=35，stuck=[]，nan=[]，states={"pen-spin":2,"box":3,"go-home":4,"pineapple-cake":3,"stand-at-door":1,"x-think":3,"x-idea":1,"instant-noodles":2,"whiteboard":2,"watch-show":1,"chairs-bed":1,"onigiri":1,"pantry-gossip":2,"pushed-back":1,"headphones":1,"online-shopping":1,"nap-drool":3,"mushroom-corner":1,"x-chicken":1,"x-patrol":1} |
| intro-phone | loadMs=492，mb=8.84，reqs=28，fps=3 |
| office-phone | loadMs=55292，mb=2.53，reqs=33，calls=1353，tris=778924，geos=736，texs=73，meshes=7780，inst=17，lights=9，mats=1643，dpr=2，gfx=mid，dolls=35，floors=12，heap=269，fps=0.4 |
| sim-phone | ms=845，moved=31，total=35，stuck=[]，nan=[]，states={"x-darksmile":1,"energy-drink":2,"onigiri":5,"nap-drool":3,"focus":2,"pineapple-cake":2,"sweat":2,"peek-reaction":1,"hand-over":1,"x-chicken":1,"go-home":3,"x-shock":1,"x-idea":1,"x-think":3,"not-quite":1,"highest-praise":1,"x-chuuni":1,"box":1,"pen-spin":1,"x-pudding":1,"stone":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1315 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1353 偏高（手機目標 ≤400、電腦 ≤800）