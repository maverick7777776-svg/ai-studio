# 自動驗證報告 2026-12-14T02:11:18.609Z

嚴重 0・中 3・輕 1

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=2149，mb=8.84，reqs=28，fps=1.9 |
| office-desktop | loadMs=43903，mb=3.84，reqs=64，calls=1043，tris=1010310，geos=627，texs=88，meshes=15992，inst=50，lights=9，mats=2670，dpr=1，gfx=high，dolls=100，floors=12，heap=386，fps=0.8 |
| sim-desktop | ms=1723，moved=84，total=100，stuck=[]，nan=[]，states={"p-read":1,"in-tray":1,"oden":2,"box":4,"focus":3,"go-home":5,"pantry-gossip":3,"x-vanish":1,"watch-show":2,"rooftop-cat":5,"x-meeting-listen":12,"gym-wipe":1,"peek-reaction":1,"x-think":3,"x-tsundere":3,"coffee-first":3,"x-printer":3,"sparkle":3,"x-meeting":2,"glasses-glint":1,"x-overtime":1,"gym-bench":2,"pushed-back":1,"sticky-notes":1,"meeting-room":3,"stand-at-door":2,"onigiri":1,"x-bsod":1,"whiteboard":1,"x-idea":3,"sig":1,"ticket":1,"gym-run":1,"gym-sprint":1,"gym-bike":1,"sweat":1,"stone":1,"mobile-game":1,"spiral-eyes":2,"public-lecture":1,"chairs-bed":1,"nap-drool":1,"x-faint":1,"angel-devil":1,"gym-trx":1,"stretch":1,"instant-noodles":3,"solitaire":1,"anime-chat":1,"x-compile":1,"soul-leaving":1,"x-proud":1} |
| intro-phone | loadMs=745，mb=8.84，reqs=28，fps=4.2 |
| office-phone | loadMs=40948，mb=3.84，reqs=64，calls=1160，tris=1082934，geos=688，texs=92，meshes=15992，inst=50，lights=9，mats=2670，dpr=2，gfx=mid，dolls=100，floors=12，heap=386，fps=0.7 |
| sim-phone | ms=1784，moved=86，total=100，stuck=[]，nan=[]，states={"p-read":1,"x-faint":1,"box":4,"solitaire":3,"focus":4,"headphones":1,"x-think":6,"x-vanish":1,"gym-elliptical":2,"menacing":1,"x-meeting-listen":12,"stand-at-door":2,"angel-devil":3,"go-home":3,"meeting-room":2,"stamp-fist":2,"instant-noodles":2,"coffee-first":4,"pineapple-cake":1,"x-meeting":1,"oden":3,"gym-bench":1,"x-idea":5,"gym-row":1,"pen-spin":2,"highest-praise":1,"gym-run":3,"gym-sprint":1,"peek-reaction":1,"rooftop-cat":4,"ticket":1,"gym-wipe":1,"soul-leaving":1,"public-lecture":1,"x-airhead":1,"boba":1,"x-zen":1,"x-chicken":1,"x-printer":1,"online-shopping":1,"gym-water":1,"x-overtime":1,"x-patrol":1,"onigiri":1,"chant":1,"gym-bike":1,"hand-over":2,"x-darksmile":1,"sticky-notes":1,"snot-bubble":1,"x-angry":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1043 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1160 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜輕點空白處沒有叫出控制（body.ui 沒加上）
- **輕**｜大樓 phone｜觸控目標小於 40px：dept:活動舞台 74×25、dept:訪客洽談（靜音包 154×25、dept:接待大廳 74×25