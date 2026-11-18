# y1｜錯誤與未通過項目

2026-11-18 續作：#18、#20、#26。內建圖片工具本輪8次呼叫皆有回傳圖片，沒有工具執行例外原文；以下是實際尺寸檢核原文與人工目視未通過紀錄，兩者不混稱 API 錯誤。

## 尺寸檢核原文

讀取 PNG IHDR 的寬高後，以 width*9 與 height*16 驗證；僅讀檔，沒有修改任何圖片。

```text
ASPECT_RATIO_MISMATCH: 18-blank-station.png: actual=1672x941; expected=16:9; width*9=15048; height*16=15056
ASPECT_RATIO_MISMATCH: 20-hq-exterior.png: actual=1672x941; expected=16:9; width*9=15048; height*16=15056
ASPECT_RATIO_MISMATCH: 26-hotel-exterior.png: actual=1672x941; expected=16:9; width*9=15048; height*16=15056
ASPECT_RATIO_MISMATCH: y1-18-attempt-2.png: actual=1672x941; expected=16:9; width*9=15048; height*16=15056
ASPECT_RATIO_MISMATCH: y1-20-attempt-1.png: actual=1672x941; expected=16:9; width*9=15048; height*16=15056
ASPECT_RATIO_MISMATCH: y1-20-attempt-2.png: actual=1672x941; expected=16:9; width*9=15048; height*16=15056
ASPECT_RATIO_MISMATCH: y1-26-attempt-1.png: actual=1672x941; expected=16:9; width*9=15048; height*16=15056
ASPECT_RATIO_MISMATCH: y1-26-attempt-2.png: actual=1672x941; expected=16:9; width*9=15048; height*16=15056
```

寬度1672≥1536通過。比例非常接近但不等於16:9，未作四捨五入認證。三張皆保留工具原檔，禁止後製的限制優先遵守。

## 生成／驗收紀錄

| 圖 | 次數 | 目視問題或尺寸重試 | 處理 |
|---|---|---|---|
| #18 | 全批1，上一輪 | 舊草稿，本輪看過，沒有上一輪完整工具紀錄 | 不當成品；保留。 |
| #18 | 全批2，本輪1 | 尺面出現數字；站房及未走過區域提前上色；1672×941 | 保留 attempt-2，內建工具修正。 |
| #18 | 全批3，本輪2 | 灰白站房與窄彩色路徑改善；尺面細微痕跡仍不確定；指定1536×864仍輸出1672×941 | 選定；達3次停止，仍未全過。 |
| #20 | 1 | 明顯只有3層，要求4層；1672×941 | 保留 attempt-1，工具補正。 |
| #20 | 2 | 4層修正完成，但北側凹形被遮蔽；1672×941 | 保留 attempt-2，工具調整視角。 |
| #20 | 3 | 凹形可見、4層；兩翼精確比例及電梯獨立井道不確定；再次要求2048×1152仍輸出1672×941 | 選定；達3次停止。 |
| #26 | 1 | 內容目視可用；指定2048×1152仍輸出1672×941 | 保留 attempt-1，重試原生尺寸。 |
| #26 | 2 | 指定1536×864仍輸出1672×941 | 保留 attempt-2，再試。 |
| #26 | 3 | 指定1792×1008仍輸出1672×941 | 選定；達3次停止。 |

未因尺寸失敗啟用 CLI、外部 API、瀏覽器、程式裁切或其他繪圖方法。沒有修改既有圖、既有 README 或平面圖。

## 環境診斷原文（非生圖錯誤）

唯讀分支查詢 git branch --show-current 回傳：

```text
fatal: gitfile does not point to a valid repository: C:/Users/Youqu/ai-studio-trainplans/.git
```

因此本輪沒有宣稱已驗證分支名稱，也未對 Git 設定做修復。

