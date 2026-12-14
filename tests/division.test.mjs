// 分工規則（2026-12-14 老闆）：AI 寫程式與貼圖草稿；人負責迭代、品檢、企劃、行銷；行銷立案時就配好。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DIVISION, ownerOf, marketingErrors, internalMarketing, charterMarkdown } from '../tools/lib/division.mjs';
import { validateProject, loadRegistry, readJSON, p } from '../tools/lib/core.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const full = { owner: 'Quan', audience: '新手玩家', message: '一句話', channels: ['官網'], launch: '上線當天', metric: '完成數' };

test('division: AI 只有寫程式與貼圖草稿，其餘四項歸人', () => {
  assert.deepEqual(DIVISION.ai.map((t) => t.id), ['code', 'sticker-draft']);
  assert.deepEqual(DIVISION.human.map((t) => t.id), ['iterate', 'qc', 'plan', 'marketing']);
  assert.equal(ownerOf('code'), 'ai'); assert.equal(ownerOf('sticker-draft'), 'ai');
  for (const k of ['iterate', 'qc', 'plan', 'marketing']) assert.equal(ownerOf(k), 'human');
  assert.equal(ownerOf('不在表上'), null);
});

test('division: 行銷六欄缺一不可；負責人要是人；對外要寫紅線', () => {
  assert.deepEqual(marketingErrors(full), []);
  assert.match(marketingErrors(undefined)[0], /立案時就配好/);
  for (const k of Object.keys(full)) { const m = { ...full }; delete m[k]; assert.ok(marketingErrors(m).some((e) => e.includes(`marketing.${k}`)), k); }
  assert.ok(marketingErrors({ ...full, channels: [] }).length);
  assert.ok(marketingErrors({ ...full, owner: 'growth' }, { roleIds: ['growth'] }).some((e) => /要填人/.test(e)));
  assert.ok(marketingErrors({ ...full, aiSupport: 'nobody' }, { roleIds: ['growth'] }).some((e) => /aiSupport/.test(e)));
  assert.ok(marketingErrors({ ...full, external: true }).some((e) => /redLine/.test(e)));
  assert.deepEqual(marketingErrors({ ...full, external: true, redLine: '對外發文需老闆明確同意' }), []);
});

test('division: validateProject 擋下沒有行銷的項目；內部項目自動配置可過', () => {
  const base = { id: 'x-test', name: '測試', kind: 'task', brief: '做一件事' };
  assert.ok(validateProject(base).some((e) => /marketing/.test(e)));
  assert.deepEqual(validateProject({ ...base, marketing: internalMarketing('測試') }), []);
});

test('division: 已登記的項目都已補好行銷，立案單存在', () => {
  for (const entry of loadRegistry().projects) {
    const pr = readJSON(p(entry.config));
    assert.deepEqual(marketingErrors(pr.marketing), [], entry.id);
    assert.equal(pr.division, 'studio-default', entry.id);
    const charter = fs.readFileSync(p('projects', entry.id, 'CHARTER.md'), 'utf8');
    assert.match(charter, /行銷（立案時就配好）/); assert.match(charter, /\| 寫程式 \| AI \|/); assert.match(charter, /\| 品檢 \| 人 \|/);
  }
});

test('division: studio register 沒帶行銷就不准立案（不會寫檔）', () => {
  const before = fs.readFileSync(p('projects', 'registry.json'), 'utf8');
  const r = spawnSync(process.execPath, ['tools/studio.mjs', 'register', 'zz-no-marketing', '--name', '測試', '--github', 'a/b'], { cwd: ROOT, encoding: 'utf8' });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /行銷/);
  assert.equal(fs.readFileSync(p('projects', 'registry.json'), 'utf8'), before);
  assert.ok(!fs.existsSync(p('projects', 'zz-no-marketing')));
});

test('division: 角色簡報帶分工與行銷配置', async () => {
  const { divisionLine } = await import('../tools/lib/runner.mjs');
  const s = divisionLine({ marketing: { ...full, external: true, redLine: '需同意' } });
  assert.match(s, /AI 負責寫程式與貼圖草稿/); assert.match(s, /不要替人拍板/); assert.match(s, /對外發文需老闆同意/);
  assert.match(charterMarkdown({ name: 'X', marketing: full }, { date: '2026-12-15' }), /- 受眾：新手玩家/);
});
