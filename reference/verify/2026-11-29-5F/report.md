# 自動驗證報告 2026-11-28T21:01:03.778Z

嚴重 0・中 2・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=210，mb=10.7，reqs=28，fps=0.9 |
| office-desktop | loadMs=106360，mb=2.63，reqs=35，calls=1421，tris=881724，geos=757，texs=81，meshes=11372，inst=17，lights=10，mats=2004，dpr=1，gfx=high，dolls=64，floors=12，heap=286，fps=0.3 |
| sim-desktop | ms=203，moved=11，total=64，stuck=[]，nan=[]，states={"off-work":49,"x-think":2,"soul-leaving":2,"snot-bubble":2,"not-quite":1,"online-shopping":1,"x-idea":2,"instant-noodles":1,"x-bsod":1,"ticket":1,"headphones":2} |
| intro-phone | loadMs=673，mb=10.7，reqs=28，fps=1.4 |
| office-phone | loadMs=95324，mb=2.63，reqs=35，calls=1409，tris=797744，geos=757，texs=81，meshes=11372，inst=17，lights=10，mats=2004，dpr=2，gfx=mid，dolls=64，floors=12，heap=286，fps=0.2 |
| sim-phone | ms=480，moved=13，total=64，stuck=[]，nan=[]，states={"off-work":49,"anime-chat":2,"pantry-gossip":3,"x-doze":1,"x-think":2,"x-overtime":1,"x-idea":1,"pushed-back":1,"stone":1,"x-darksmile":1,"spiral-eyes":1,"nap-drool":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1421 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1409 偏高（手機目標 ≤400、電腦 ≤800）