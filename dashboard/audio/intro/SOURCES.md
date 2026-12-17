# 開場聲音來源

全部來自 Mixkit（https://mixkit.co），下載日期 2026-11-20（台北時間）。

- 配樂：Mixkit Stock Music Free License。可以免費用在影片和作品裡，不必標示作者；不能把音樂單獨拿去賣或散布。
- 音效：Mixkit Sound Effects Free License。可以免費商用，不必標示作者。

授權全文：https://mixkit.co/license/

| 檔名 | 原始名稱 | Mixkit 編號 | 處理 |
|---|---|---|---|
| music.mp3 | A New Life（Eugenio Mininni，Film Score） | music 543 | 取 0–96 秒；前 24.5 秒漸弱段加大音量，讓開頭聽得到；限幅；90 秒起淡出 |
| amb-day.mp3 | Morning birds | sfx 2472 | 取 30 秒循環 |
| amb-night.mp3 | Crickets at night in nature | sfx 2475 | 取 30 秒循環 |
| amb-city.mp3 | Urban park and traffic | sfx 2932 | 取 24 秒循環 |
| amb-breeze.mp3 | Breeze through the trees | sfx 2427 | 取 12 秒循環 |
| room-lobby.mp3 | Hotel lobby crowd ambience and footsteps | sfx 365 | 1F 大廳 |
| f-B2.mp3 | Industrial machine hum | sfx 2504 | B2 機房 |
| f-B1.mp3 | Car start ignition | sfx 1559 | B1 停車場 |
| f-2F.mp3 | Writing scribble on paper | sfx 2369 | 2F 學習層 |
| f-3F.mp3 | Browsing book by pages | sfx 1099 | 3F 研究圖書館 |
| f-4F.mp3 | Typing on a laptop keyboard | sfx 2531 | 4F 開發區 |
| f-5F.mp3 | Camera shutter click | sfx 1133 | 5F 攝影棚 |
| f-6F.mp3／f-6Fb.mp3 | Restaurant crowd talking ambience／Glasses clinking | sfx 444／2836 | 6F 咖啡吧 |
| f-7F.mp3 | Papers being moved or wrinkling | sfx 2379 | 7F 彈性辦公 |
| f-8F.mp3 | Pouring water in a glass | sfx 2826 | 8F 靜修層 |
| f-9F.mp3／f-9Fb.mp3 | Frying fish on a hot pan／Cutting hard vegetables with knife | sfx 123／136 | 9F 廚房 |
| f-RF.mp3 | Breeze through the trees | sfx 2427 | 屋頂花園 |
| w1–w5.mp3 | Cinematic whoosh fast transition／Air woosh／Quick air woosh／Whoosh wind sweep／Cinematic transition wind swoosh | sfx 1492／1489／2605／2632／1468 | 剪點風切聲，峰值對準剪點 |
| riser.mp3 | Cinematic trailer riser | sfx 790 | 鼓點進來前 2.5 秒 |
| impact.mp3 | Cinematic whoosh deep impact | sfx 1143 | 穿進大廳那一拍 |
| bell.mp3 | Relaxing bell chime | sfx 3109 | 片名 |
| sparkle.mp3 | Magic glitter shot | sfx 2353 | 片名 |

全部用 ffmpeg 剪段、淡入淡出、音量對齊（環境音約 -24 LUFS），44.1 kHz，128 kbps（配樂 192 kbps），去掉 metadata。
