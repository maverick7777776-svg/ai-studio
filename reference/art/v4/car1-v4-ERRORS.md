# car1-v4｜B ERRORS

2026-11-18。本輪三次內建 GPT 圖片生成均回傳成功，沒有生圖工具錯誤原文可登錄。

## 環境錯誤原文

嘗試只讀核實 Git 狀態與分支，兩次皆回傳：
```text
fatal: gitfile does not point to a valid repository: C:/Users/Youqu/ai-studio-trainplans/.git
```
未修復 .git，沒有執行任何 Git 寫入。

起始確認 README 路徑時：
```text
Get-Item : 找不到 'C:\Users\Youqu\ai-studio-trainplans\reference\art\v4\README.md' 路徑，因為它不存在。
```
因此只建立本輪 B 的 README，未覆寫 A/C 紀錄。

檢查可選外觀基準圖時：
```text
以 "1" 引數呼叫 "FromFile" 時發生例外狀況: "C:\Users\Youqu\ai-studio-trainplans\reference\art\v3\01-train-exterior.png"
```
該檔不存在；本輪為室內且不畫外部車頭，實際只附使用者指定的兩張定調圖。

## 視覺檢查未通過（人工觀察，非工具錯誤）

- 第 1 次：人物偏大，遠端分組節奏仍擁擠。
- 第 2 次：額外窗柱壁燈不符僅間接光，遠端分組仍不清楚。
- 第 3 次：座椅未全部明確朝窗外 30°，遠端遮擋使 24 席總數不能可靠核實；與 A/C 僅同方向構圖，不能保證精確同鏡位。
- 三次原生尺寸均未達提示詞指定的精確 16:9；選定圖實測 1672×941。禁止程式修改圖片，故保留原尺寸。
- 已達本輪三次生成上限，保留第 3 次供檢視，README 狀態標 error，未宣稱全部規格通過。

