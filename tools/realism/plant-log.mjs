#!/usr/bin/env node
// 巡脈人（機電值班工程師）的當日巡檢紀錄與交接簿
// 用法：node tools/realism/plant-log.mjs [YYYY-MM-DD]（預設今天，台灣時間）
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
await import(join(root, 'dashboard', 'realism', 'plant-data.js')); const P = globalThis.PLANT_DATA;   // 瀏覽器與 node 共用的同一份檔
const key = process.argv[2] || new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) { console.error('日期格式：YYYY-MM-DD'); process.exit(1); }
const m = +key.slice(5, 7), ctx = { hot: m >= 6 && m <= 9, rain: P.hash(key + '雨') < (m >= 5 && m <= 9 ? 0.45 : 0.2), event: P.dayEvent(key) };
const pad = h => String(h).padStart(2, '0') + ':00';
const lines = [`# B2 機房巡檢紀錄 ${key}`, '', `值班：巡脈人（機電值班工程師）　天氣：${ctx.rain ? '有雨，集水坑加強巡' : '無雨'}${ctx.hot ? '，天熱' : ''}`, '', '讀數是模擬機房的值，不代表真實大樓。', ''];
const hd = ['時間', ...P.POINTS.map(p => p.name + (p.unit ? `（${p.unit}）` : ''))];
lines.push('| ' + hd.join(' | ') + ' |', '|' + hd.map(() => '---').join('|') + '|');
const abn = [];
P.ROUNDS.forEach((h, r) => {
  const row = P.POINTS.map(p => { const x = P.reading(p, key, r, ctx); if (!x.ok) abn.push({ h, p, x }); return x.ok ? String(x.v) : `**${x.v}**`; });
  lines.push(`| ${pad(h)} | ${row.join(' | ')} |`);
});
lines.push('', '## 異常與處理', '');
if (ctx.event) { const e = ctx.event, h = P.ROUNDS[e.round]; lines.push(`- ${pad(h)} ${e.why}。先複查一次，確定不是錶卡住。處理：${e.fix}。`); }
abn.filter(a => !ctx.event || a.p.id !== ctx.event.id).forEach(a => lines.push(`- ${pad(a.h)} ${a.p.name} ${a.x.v}${a.p.unit}，超出 ${a.p.lo}–${a.p.hi}，複查後回報。`));
if (!ctx.event && !abn.length) lines.push('- 今天全部讀數在範圍內。');
lines.push('', '## 交接重點', '');
lines.push(ctx.event ? `- 留意：${ctx.event.why.replace(/\d.*$/, '')}的後續，下一班第一輪先看這一項。` : '- 沒有待辦異常。');
if (ctx.rain) lines.push('- 有雨：每輪都看污水坑和車道截水溝，颱風豪雨警報時改成每小時一次。');
const dow = new Date(key + 'T00:00:00Z').getUTCDay();
if (dow === 3) lines.push('- 今天週三：發電機無載試車 15 分鐘（已做，電壓頻率正常）。');
if (+key.slice(8, 10) === 1) lines.push('- 今天每月 1 日：消防泵試車（已做，啟動壓力正常）。');
const out = join(root, 'memory', 'works', 'facility', 'logs', `${key}.md`);
mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, lines.join('\n') + '\n');
console.log(`寫好 ${out.replace(root + '/', '')}（${P.ROUNDS.length} 輪、${abn.length} 個超出門檻的讀數${ctx.event ? '、今天的狀況：' + ctx.event.why : ''}）`);
