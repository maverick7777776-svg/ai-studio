# 原畫 → 2.5D 分層（dashboard/painted/）

把 Quan 核准的 2D 原畫直接變成可小範圍走動的場景，不重畫、不換色。

1. `depth.py <名稱> <原圖>`：Depth Anything V2 Small（ONNX，Apache-2.0）兩種解析度推深度後混合，輸出 `depth/<名稱>.npy`。
2. `layers.py <名稱> <原圖> <輸出資料夾> <門檻…>`：依深度切成 遠／中／近／前景 四層，被前景擋住的地方用較遠的像素推拉補底，輸出 `L*.webp`（含透明）、`D*.png`（層內深度）、`layers.json`。
3. `masks.py <名稱> <原圖> <輸出資料夾>`：動態遮罩 `M.png`（R 水面、G 燈火、B 葉子）、`Dall.png`（R 全圖深度、G 天空），並把亮燈位置寫進 `layers.json` 的 `glows`。

需要：onnxruntime、opencv-python-headless、scipy、Pillow，以及 Depth Anything V2 Small 的 `model.onnx`（不進 repo）。
檢視器：`dashboard/painted/painted.js`；場景動態：`scene-ferry.js`、`scene-yuyu.js`。
