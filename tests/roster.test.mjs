// 3D 辦公室的名冊（dashboard/roster.js）要和 roles/*.json 一致：新增或改職位後要跑 node tools/studio.mjs dashboard 重新產生
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { rosterData } from '../tools/lib/dashboard.mjs';

test('dashboard/roster.js 與 roles/*.json 一致（3D 座位不寫死人數）', () => {
  const file = fileURLToPath(new URL('../dashboard/roster.js', import.meta.url));
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.window.__ROSTER__)), rosterData(), 'roster.js 過期了，請跑 node tools/studio.mjs dashboard');
});
