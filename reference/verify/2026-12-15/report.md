# 自動驗證報告 2026-12-15T01:15:46.929Z

嚴重 0・中 3・輕 0

## 數據（雲端 swiftshader，幀數只當相對比較）

| 項目 | 數值 |
|---|---|
| intro-desktop | loadMs=104，mb=8.84，reqs=28，fps=2 |
| office-desktop | loadMs=40336，mb=4.03，reqs=77，calls=1328，tris=1081960，geos=774，texs=95，meshes=16693，inst=56，lights=9，mats=2795，dpr=1，gfx=high，dolls=100，floors=12，heap=410，fps=1 |
| sim-desktop | ms=2773，moved=90，total=100，stuck=["引航令","舒筋師"]，nan=[]，states={"ticket":2,"gym-row":2,"rooftop-cat":1,"pushed-back":1,"not-quite":1,"menacing":2,"gym-curl":3,"gym-machine":6,"focus":4,"gym-bike":3,"coffee-first":4,"pantry-gossip":3,"gym-wipe":3,"x-meeting":4,"instant-noodles":1,"x-tsundere":1,"x-darksmile":2,"x-meeting-listen":3,"box":3,"gym-bench":3,"x-idea":3,"x-think":3,"gym-run":4,"oden":2,"gym-squat":1,"solitaire":1,"x-angry":1,"go-home":3,"energy-drink":1,"angel-devil":2,"onigiri":2,"gym-sprint":1,"whiteboard":1,"mobile-game":1,"gym-stretch":3,"x-scold":1,"gym-water":1,"gym-air":1,"peek-boss":1,"gym-rope":1,"gym-coach":1,"sweat":1,"anime-chat":1,"x-pudding":1,"boba":1,"spiral-eyes":1,"gym-elliptical":2,"x-doze":1,"glasses-glint":1,"x-bsod":1,"highest-praise":1,"in-tray":1,"sticky-notes":1} |
| intro-phone | loadMs=579，mb=8.84，reqs=28，fps=4.6 |
| office-phone | loadMs=41477，mb=4.03，reqs=77，calls=1216，tris=1020050，geos=705，texs=91，meshes=16728，inst=67，lights=9，mats=2803，dpr=2，gfx=mid，dolls=100，floors=12，heap=386，fps=0.9 |
| sim-phone | ms=2354，moved=87，total=100，stuck=["煮茶人"]，nan=[]，states={"stretch":1,"x-patrol":1,"pantry-gossip":3,"coffee-first":5,"x-airhead":3,"soul-leaving":2,"box":3,"x-vanish":2,"go-home":4,"x-meeting-listen":3,"x-meeting":1,"gym-machine":4,"gym-run":4,"x-bsod":3,"sweat":1,"spiral-eyes":1,"gym-rope":1,"oden":4,"gym-stretch":5,"gym-elliptical":2,"onigiri":1,"focus":1,"angel-devil":1,"gym-water":1,"x-shock":3,"gym-squat":2,"x-fakework":1,"chairs-bed":2,"x-think":3,"pineapple-cake":1,"gym-wipe":2,"x-tsundere":1,"x-angry":1,"peek-boss":1,"gym-sprint":1,"x-pudding":1,"gym-air":1,"meeting-room":1,"stand-at-door":1,"gym-bench":3,"rooftop-cat":3,"gym-trx":1,"gym-curl":2,"x-idea":2,"gym-bike":2,"snot-bubble":1,"x-zen":1,"stamp-fist":2,"solitaire":1,"pen-spin":1,"x-compile":1,"gym-row":1} |

## 問題

- **中**｜大樓 desktop｜draw calls 1328 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜draw calls 1216 偏高（手機目標 ≤400、電腦 ≤800）
- **中**｜大樓 phone｜輕點空白處沒有叫出控制（body.ui 沒加上）