#!/usr/bin/env node
// 把金融角色「真的」操作量序的紀錄匯出給餘裕之境辦公大樓（3F 金融辦公室）用：dashboard/data/quant-ops.js（window.QUANT_OPS）。
// 來源：memory/finance-office/量序作業紀錄/*.jsonl（公開）、memory/finance-office/值班/*/*/值班紀錄.md（公開側）、
//       tools/finance/shifts.json（值班表）、roles/*.json（誰接上量序）。
// 私人班（六價表、復盤…）的呼叫只在私人 repo，有的話只算次數，不帶代號、價位、成本。
// 用法：node tools/finance/qd-office-export.mjs [--days 14]（role-shift close、投研會議結束時會自動跑）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const DAYS = Number(argv[argv.indexOf('--days') + 1] || 14) || 14;
const QD = process.env.QUANTDESK_DIR ? path.resolve(process.env.QUANTDESK_DIR) : path.join(ROOT, '..', 'quantdesk-private');
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const tw = () => new Date(Date.now() + 8 * 3600e3);
const since = new Date(Date.now() + 8 * 3600e3 - DAYS * 864e5).toISOString().slice(0, 10);

const roles = fs.readdirSync(path.join(ROOT, 'roles')).filter((f) => f.endsWith('.json')).map((f) => readJ(path.join(ROOT, 'roles', f), null)).filter((r) => r?.quantdesk);
const slots = readJ(path.join(ROOT, 'tools', 'finance', 'shifts.json'), { slots: {} }).slots;
const lines = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl') && f.slice(0, 10) >= since).sort()
  .flatMap((f) => fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').filter(Boolean).map((l) => { try { return { ...JSON.parse(l), date: f.slice(0, 10) }; } catch { return null; } }).filter(Boolean)) : []);

const pub = lines(path.join(ROOT, 'memory', 'finance-office', '量序作業紀錄'));
const priv = lines(path.join(QD, 'finance-office-private', '量序作業紀錄'));
const SUMMARY = (s) => String(s || '').replace(/[{}"\[\]]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
const calls = [
  ...pub.map((c) => ({ date: c.date, tw: c.tw, role: c.role, name: c.name, cmd: c.cmd, args: (c.args || []).join(' ').slice(0, 24), qd: c.qd, ok: c.exit === 0, auto: !!c.auto, session: c.session, gist: c.gist || SUMMARY(c.summary) })),
  ...priv.map((c) => ({ date: c.date, tw: c.tw, role: c.role, name: c.name, cmd: c.cmd, args: '私人班', qd: c.qd, ok: c.exit === 0, auto: !!c.auto, session: c.session, gist: '私人班：內容在私人 repo' })),
].sort((a, b) => `${a.date} ${a.tw}`.localeCompare(`${b.date} ${b.tw}`));

// 值班：從呼叫紀錄的 session（<日期>-<班>）彙整誰在哪一班開了幾次量序
const shifts = [];
for (const c of calls) {
  const m = /^(\d{4}-\d{2}-\d{2})-(.+)$/.exec(c.session || ''); if (!m) continue;
  const [, date, slot] = m; const s = slots[slot]; if (!s && !/^(desk|office)-/.test(slot)) continue;
  const t0 = /^office-/.test(slot) ? `大樓實測 ${slot.slice(7)}（Claude 依各角色專長代操）` : `投研會議 ${slot.slice(5)}`;
  let e = shifts.find((x) => x.date === date && x.slot === slot);
  if (!e) { e = { date, slot, time: s?.time || '', title: s?.title || t0, lead: s?.lead || 'fin-chief', team: s?.team || [], counts: {} }; shifts.push(e); }
  if (!c.auto) e.counts[c.role] = (e.counts[c.role] || 0) + 1;
}
shifts.forEach((e) => { const crew = [e.lead, ...e.team]; e.allCalled = crew.every((r) => e.counts[r] > 0); });

const out = {
  generated: tw().toISOString().slice(0, 16).replace('T', ' '),
  note: '真實紀錄：量序作業台在角色呼叫當下自動寫入；私人班只列次數。',
  qd: calls.filter((c) => c.qd).at(-1)?.qd || null,
  roster: roles.map((r) => ({ id: r.id, name: r.name, post: r.post, reach: r.quantdesk.reach, lens: r.quantdesk.lens })),
  schedule: Object.entries(slots).map(([id, s]) => ({ id, time: s.time, days: s.days, title: s.title, lead: s.lead, team: s.team })),
  shifts: shifts.slice(-40),
  calls: calls.filter((c) => !c.auto).slice(-120),
};
const file = path.join(ROOT, 'dashboard', 'data', 'quant-ops.js');
fs.writeFileSync(file, `// 由 tools/finance/qd-office-export.mjs 產生，請勿手改。金融角色操作量序的真實紀錄（給 3F 金融辦公室）。\nwindow.QUANT_OPS = ${JSON.stringify(out, null, 1)};\n`);
console.log(`✓ ${path.relative(ROOT, file)}：呼叫 ${out.calls.length} 筆、值班 ${out.shifts.length} 班、接上 ${out.roster.length} 位`);
