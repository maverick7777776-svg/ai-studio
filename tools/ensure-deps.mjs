// CI 修正（Duet PR #123 必補）：.github/workflows/test.yml 未安裝依賴就跑 npm test，
// office 測試 import three 會失敗。Muse GitHub App 無 workflows 權限（403），
// 無法直接改 workflow，故以 pretest 補裝：缺 three 時自動 npm ci，已裝則直接跳過。
// 待 App 取得 workflows 權限或由 GPT/Codex 推 workflow 的 npm ci 步驟後，可移除本檔與 pretest。
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

if (!fs.existsSync(new URL('../node_modules/three/package.json', import.meta.url))) {
  console.log('[ensure-deps] node_modules/three 不存在，執行 npm ci 安裝依賴…');
  const r = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['ci'], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
