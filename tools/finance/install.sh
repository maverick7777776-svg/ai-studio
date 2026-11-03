#!/usr/bin/env bash
# 把金融辦公室技能包裝到這台電腦的 Claude Code（~/.claude）。
# 用法：
#   bash tools/finance/install.sh            # 安裝 skills / agents / commands 到 ~/.claude
#   bash tools/finance/install.sh --update   # 先從官方 repo 抓最新版更新 vendor/financial-services
# 只複製檔案，不會覆蓋同名的既有技能；不安裝任何付費資料連接器。
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/vendor/financial-services"
DEST="${CLAUDE_HOME:-$HOME/.claude}"

if [[ "${1:-}" == "--update" ]]; then
  TMP="$(mktemp -d)"
  git clone -q --depth 1 https://github.com/anthropics/financial-services "$TMP/fs"
  rm -rf "$SRC/skills" "$SRC/agents" "$SRC/commands"
  mkdir -p "$SRC/skills" "$SRC/agents" "$SRC/commands"
  find "$TMP/fs/plugins/agent-plugins" "$TMP/fs/plugins/vertical-plugins" -name SKILL.md -print0 |
    while IFS= read -r -d '' f; do d="$(dirname "$f")"; n="$(basename "$d")"
      [[ "$n" == skill-creator ]] && continue
      [[ -d "$SRC/skills/$n" ]] || cp -r "$d" "$SRC/skills/$n"; done
  cp "$TMP"/fs/plugins/agent-plugins/*/agents/*.md "$SRC/agents/"
  find "$TMP/fs/plugins/agent-plugins" "$TMP/fs/plugins/vertical-plugins" -path '*/commands/*.md' -print0 |
    while IFS= read -r -d '' f; do n="$(basename "$f")"; [[ -f "$SRC/commands/$n" ]] || cp "$f" "$SRC/commands/$n"; done
  cp "$TMP/fs/LICENSE" "$SRC/LICENSE"
  echo "已更新到官方 $(git -C "$TMP/fs" log -1 --format='%h %cs')，記得同步改 SOURCE.md 的版本號。"
  rm -rf "$TMP"
fi

mkdir -p "$DEST/skills" "$DEST/agents" "$DEST/commands"
SKILLDIRS=("$SRC"/skills/*/ "$ROOT"/skills/finance-office/*/)
added=0; skipped=0
for d in "${SKILLDIRS[@]}"; do n="$(basename "$d")"
  if [[ -e "$DEST/skills/$n" ]]; then skipped=$((skipped+1)); else cp -r "$d" "$DEST/skills/$n"; added=$((added+1)); fi
done
for kind in agents commands; do
  for f in "$SRC/$kind"/*.md; do n="$(basename "$f")"
    if [[ -e "$DEST/$kind/$n" ]]; then skipped=$((skipped+1)); else cp "$f" "$DEST/$kind/$n"; added=$((added+1)); fi
  done
done
echo "完成：新增 $added 個，已存在略過 $skipped 個（位置 $DEST）。重開 Claude Code 後生效。"
