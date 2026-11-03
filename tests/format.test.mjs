// 格式與解析：不碰檔案系統的純函式
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAll, validateDocCounts, validateRole, validateRoleTree, validateConfig, loadConfig, loadRoles } from '../tools/lib/core.mjs';
import { itemsFromTable, sliceSection, summarize } from '../tools/lib/inventory.mjs';

test('工作室現有的角色、專案、流程格式都合法', () => {
  const { errors, counts } = validateAll();
  assert.deepEqual(errors, []);
  assert.ok(counts.roles >= 10 && counts.projects >= 1 && counts.workflows >= 2);
});

test('五個必要員工角色與老闆／秘書／主管層級都存在，且都有人格欄位', () => {
  const roles = loadRoles();
  for (const id of ['inventory', 'verifier', 'tester', 'reviewer', 'gatekeeper', 'boss', 'secretary', 'manager']) {
    const r = roles.find((x) => x.id === id);
    assert.ok(r, `缺角色 ${id}`);
    assert.ok(r.persona.personality && r.persona.tone && r.persona.decisionStyle);
  }
  assert.equal(roles.find((r) => r.id === 'artist').engine, 'claude-code');
  assert.equal(roles.find((r) => r.id === 'builder').engine, 'claude-code');
});

test('狀態只能是四種，且推 main／部署一定在紅線清單', () => {
  const c = loadConfig();
  assert.deepEqual(Object.values(c.statuses), ['工作中', '等待', '完成', '錯誤']);
  assert.deepEqual(validateConfig(c), []);
  assert.ok(validateConfig({ ...c, statuses: { ...c.statuses, paused: '暫停' } }).length > 0);
  assert.ok(validateConfig({ ...c, approvalRequired: ['deploy'] }).length > 0);
});

test('AI 角色不得擁有推 main／部署權限；人格欄位必填；回報鏈不得循環', () => {
  const config = loadConfig();
  const roles = loadRoles();
  const bad = { ...roles.find((r) => r.id === 'tester'), permissions: { pushMain: true, deploy: false } };
  assert.ok(validateRole(bad, roles, config).some((e) => e.includes('pushMain')));
  const noPersona = { ...roles.find((r) => r.id === 'tester'), persona: { personality: 'x' } };
  assert.ok(validateRole(noPersona, roles, config).some((e) => e.includes('persona.tone')));
  const loop = roles.map((r) => (r.id === 'gatekeeper' ? { ...r, reportsTo: 'inventory' } : r));
  assert.ok(validateRoleTree(loop).some((e) => e.includes('循環')));
});

const MD = `# 狀態
## 一、總覽
| ID | 名稱 | 狀態 |
|---|---|---|
| A01 | 核心 | **完成**：好了 |
| A02 | 資料 | **大致完成**：差一點 |
| A03 | 圖譜 | 未開始 |
## 覆蓋率
| 課綱 | 可玩階數 |
|---|---|
| 食品 | 18 / 18 |
| 航運 | 8 / 18 |
| 水泥 | 0 / 18 |
## 二、歷史
| A09 | 舊 | **完成** |
`;

test('盤點員：依規則把表格分成已完成／進行中／未完成，只讀指定標題底下', () => {
  const items = itemsFromTable(MD, { file: 'x.md', label: 'A', section: '一、總覽', idPattern: '^A\\d+$', idColumn: 0, titleColumn: 1, statusColumn: 2,
    rules: [{ pattern: '^\\*\\*完成', bucket: 'done' }, { pattern: '大致完成', bucket: 'inProgress' }], defaultBucket: 'todo' });
  assert.deepEqual(items.map((i) => [i.id, i.bucket]), [['A01', 'done'], ['A02', 'inProgress'], ['A03', 'todo']]);
  assert.ok(!items.some((i) => i.id === 'A09'), '不可讀到其他標題底下的表格');
  assert.equal(items[0].evidence, 'x.md');
});

test('盤點員：比例欄（x / 18）自動判斷', () => {
  const items = itemsFromTable(MD, { file: 'x.md', label: 'C', section: '覆蓋率', idPattern: '^(?!課綱$).+', idColumn: 0, titleColumn: 0, statusColumn: 1, ratio: true });
  assert.deepEqual(summarize(items), { done: 1, inProgress: 1, todo: 1 });
});

test('找不到標題時要報錯，不能默默回傳空結果', () => {
  assert.equal(sliceSection(MD, '不存在'), null);
  assert.throws(() => itemsFromTable(MD, { file: 'x.md', section: '不存在' }), /找不到標題/);
});

test('文件寫的角色人數和 roles/ 一致，寫錯會被抓出來', () => {
  const roles = loadRoles();
  assert.deepEqual(validateDocCounts(roles), []);
  assert.equal(validateDocCounts(roles.slice(1)).length > 0, true, '少一位就要報錯');
});
