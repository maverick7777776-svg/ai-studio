// 組織（24 角色、部門、裁決）與公司制度（KPI、週會燈號、呈報）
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

test('名冊：24 位角色、6 個部門，主管與上級關係都對得上', () => {
  const roles = core.loadRoles();
  const config = core.loadConfig();
  assert.equal(roles.length, 24);
  assert.equal(config.departments.length, 6);
  assert.deepEqual(core.validateDepartments(roles, config), []);
  const by = Object.fromEntries(roles.map((r) => [r.id, r]));
  assert.equal(by.builder.name, '龍骨匠');
  assert.equal(by.artist.name, '紙紋師');
  assert.equal(by.artist.engine, 'claude-code');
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

const life = await import('../tools/lib/life.mjs');

test('小狀態：四種大狀態都有多種小狀態，每筆有 id／pose，含摸魚、看劇、打遊戲、打盹、補眠、點心、飲料、退回、挨罵、回家反省', () => {
  const config = core.loadConfig();
  assert.deepEqual(core.validateMoods(config), []);
  const all = Object.values(config.moods).flatMap((M) => Object.values(M).flat());
  assert.ok(all.length >= 40, `只有 ${all.length} 種`);
  const poses = new Set(all.map((m) => m.pose));
  for (const pose of ['slack-peek', 'watch-show', 'mobile-game', 'nap-desk', 'sleep-chairs', 'snack', 'drink', 'rework-slump', 'scolded', 'packing-box']) assert.ok(poses.has(pose), pose);
  assert.ok(config.moods.error.suspended.every((m) => m.effect));
  const bad = structuredClone(config);
  bad.moods.error.suspended.push({ id: 'x', text: '沒寫作用', pose: 'packing-box' });
  assert.ok(core.validateMoods(bad).some((e) => /effect/.test(e)));
  const m = life.mood('working', 'seed-1', null, config);
  assert.ok(m.id && m.pose && m.text && ['daily', 'slacking', 'dozing'].includes(m.kind));
  assert.equal(life.mood('error', 's', 'suspended', config).kind, 'suspended');
});

test('狀態目錄：docs/STATES.md 由設定自動產生，列出每個姿勢代碼', () => {
  const file = life.writeStatesDoc();
  const md = fs.readFileSync(file, 'utf8');
  for (const pose of new Set(Object.values(core.loadConfig().moods).flatMap((M) => Object.values(M).flat()).map((m) => m.pose))) assert.ok(md.includes(`\`${pose}\``), pose);
  assert.match(md, /idle/);
  assert.match(md, /absent/);
});

test('職場動漫典型：每位角色 1 到 2 個、都在典型庫裡，會寫進提示詞並影響小狀態偏好', () => {
  const roles = core.loadRoles();
  assert.deepEqual(core.validateQuirks(roles), []);
  for (const r of roles) {
    assert.ok(r.quirks?.length >= 1 && r.quirks.length <= 2, r.id);
    assert.match(fs.readFileSync(path.join(STUDIO, 'roles', 'prompts', `${r.id}.md`), 'utf8'), /性格調味/);
  }
  assert.ok(core.validateQuirks([{ id: 'x', quirks: ['not-a-trope'] }]).length);
  const builder = roles.find((r) => r.id === 'builder');
  const fav = life.favoredMoods(builder);
  assert.ok(fav.includes('energy-drink'));
  const picks = Array.from({ length: 200 }, (_, i) => life.mood('working', `s${i}`, null, core.loadConfig(), fav).id);
  const share = picks.filter((id) => fav.includes(id)).length / picks.length;
  assert.ok(share > 0.35, `偏好的小狀態只佔 ${share}`);
});

test('工具箱：每位角色都有真實職能、可用工具，要 Quan 提供的都寫明原因與類型', () => {
  const roles = core.loadRoles();
  for (const r of roles) {
    assert.ok(r.toolkit?.competencies?.length >= 3, `${r.id} 職能至少 3 項`);
    assert.ok(r.toolkit.ready?.length >= 3, `${r.id} 可用工具至少 3 項`);
    for (const n of r.toolkit.needsQuan || []) assert.ok(n.what && n.why && n.kind, `${r.id} needsQuan 要有 what／why／kind`);
    assert.match(fs.readFileSync(path.join(STUDIO, 'roles', 'prompts', `${r.id}.md`), 'utf8'), /## 工具箱（真實職能）/, r.id);
  }
  assert.ok(fs.existsSync(path.join(STUDIO, 'tools', 'setup', 'install-free-tools.sh')));
});
