// 工具櫃（studio kit／doctor）：每項工具都有人用、真的能跑、--role 會登記作品集
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-kit-'));
const STUDIO = path.join(TMP, 'ai-studio');
for (const d of ['roles', 'workflows', 'tools', 'memory']) fs.cpSync(path.join(REAL, d), path.join(STUDIO, d), { recursive: true });
fs.copyFileSync(path.join(REAL, 'studio.config.json'), path.join(STUDIO, 'studio.config.json'));
process.env.STUDIO_ROOT = STUDIO;
const { KITS, checkKit, doctor, runKit } = await import('../tools/lib/kit.mjs');
const { loadRoles } = await import('../tools/lib/core.mjs');
test.after(() => fs.rmSync(TMP, { recursive: true, force: true }));
const ready = (id) => checkKit(id).length === 0;

test('每項工具都分給存在的角色，角色工具箱與提示詞都寫到', () => {
  const roles = Object.fromEntries(loadRoles().map((r) => [r.id, r]));
  for (const [id, k] of Object.entries(KITS)) {
    assert.ok(k.roles.length, `${id} 沒有分給任何角色`);
    for (const r of k.roles) {
      assert.ok(roles[r], `${id} 分給不存在的角色 ${r}`);
      assert.ok(roles[r].toolkit.ready.some((x) => x.includes(`studio kit ${id} `)), `${r} 的 toolkit.ready 沒寫 kit ${id}`);
      assert.ok(fs.readFileSync(path.join(REAL, 'roles', 'prompts', `${r}.md`), 'utf8').includes(`studio kit ${id} `), `${r} 的提示詞沒寫 kit ${id}`);
    }
  }
});

test('doctor 列出每項工具與缺什麼', () => {
  const rows = doctor();
  assert.equal(rows.length, Object.keys(KITS).length);
  for (const r of rows) assert.ok(Array.isArray(r.missing) && r.roles.length);
});

test('secrets：找得到假金鑰，乾淨的資料夾放行', { skip: !ready('secrets') && '沒裝 detect-secrets' }, () => {
  const dirty = fs.mkdtempSync(path.join(TMP, 'dirty-'));
  fs.writeFileSync(path.join(dirty, 'config.js'), "const aws = 'AKIAIOSFODNN7EXAMPLE';\n"); // pragma: allowlist secret（AWS 官方文件的範例金鑰，測試用）
  const bad = KITS.secrets.run(dirty, {});
  assert.equal(bad.ok, false); assert.match(bad.body, /config\.js/);
  const clean = fs.mkdtempSync(path.join(TMP, 'clean-'));
  fs.writeFileSync(path.join(clean, 'a.js'), 'export const x = 1;\n');
  assert.equal(KITS.secrets.run(clean, {}).ok, true);
});

test('zhtw：把中國用語改成台灣用語', { skip: !ready('zhtw') && '沒裝 opencc' }, () => {
  const f = path.join(TMP, 'copy.txt');
  fs.writeFileSync(f, '這個軟件的視頻很好\n');
  const r = KITS.zhtw.run(f, { write: true });
  assert.equal(r.ok, false);
  assert.equal(fs.readFileSync(f, 'utf8'), '這個軟體的影片很好\n');
});

test('sql＋--role：查 CSV，報告存進角色作品集並登記一列', { skip: !ready('sql') && '沒裝 duckdb' }, async () => {
  const csv = path.join(TMP, 'usage.csv');
  fs.writeFileSync(csv, '日期,用量\n11-01,22\n11-02,35\n');
  const r = await runKit('sql', csv, { role: 'analyst' }, ['SELECT max(用量) AS 最高 FROM data']);
  assert.equal(r.ok, true); assert.match(r.body, /\| 35 \|/);
  assert.ok(r.report.startsWith(path.join(STUDIO, 'memory', 'works', 'analyst', 'files')));
  const readme = fs.readFileSync(path.join(STUDIO, 'memory', 'works', 'analyst', 'README.md'), 'utf8');
  assert.match(readme, /用 SQL 查 CSV／Parquet：usage\.csv/);
});

test('缺工具時照實說缺什麼，不假裝跑過', async () => {
  const k = KITS.secrets; const keep = k.needs;
  k.needs = { bin: ['no-such-tool-xyz'] };
  try { const r = await runKit('secrets', TMP); assert.equal(r.ok, false); assert.match(r.summary, /no-such-tool-xyz/); }
  finally { k.needs = keep; }
});
