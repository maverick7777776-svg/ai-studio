// AI 員工公司・監控室（2026-12-14 Quan：阿班 202 篇報告的方法併進工作室；只學方法、不抄）
// 規則 dashboard/studio-ops/company-core.js 和瀏覽器同一份，用 vm 載入測。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { checkBash } from '../tools/hooks/guard.mjs';

const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const ctx = { window: {} };
vm.runInNewContext(src('../dashboard/studio-ops/company-core.js'), ctx);
const C = ctx.window.STUDIO_COMPANY_CORE;
const NOW = '2026-12-15T02:00:00.000Z';
const at = min => new Date(Date.parse(NOW) + min * 60e3).toISOString();

test('company: 每張單都要接到公司目標（直接或經上層單），接不到不准開', () => {
  let s = C.emptyCompany();
  assert.equal(C.openTicket(s, { title: '亂做一件事' }, { now: NOW }).ok, false);
  assert.match(C.openTicket(s, { title: 'x', goal: 'G9' }, { now: NOW }).why, /公司目標/);
  const a = C.openTicket(s, { title: '手機效能', goal: 'G1' }, { now: NOW }); assert.ok(a.ok); s = a.state;
  const b = C.openTicket(s, { title: '子工作', parent: a.ticket.id }, { now: NOW }); assert.ok(b.ok); s = b.state;
  assert.equal(C.goalOf(s, b.ticket), 'G1', '子單繼承上層單的目標');
  assert.equal(C.openTicket(s, { title: 'y', goal: 'G1', blockers: ['T-999'] }, { now: NOW }).ok, false, '前置單要存在');
});

test('company: 領單上鎖一單一人；前置單沒完成領不到；真人不領實作單', () => {
  let s = C.emptyCompany();
  s = C.openTicket(s, { title: '分區圖', goal: 'G3' }, { now: NOW }).state;
  s = C.openTicket(s, { title: '搬移', goal: 'G3', blockers: ['T-001'] }, { now: NOW }).state;
  assert.match(C.checkout(s, 'T-002', 'claude', { now: NOW }).why, /前置單還沒完成/);
  assert.match(C.checkout(s, 'T-001', 'quan', { now: NOW }).why, /只有 AI/);
  s = C.checkout(s, 'T-001', 'claude', { now: NOW }).state;
  assert.match(C.checkout(s, 'T-001', 'astra', { now: NOW }).why, /正在做/);
  assert.equal(C.release(s, 'T-001', 'claude', { now: NOW }).ok, false, '放單要寫下一步');
  const r = C.release(s, 'T-001', 'claude', { now: NOW, next: '等 Quan 選分區' }); assert.ok(r.ok);
  assert.ok(C.checkout(r.state, 'T-001', 'astra', { now: NOW }).ok, '放單後別人可以接');
});

test('company: 心跳——領著單太久沒回報，監控室標「可能卡住」', () => {
  let s = C.openTicket(C.emptyCompany(), { title: 'a', goal: 'G1' }, { now: NOW }).state;
  s = C.checkout(s, 'T-001', 'claude', { now: NOW }).state;
  assert.equal(C.quiet(s, at(30)).length, 0);
  assert.equal(C.quiet(s, at(C.QUIET_MIN + 1))[0].who, 'claude');
  s = C.beat(s, 'claude', { now: at(40), ticket: 'T-001', note: '跑測試' }).state;
  assert.equal(C.quiet(s, at(60)).length, 0, '有回報就不算卡住');
  const m = C.monitor(s, at(40 + C.QUIET_MIN * 3 + 1));
  assert.equal(m.people.find(p => p.id === 'claude').status, '可能卡住'); assert.equal(m.health, '紅');
});

test('company: 每日額度——八成黃燈、用滿自動暫停並放單、只有真人能解除；台北日期換日', () => {
  let s = C.openTicket(C.emptyCompany(), { title: 'a', goal: 'G2' }, { now: NOW }).state;
  s = C.checkout(s, 'T-001', 'astra', { now: NOW }).state;
  let r = C.charge(s, 'astra', 80, { now: NOW }); assert.equal(r.level, '黃'); s = r.state;
  assert.match(C.monitor(s, NOW).alerts.map(a => a.text).join('\n'), /GPT Astra 今日額度 80%/);
  r = C.charge(s, 'astra', 20, { now: NOW }); assert.equal(r.level, '紅'); s = r.state;
  assert.ok(s.paused.astra); assert.equal(s.tickets[0].lock, '', '暫停時自動放單');
  assert.match(C.checkout(s, 'T-001', 'astra', { now: NOW }).why, /已暫停/);
  assert.equal(C.charge(s, 'astra', 1, { now: NOW }).ok, false);
  assert.match(C.resume(s, 'astra', { by: 'claude', now: NOW }).why, /只有真人/);
  s = C.resume(s, 'astra', { by: 'quan', now: NOW, cap: 150 }).state; assert.equal(s.budget.astra, 150);
  // 台北日期：UTC 15:59 是台北 23:59，16:00 就換日
  assert.equal(C.tpeDay('2026-12-15T15:59:00Z'), '2026-12-15'); assert.equal(C.tpeDay('2026-12-15T16:00:00Z'), '2026-12-16');
  assert.equal(C.used(s, 'astra', '2026-12-15T16:00:00Z'), 0, '隔天額度歸零');
});

test('company: 完成標準三關——自測（測試全過＋證據）→ AI 互審（不能自己審）→ 人工品管（只有真人）', () => {
  let s = C.openTicket(C.emptyCompany(), { title: 'a', goal: 'G1' }, { now: NOW }).state;
  s = C.checkout(s, 'T-001', 'claude', { now: NOW }).state;
  assert.match(C.submit(s, 'T-001', 'claude', { now: NOW, pass: 0, evidence: ['x'] }).why, /沒有跑測試/);
  assert.match(C.submit(s, 'T-001', 'claude', { now: NOW, pass: 10, failN: 1, evidence: ['x'] }).why, /1 項失敗/);
  assert.match(C.submit(s, 'T-001', 'claude', { now: NOW, pass: 10 }).why, /證據/);
  assert.match(C.approve(s, 'T-001', 'quan', { now: NOW }).why, /先過自測/);
  s = C.submit(s, 'T-001', 'claude', { now: NOW, pass: 10, skipped: 3, evidence: ['npm test'] }).state; assert.equal(s.tickets[0].status, '等互審');
  assert.match(C.review(s, 'T-001', 'claude', { now: NOW, ok: true }).why, /自己審自己/);
  assert.match(C.review(s, 'T-001', 'quan', { now: NOW, ok: true }).why, /另一位 AI/);
  assert.match(C.review(s, 'T-001', 'duet', { now: NOW, ok: false }).why, /退件要寫原因/);
  s = C.review(s, 'T-001', 'duet', { now: NOW, ok: true, note: '桌機手機都實拍過' }).state;
  assert.match(C.approve(s, 'T-001', 'astra', { now: NOW }).why, /只有真人/);
  s = C.approve(s, 'T-001', 'quan', { now: NOW }).state;
  assert.equal(s.tickets[0].status, '完成'); assert.ok(C.gateOf(s.tickets[0]).every(g => g.ok));
  // 繞過關卡直接標完成 → 監控室紅燈
  const cheat = JSON.parse(JSON.stringify(s)); cheat.tickets[0].checks = cheat.tickets[0].checks.slice(0, 1);
  const m = C.monitor(cheat, NOW); assert.equal(m.gates.find(g => g.name === '完成過三關').ok, false); assert.equal(m.health, '紅');
});

test('company: 活動紀錄雜湊鏈，改一個字就抓到；紅線攔截有紀錄', () => {
  let s = C.openTicket(C.emptyCompany(), { title: 'a', goal: 'G1' }, { now: NOW }).state;
  s = C.blocked(s, 'claude', 'git push --force origin x', '強制推送會覆蓋別人的提交', { now: NOW }).state;
  assert.ok(C.verifyLog(s).ok); assert.match(C.monitor(s, NOW).alerts.map(a => a.text).join(), /紅線攔截 1 次/);
  const bad = JSON.parse(JSON.stringify(s)); bad.log[0].text = bad.log[0].text.replace('a', 'b');
  assert.deepEqual({ ...C.verifyLog(bad) }, { ok: false, broken: 0 });
  assert.equal(C.monitor(bad, NOW).gates.find(g => g.name === '活動紀錄鏈').ok, false);
});

test('company: 監控室例子和真的紅線守衛一致（tools/hooks/guard.mjs 都會擋）', () => {
  for (const cmd of C.GUARD_EXAMPLES) assert.ok(checkBash(cmd), `守衛要擋：${cmd}`);
});

test('company: 範例用工作室真的在跑的事；員工照四方分工、AI 匯報給 Muse、Muse 匯報給 Quan', () => {
  const s = C.seed(NOW), m = C.monitor(s, NOW);
  assert.ok(m.gates.every(g => g.ok)); assert.equal(m.goals.find(g => g.id === 'G3').total, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(m.people.map(p => p.name))), ['Quan', 'Muse', 'Claude', 'GPT Astra', 'Duet']);
  assert.ok(C.STAFF.filter(p => p.kind === 'ai').every(p => p.reportsTo), '每位 AI 有匯報對象');
  assert.equal(C.STAFF.filter(p => p.kind === 'human').length, 1);
  assert.ok(s.tickets.every(t => t.status !== '完成'), 'PR 都還沒合併，不准標完成');
  assert.ok(s.tickets.filter(t => t.ref).every(t => /^PR #\d+$/.test(t.ref)));
});

test('company: 來源誠實標示；只學方法不抄；監控室接進 6F 治理室並存檔讀回', () => {
  C.SOURCES.forEach(x => assert.ok(x.status && x.note && x.used, x.id));
  assert.equal(C.SOURCES.find(x => x.id === 'paperclip').status, '公開說明已讀');
  assert.match(C.SOURCES.find(x => x.id === 'aban-202').note, /付費課程跳過/);
  const v = src('../dashboard/realism/studio-ops.js'), html = src('../dashboard/office3d.html');
  assert.match(html, /studio-ops\/company-core\.js/); assert.ok(html.indexOf('company-core.js') < html.indexOf('realism/studio-ops.js'));
  assert.match(v, /STUDIO_COMPANY_CORE/); assert.match(v, /C\.SAVE_KEY/); assert.match(v, /C\.monitor\(/);
  // 不放任何帳號、金鑰、私人資料
  assert.doesNotMatch(src('../dashboard/studio-ops/company-core.js'), /@gmail|api[_-]?key|token\s*[:=]|持倉|成本價/i);
});

// 3D 剪輯音效技能（skills/video/3d-edit-sound）
const cue = await import('../skills/video/3d-edit-sound/cue.mjs');
test('3d-edit-sound: 音效對齊影格、複數多下且換變體、貼剪點與太擠會警告、配樂可對拍', () => {
  const s = cue.cueSheet({ fps: 30, cuts: [2.0], music: { bpm: 120, start: 0 }, events: [
    { t: 0.56, what: '電梯到站' }, { t: 1.0, what: '腳步', n: 4, surface: '石材' }, { t: 1.99, what: '門' }, { t: 3.2, what: '一串打字' }, { t: 0, what: '空調' }] });
  assert.ok(s.cues.every(c => Math.abs(c.t * 30 - Math.round(c.t * 30)) < 1e-6), '對齊影格');
  const steps = s.cues.filter(c => c.what === '腳步'); assert.equal(steps.length, 4); assert.equal(new Set(steps.map(c => c.variant)).size, 4, '每一下換變體');
  assert.equal(s.cues.filter(c => c.what === '一串打字').length, 3, '複數至少三下');
  assert.equal(cue.kindOf('空調'), '環境'); assert.equal(cue.kindOf('門'), '單發');
  assert.ok(s.warn.some(w => /門 貼著 2s 剪點/.test(w)));
  assert.equal(s.cues.find(c => c.what === '電梯到站').beat, 0.5, '離拍點很近的單發音效建議對拍');
  const busy = cue.cueSheet({ fps: 30, events: [{ t: 5, what: '腳步', n: 8, gap: 0.1 }] }); assert.ok(busy.warn.some(w => /太擠/.test(w)));
  const md = cue.toMarkdown(s); assert.match(md, /\| Q001 \|/); assert.match(md, /-14 LUFS/);
});
test('3d-edit-sound: 混音驗收——同類差 >2.5 dB、峰值超標、交付不是 −14 LUFS 都會擋', () => {
  const s = cue.cueSheet({ fps: 30, events: [{ t: 1, what: '門' }, { t: 2, what: '電梯到站' }] });
  assert.ok(cue.checkMix(s, [{ id: 'Q001', lufs: -18, tp: -2 }, { id: 'Q002', lufs: -19, tp: -1.5 }], { lufs: -14.3, tp: -1.2 }).ok);
  const r = cue.checkMix(s, [{ id: 'Q001', lufs: -18, tp: -0.5 }, { id: 'Q002', lufs: -22, tp: -2 }], { lufs: -11, tp: 0 });
  assert.equal(r.ok, false); assert.equal(r.bad.length, 4);
  assert.equal(cue.DELIVERY.lufs, -14); assert.equal(cue.LEVEL_SPREAD_DB, 2.5);
});
test('3d-edit-sound: 技能檔格式、授權標示、分配給影音角色', () => {
  const k = src('../skills/video/3d-edit-sound/SKILL.md');
  assert.match(k, /^---\nname: 3d-edit-sound\ndescription: /);
  assert.match(k, /sculta \| GPL-3\.0 \| 只看架構/); assert.match(k, /無授權或不明 \| 只看架構/); assert.match(k, /MMAudio.*未查授權/);
  assert.match(src('../docs/SKILL-ASSIGNMENTS.md'), /3d-edit-sound/);
  for (const id of ['video', 'audio', 'composer', 'colorist']) assert.match(src(`../roles/${id}.json`), /skills\/video\/3d-edit-sound/, id);
});
