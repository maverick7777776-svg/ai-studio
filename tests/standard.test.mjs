// 角色標準 21 項：完整度檢查、撞型檢查、同題測試（docs/ROLE-STANDARD.md）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadRoles, readJSON, p } from '../tools/lib/core.mjs';
import { ITEMS, checkRole, clash, likeness, similarity, template, validateStandard, sameTest, sameTestRecord, scoreboard, CLASH_LIMIT } from '../tools/lib/standard.mjs';

const roles = loadRoles();
const chef = readJSON(p('roles', 'drafts', 'chef.json'));

test('標準有 21 項，編號連續', () => {
  assert.deepEqual(ITEMS.map((i) => i.n), Array.from({ length: 21 }, (_, i) => i + 1));
});

test('示範草稿（廚師）：建立時該有的都有了，作品迴路接到真的菜譜簿', () => {
  const c = checkRole(chef, roles);
  assert.deepEqual(c.designMissing.map((i) => i.n), []);
  assert.equal(c.ready, true);
  const planned = { ...chef, ability: { ...chef.ability, loop: { ...chef.ability.loop, status: 'planned' } } };
  assert.match(checkRole(planned, roles).items.find((i) => i.n === 21).note, /機制待建/);
});

test('空白範本一項建立時的項目都過不了，填好的才過', () => {
  const blank = template({ id: 'newbie', name: '新人', post: '測試', department: 'direct', reportsTo: 'boss' });
  assert.ok(checkRole(blank, roles).designMissing.length >= 12);
});

test('作品迴路要指到真的存在的地方才算過', () => {
  const real = { ...chef, ability: { ...chef.ability, loop: { ...chef.ability.loop, status: undefined, landsIn: 'dashboard/data/creations.json' } } };
  assert.equal(checkRole(real, roles).items.find((i) => i.n === 21).ok, true);
  const fake = { ...chef, ability: { ...chef.ability, loop: { ...chef.ability.loop, status: undefined, landsIn: 'no/such/place' } } };
  assert.equal(checkRole(fake, roles).items.find((i) => i.n === 21).ok, false);
});

test('彩圖師的作品迴路已經接上', () => {
  const a = roles.find((r) => r.id === 'artist');
  assert.equal(checkRole(a, roles).items.find((i) => i.n === 21).ok, true);
});

test('撞型：照抄一位在職角色換個名字會被擋', () => {
  const copy = { ...roles.find((r) => r.id === 'tester'), id: 'tester2', name: '另一位' };
  const c = clash(copy, roles);
  assert.equal(c.clashed, true);
  assert.equal(c.worst.id, 'tester');
});

test('撞型：改幾個字的仿作也會被擋', () => {
  const t = roles.find((r) => r.id === 'tester');
  const near = { ...t, id: 'tester3', name: '踏霧人', ability: { ...t.ability, name: '萬步試' }, mind: { ...t.mind, asks: '要怎樣才能把它弄壞？' } };
  assert.equal(clash(near, roles).clashed, true);
});

test('撞型：代表色太近、口頭禪一樣是一票否決', () => {
  const twin = { ...chef, id: 'chef2', name: '二廚', ability: { name: '另一種能力', desc: '完全不同的描述文字在這裡' }, look: { ...chef.look, color: '#d8642c', item: '別的東西', silhouette: '高瘦' } };
  const l = likeness(twin, chef);
  assert.equal(l.hard, true);
  assert.ok(l.why.some((w) => w.includes('代表色')) && l.why.some((w) => w.includes('口頭禪')));
});

test('現有名冊彼此不撞型，廚師草稿也不撞任何人', () => {
  for (const r of roles) assert.equal(clash(r, roles).clashed, false, `${r.id} 撞型`);
  assert.equal(clash(chef, roles).clashed, false);
  assert.ok(CLASH_LIMIT > 21);
});

test('相似度：一樣是 1，完全不同是 0', () => {
  assert.equal(similarity('怎樣可以把它弄壞', '怎樣可以把它弄壞'), 1);
  assert.equal(similarity('怎樣可以把它弄壞', '樣本夠多嗎'), 0);
});

test('validate 只擋標了 standard 2 的角色', () => {
  assert.deepEqual(validateStandard(roles), []);
  assert.deepEqual(validateStandard([...roles, chef]), []);
  const errs = validateStandard([...roles, { ...chef, origin: '', look: {} }]);
  assert.equal(errs.length, 2);
  assert.match(errs.join(), /第 15 項/);
  assert.match(errs.join(), /第 17 項/);
});

test('成績單每位都有 21 項', () => {
  const b = scoreboard(roles);
  assert.equal(b.length, roles.length);
  assert.ok(b.every((x) => x.total === 21 && x.items.length === 21));
});

test('同題測試：評審猜中才算認得出來，紀錄會存檔', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'role-tests-'));
  const ids = ['tester', 'reviewer', 'manager'];
  const ask = (role, brief) => {
    if (role.id !== 'awakener') return { output: `我是用${role.id}的方式想的` };
    // 假評審：A 和 B 猜對，C 故意猜錯
    const sheets = [...brief.matchAll(/### ([A-Z])\n我是用(\S+)的方式想的/g)].map((m) => [m[1], m[2]]);
    const out = Object.fromEntries(sheets);
    out.C = 'nobody';
    return { output: out };
  };
  const t = sameTest({ question: '客戶要求明天上線，你怎麼回？', roleIds: ids, ask, roles, dir, date: '2026-11-17', shuffle: (a) => a });
  assert.equal(t.of, 3);
  assert.equal(t.hit, 2);
  assert.equal(t.passed, true);
  assert.ok(fs.existsSync(t.file));
  assert.deepEqual(sameTestRecord('tester', dir), { taken: 1, recognised: 1 });
  assert.deepEqual(sameTestRecord('manager', dir), { taken: 1, recognised: 0 });
  assert.throws(() => sameTest({ question: '題目題目', roleIds: ['tester', 'reviewer'], ask, roles, dir }), /至少要三位/);
  assert.throws(() => sameTest({ question: '題目題目', roleIds: ['tester', 'reviewer', 'awakener'], ask, roles, dir }), /評審不能/);
});

test('驗圖檯六位已補到新標準，提示詞也跟上角色檔', async () => {
  const { validatePromptSync, promptSection } = await import('../tools/lib/standard.mjs');
  const ids = ['gatekeeper', 'inventory', 'verifier', 'tester', 'reviewer', 'legal'];
  for (const id of ids) {
    const r = roles.find((x) => x.id === id);
    assert.equal(r.standard, 2, id);
    assert.equal(checkRole(r, roles).ready, true, id);
    assert.match(promptSection(r, roles), /你和別人不一樣的地方/);
  }
  assert.deepEqual(validatePromptSync(roles), []);
  const drift = roles.map((r) => (r.id === 'tester' ? { ...r, origin: '改過但沒同步的來歷，應該要被抓到' } : r));
  assert.match(validatePromptSync(drift).join(), /tester.*role sync/);
});
