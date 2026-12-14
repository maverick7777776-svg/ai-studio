# Astra63 效能紀錄（Duet PR #123 必補，2026-12-14）

## 誠實結論
- 本機（Muse VM）無 GPU（無 /dev/dri、無 nvidia-smi），只有 SwiftShader 軟體繪圖，**無法做真機/GPU 量測，未達、也不假裝 60 FPS**。
- 既有證據（projects/astra63/evidence/final.json、measured.json，HeadlessChrome 156、SwiftShader、1177x653、dpr 1）：
  - final：15 場景 FPS 26.8–59.3，近景 coach 44.6/50.2、library 49.9/40.1、markets 38.6/32.9、meeting 26.8（最慢）、training 35.3；p95 frame 17.2–46.8ms。
  - measured：16 場景 FPS 25.4–56.7，meeting 25.4 最慢。
  - release（較早）：多場景 18.8–33，顯示量測波動大、軟體繪圖不穩定。
- 三角形量低（多數場景 11k–38k）、draw calls 5–8，主執行緒 simulation/webgl/overlay 皆 <1ms（measured coach），瓶頸在軟體光柵化而非 JS；真機 GPU 預期大幅高於此，但**未實測前不宣稱**。

## 待做（交 GPT Astra 6.3 / Codex，Muse 不寫程式）
1. 真機/GPU 量測：老闆手機或有 GPU 環境開 dashboard/yuyu-office/astra/，記錄 renderer、FPS、p95，寫回本檔。
2. LOD 降特效：meeting/markets 近景優先降粒子、陰影、解析度（dpr 上限）、遠景角色簡化；降特效不降功能，手機自動降級。
3. 目標 p95 ≤16.7ms（60 FPS）以真機數字為準。
