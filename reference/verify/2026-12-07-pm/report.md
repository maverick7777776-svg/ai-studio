# 自動驗證報告 2026-12-07T13:09:26.891Z

嚴重 0・中 1・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=129，mb=10.7，reqs=28，fps=2.1 |
| office-desktop | loadMs=34036，mb=2.88，reqs=48，calls=777，tris=828272，geos=443，texs=82，meshes=11820，inst=79，lights=10，mats=2282，dpr=1，gfx=high，dolls=64，floors=12，heap=322，fps=1 |
| sim-desktop | ms=351，moved=26，total=64，stuck=["問霧人"]，nan=[]，states={"off-work":28,"nap-drool":1,"soul-leaving":2,"boba":1,"focus":1,"box":4,"mushroom-corner":1,"chant":2,"x-idea":4,"x-think":2,"x-vanish":1,"headphones":2,"oden":1,"menacing":1,"instant-noodles":2,"peek-reaction":1,"highest-praise":1,"x-ghostot":1,"sig":1,"not-quite":1,"energy-drink":1,"x-meeting":1,"meeting-room":1,"x-shock":1,"pushed-back":1,"x-angry":1} |
| intro-phone | loadMs=480，mb=10.7，reqs=28，fps=4.2 |
| office-phone | loadMs=36644，mb=2.88，reqs=48，calls=847，tris=861842，geos=484，texs=85，meshes=11820，inst=79，lights=10，mats=2282，dpr=2，gfx=mid，dolls=64，floors=12，heap=322，fps=0.9 |
| sim-phone | ms=582，moved=32，total=64，stuck=[]，nan=[]，states={"off-work":28,"oden":1,"rooftop-cat":1,"watch-show":1,"x-zen":1,"focus":2,"mushroom-corner":1,"public-lecture":1,"online-shopping":1,"go-home":5,"x-doze":1,"solitaire":1,"box":1,"x-overtime":1,"x-idea":2,"x-think":3,"chant":1,"coffee-first":1,"pen-spin":1,"x-pudding":1,"x-compile":1,"instant-noodles":1,"sweat":1,"stone":1,"onigiri":1,"x-faint":1,"x-bsod":1,"x-fakework":1,"energy-drink":1} |

## 問題

- **中**｜大樓 phone｜draw calls 847 偏高（手機目標 ≤400、電腦 ≤800）