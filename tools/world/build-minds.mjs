// 產生 3D 辦公室裡每個人的「想法庫」：讀 roles/*.json（個性、口頭禪、招牌能力、價值觀）、
// roles/library/tropes.json（動漫典型梗）與 dashboard/data/creations.json 的 benming[]（Quan 點頭過的本命職業）。
// 用法：node tools/world/build-minds.mjs  → dashboard/world/data/minds.js
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const rd = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const tropes = Object.fromEntries(rd('roles/library/tropes.json').tropes.map(t => [t.id, t]));
let benming = {};
try { for (const b of rd('dashboard/data/creations.json').benming || []) benming[b.for] = b; } catch { /* 還沒有作品清單就算了 */ }
const q = s => s ? String(s).replace(/^「|」$/g, '') : '';
const out = {};
for (const f of fs.readdirSync(path.join(ROOT, 'roles')).filter(f => f.endsWith('.json'))) {
  const r = rd('roles/' + f); if (!r.id) continue;
  const P = r.persona || {}, A = r.ability || {}, Mi = r.mind || {}, lines = [], chill = [];
  if (Mi.asks) lines.push(`先問自己：${q(Mi.asks)}`);
  if (P.tone) lines.push(q(P.tone.replace(/^會說/, '')));
  if (r.motto) lines.push(r.motto);
  if (A.name) lines.push(`該用「${A.name}」了：${(A.desc || '').split('，')[0]}。`);
  if (Mi.values) lines.push(`說到底，${Mi.values}最重要。`);
  if (Mi.saysNoWhen) lines.push(`要是${Mi.saysNoWhen}，我一定會說不。`);
  for (const d of r.duties || []) lines.push(`手上這件：${d}。`);
  if (r.weakness) chill.push(`我知道我的毛病：${r.weakness}。小心一點。`);
  for (const id of r.quirks || []) { const t = tropes[id]; if (!t) continue; lines.push(q(t.catchphrase)); chill.push(q(t.catchphrase)); chill.push(t.desc); }
  const b = benming[r.id];
  if (b) { if (b.quote) { lines.push(q(b.quote)); chill.push(q(b.quote)); } if (b.ability) lines.push(`本命能力「${b.name || ''}」：${b.ability}`); if (b.duty) lines.push(b.duty); if (b.flaw) chill.push(`本命的代價：${b.flaw}`); }
  out[r.id] = { work: lines.filter(Boolean), chill: chill.filter(Boolean), benming: b ? { name: b.name, title: b.title, image: b.image } : null };
}
const dst = path.join(ROOT, 'dashboard/world/data/minds.js');
fs.writeFileSync(dst, '// 自動產生（node tools/world/build-minds.mjs），來源 roles/*.json、roles/library/tropes.json、dashboard/data/creations.json；不要手改\nwindow.__MINDS__ = ' + JSON.stringify(out) + ';\n');
console.log('minds:', Object.keys(out).length, '人 →', path.relative(ROOT, dst));
