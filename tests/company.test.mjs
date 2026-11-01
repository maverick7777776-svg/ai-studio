// 組織（23 角色、部門、裁決）與公司制度（KPI、週會燈號、呈報）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-co-'));
const STUDIO = path.join(TMP, 'ai-studio');
for (const d of ['roles', 'workflows', 'tools', 'memory']) fs.cpSync(path.join(REAL, d), path.join(STUDIO, d), { recursive: true });
fs.copyFileSync(path.join(REAL, 'studio.config.json'), path.join(STUDIO, 'studio.config.json'));
fs.rmSync(path.join(STUDIO, 'memory', 'ledger'), { recursive: true, force: true });
process.env.STUDIO_ROOT = STUDIO;
const core = await import('../tools/lib/core.mjs');
const hr = await import('../tools/lib/hr.mjs');
test.after(() => fs.rmSync(TMP, { recursive: true, force: true }));

test('名冊：23 位角色、6 個部門，主管與上級關係都對得上', () => {
  const roles = core.loadRoles();
  const config = core.loadConfig();
  assert.equal(roles.length, 23);
  assert.equal(config.departments.length, 6);
  assert.deepEqual(core.validateDepartments(roles, config), []);
  const by = Object.fromEntries(roles.map((r) => [r.id, r]));
  assert.equal(by.builder.name, '龍骨匠');
  assert.equal(by.artist.name, '紙紋師');
  assert.equal(by.artist.engine, 'codex');
  assert.equal(by.gatekeeper.name, '千渠閘印師');
  assert.equal(by.gatekeeper.reviewComplexity, 'complex');
  for (const r of roles) {
    assert.ok(r.mind.asks && r.mind.values && r.mind.saysNoWhen, `${r.id} 缺獨立思維`);
    assert.ok(r.mind.arguesWith.every((x) => by[x]), `${r.id} 的 arguesWith 指到不存在的角色`);
    const prompt = fs.readFileSync(path.join(STUDIO, 'roles', 'prompts', `${r.id}.md`), 'utf8');
    assert.match(prompt, /先各自寫/);
    assert.match(prompt, /異議/);
  }
});

test('名冊：arguesWith 指到不存在的角色會被擋下', () => {
  const roles = core.loadRoles();
  const bad = { ...roles.find((r) => r.id === 'tester') };
  bad.mind = { ...bad.mind, arguesWith: ['nobody'] };
  const errs = core.validateRole(bad, roles, core.loadConfig());
  assert.ok(errs.some((e) => /arguesWith/.test(e)), JSON.stringify(errs));
});

test('裁決：部門內找主管、跨部門找城舵公、進主河找 Quan', () => {
  const roles = core.loadRoles();
  const config = core.loadConfig();
  assert.equal(core.arbiterFor('verifier', 'tester', roles, config).name, '千渠閘印師');
  assert.equal(core.arbiterFor('copywriter', 'verifier', roles, config).name, '城舵公');
  assert.equal(core.arbiterFor('gatekeeper', 'tester', roles, config).name, '城舵公'); // 牽涉主管本人
  const main = core.arbiterFor('verifier', 'tester', roles, config, 'deploy');
  assert.equal(main.by, 'owner');
  assert.equal(main.name, 'Quan');
});

test('制度：ISO 週與等級線', () => {
  assert.equal(hr.isoWeek('2026-11-01'), '2026-W44');
  assert.equal(hr.isoWeek('2026-11-02'), '2026-W45');
  assert.equal(hr.isoWeek('2026-12-31'), '2026-W53');
  const cut = hr.loadPolicy().grade_cutoffs;
  assert.equal(hr.grade(95, cut), 'A');
  assert.equal(hr.grade(80, cut), 'B');
  assert.equal(hr.grade(65, cut), 'C');
  assert.equal(hr.grade(10, cut), 'D');
  assert.equal(hr.grade(null, cut), null);
});

const step = (role, status, extra = {}) => ({ id: `${role}-${Math.random()}`, role, status, startedAt: '2026-11-03T02:00:00Z', ...extra });

test('KPI：從任務紀錄算，量不到的項目標未量測，不編數字', () => {
  const runs = [{ projectId: 'p', steps: [step('tester', 'done'), step('tester', 'done', { revisions: 1 }), step('tester', 'error'), step('tester', 'error', { envFailure: true })] }];
  const k = hr.kpiFor('tester', '2026-W45', { runs });
  assert.equal(k.assigned, 4);
  assert.equal(k.done, 2);
  assert.equal(k.errors, 1); // 環境錯誤不算角色的錯
  assert.equal(k.reworked, 1);
  assert.deepEqual(k.unmeasured.sort(), ['efficiency', 'independent_judgment']);
  assert.ok(k.score > 0 && k.score < 100);
  assert.equal(hr.kpiFor('tester', '2026-W40', { runs }).score, null);
});

test('週會燈號：A/B 綠、第一次 D 黃、連續兩週 D 紅；不強制排名', () => {
  const runs = [{ projectId: 'p', steps: [step('tester', 'error'), step('tester', 'error'), step('verifier', 'done'), step('verifier', 'done')] }];
  let rv = hr.weeklyReview('2026-W45', { runs });
  assert.equal(rv.rows.find((r) => r.role === 'verifier').light, 'green');
  assert.equal(rv.rows.find((r) => r.role === 'tester').light, 'yellow');
  const lf = path.join(STUDIO, 'memory', 'hr', 'ledger', 'tester.json');
  const led = JSON.parse(fs.readFileSync(lf, 'utf8'));
  led.grades = [{ week: '2026-W44', score: 10, grade: 'D' }];
  fs.writeFileSync(lf, JSON.stringify(led));
  rv = hr.weeklyReview('2026-W45', { runs });
  assert.equal(rv.rows.find((r) => r.role === 'tester').light, 'red');
  const { file } = hr.writeWeekly('2026-W45', { runs });
  const md = fs.readFileSync(file, 'utf8');
  assert.match(md, /不強制排名/);
  assert.match(md, /紅燈/);
  assert.equal(JSON.parse(fs.readFileSync(lf, 'utf8')).grades.at(-1).week, '2026-W45');
});

test('呈報：推 main、部署是重大事件；日常人事由城舵公自己決定', () => {
  assert.equal(hr.escalation('push-main').escalate, true);
  assert.equal(hr.escalation('deploy').escalate, true);
  const fire = hr.escalation('fire');
  assert.equal(fire.escalate, false);
  assert.match(hr.escalation('買午餐').reason, /不該問卻問/);
});
