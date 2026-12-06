#!/usr/bin/env bash
# 確保有一個 Xvfb 虛擬螢幕（:77）；xvfb-run 在某些容器會卡住，改用常駐 Xvfb。
if ! xdpyinfo -display :77 >/dev/null 2>&1 && ! pgrep -f "Xvfb :77" >/dev/null; then
  (Xvfb :77 -screen 0 1920x1920x24 -nolisten tcp >/dev/null 2>&1 &)
  sleep 2
fi
export DISPLAY=:77
