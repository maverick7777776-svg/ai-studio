# 自動驗證報告 2026-12-14T13:04:35.083Z

嚴重 0・中 2・輕 1

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=144，mb=10.7，reqs=28，fps=1.7 |
| office-desktop | loadMs=44389，mb=3.85，reqs=64，calls=791，tris=829358，geos=451，texs=82，meshes=16026，inst=60，lights=10，mats=2682，dpr=1，gfx=high，dolls=100，floors=12，heap=410，fps=0.8 |
| sim-desktop | ms=519，moved=36，total=100，stuck=[]，nan=[]，states={"off-work":47,"boba":1,"stamp-fist":3,"hand-over":1,"sparkle":2,"solitaire":1,"x-doze":3,"instant-noodles":2,"box":2,"sweat":1,"highest-praise":1,"x-think":1,"focus":1,"soul-leaving":2,"mobile-game":2,"meeting-room":3,"x-shock":1,"coffee-first":1,"gym-wipe":1,"x-faint":1,"x-scold":1,"oden":1,"go-home":3,"pen-spin":1,"watch-show":1,"red-circles":1,"stone":2,"not-quite":1,"energy-drink":1,"snot-bubble":1,"sig":3,"angel-devil":1,"gym-coach":1,"x-airhead":1,"x-meeting":1,"pineapple-cake":1,"onigiri":1,"x-bsod":1} |
| intro-phone | loadMs=747，mb=10.7，reqs=28，fps=2.9 |
| office-phone | loadMs=47341，mb=3.85，reqs=64，calls=857，tris=861722，geos=491，texs=83，meshes=16026，inst=60，lights=10，mats=2682，dpr=2，gfx=mid，dolls=100，floors=12，heap=410，fps=0.7 |
| sim-phone | ms=958，moved=40，total=100，stuck=[]，nan=[]，states={"off-work":47,"snot-bubble":1,"gym-squat":1,"x-vanish":2,"x-think":5,"x-compile":1,"go-home":3,"box":3,"stretch":2,"x-airhead":2,"mushroom-corner":1,"ticket":1,"sticky-notes":1,"x-bsod":1,"sweat":1,"x-fakework":1,"x-idea":4,"x-proud":1,"x-pudding":1,"boba":2,"stand-at-door":1,"soul-leaving":2,"stamp-fist":1,"sig":2,"chant":1,"x-zen":1,"x-tsundere":1,"peek-reaction":1,"x-shock":1,"energy-drink":1,"gym-coach":1,"sparkle":1,"rooftop-cat":2,"menacing":1,"coffee-first":1,"instant-noodles":1} |

## 問題

- **中**｜大樓 phone｜draw calls 857 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜輕點空白處沒有叫出控制（body.ui 沒加上）
- **輕**｜大樓 phone｜觸控目標小於 40px：dept:活動舞台 74×25、dept:訪客洽談（靜音包 154×25、dept:接待大廳 74×25