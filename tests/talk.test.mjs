// 3D 角色對話：從真實資料產生、有來有往、每天換一批
import test from 'node:test';
import assert from 'node:assert/strict';
const { buildTalk, minds } = await import('../tools/lib/talk.mjs');
const { loadRoles } = await import('../tools/lib/core.mjs');

test('對話來自真實資料：職責點名的交接、工具櫃專長都有', () => {
  const ids = new Set(loadRoles().map((r) => r.id));
  const t = buildTalk(undefined, '2026-11-03');
  assert.ok(t.talks.length >= 20, `只有 ${t.talks.length} 段`);
  for (const x of t.talks) {
    assert.ok(ids.has(x.a) && ids.has(x.b) && x.a !== x.b, `${x.a}→${x.b}`);
    assert.ok(x.lines.length >= 3, '至少三句來回');
    assert.ok(x.lines.some(([w]) => w === 0) && x.lines.some(([w]) => w === 1), '兩個人都要開口');
    for (const [, s] of x.lines) assert.ok(s && !/undefined|null|\[object/.test(s), `壞掉的句子：${s}`);
  }
  // 吟籤人的職責寫「每篇交照艙鏡師對過事實」，所以一定有她去找照艙鏡師的對話
  assert.ok(t.talks.some((x) => x.kind === 'help' && x.a === 'copywriter' && x.b === 'verifier'));
});

test('每個角色有自己的判斷方式，不同天順序不同', () => {
  const M = minds();
  assert.ok(Object.values(M).filter((m) => m.ask).length >= 20, '多數角色都有自己先問的那句話');
  const a = buildTalk(undefined, '2026-11-03').talks.map((x) => x.a + x.b + x.topic).join();
  const b = buildTalk(undefined, '2026-11-04').talks.map((x) => x.a + x.b + x.topic).join();
  assert.notEqual(a, b);
});
