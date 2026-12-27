# 螢火小島 Firefly Isle

0 元遊戲開發工具組的示範遊戲：Godot＋Blender＋LibreSprite＋Poly Haven＋Kenney＋sfxr（Bfxr）＋LMMS＋Git 全部串起來。
黃昏浮島上，小機器人要在 120 秒內收集 8 隻螢火蟲。鍵盤 WASD／方向鍵＋空白鍵、滑鼠點地面、手機觸控都能玩。

```bash
bash build.sh            # 從原始檔重建全部素材＋自動測試
bash build.sh --fetch    # 另外重新下載 Poly Haven／Kenney 素材
bash build.sh --export   # 再匯出網頁版與 Windows 版到 export/
```

用 Godot 4.8 直接打開 `game/project.godot` 也能玩。工具、安裝與做法見 [docs/GAMEDEV-TOOLKIT.md](../../docs/GAMEDEV-TOOLKIT.md)。素材授權：Poly Haven、Kenney 為 CC0，字型 Noto Sans CJK 為 OFL，各資料夾附 SOURCE.md。
