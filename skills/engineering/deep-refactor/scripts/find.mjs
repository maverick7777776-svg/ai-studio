#!/usr/bin/env node
// 找現成的：同時查技能（skills.sh）和 GitHub 專案，照「能不能用」排好，並標出已經有的。只查不裝。
//   node find.mjs "threejs shadow" [--skills] [--repos] [--limit 8] [--have vendor,skills] [--json 結果.json]
// 關鍵字用英文、越具體越好；一次一個主題，查不到換同義詞再試一次就停。
// 送出去的只有關鍵字：不要放專案名稱、人名、股票代號或任何私人內容。
import { execFile } from 'node:child_process';
import { readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile), FREE = /^(MIT|Apache-2\.0|BSD-|ISC|0BSD|Unlicense|CC0-1\.0|CC-BY-4\.0|Zlib)/, COPYLEFT = /GPL|MPL|EUPL|SSPL|CC-BY-(NC|SA|ND)/;
const json = async url => { // Node 內建的 fetch 不看代理設定，用 curl 才走得出去
  const { stdout } = await run('curl', ['-sS', '--fail', '--max-time', '25', url], { maxBuffer: 2e7 }); return JSON.parse(stdout);
};
// GitHub：有 gh 就用（額度較高），沒有就直接查
async function repos(q, limit) {
  const path = `search/repositories?per_page=${limit}&q=${encodeURIComponent(q)}`; let r;
  try { r = JSON.parse((await run('gh', ['api', '-X', 'GET', path], { maxBuffer: 2e7 })).stdout); } catch { r = await json('https://api.github.com/' + path); }
  return r.items.map(x => ({ name: x.full_name, url: x.html_url, stars: x.stargazers_count, license: x.license?.spdx_id ?? null, pushed: x.pushed_at, archived: x.archived, about: (x.description ?? '').slice(0, 90) }));
}
/** 能不能用：授權 → 還有沒有人維護 → 有沒有人在用。回傳分數和一句話 */
export function judge({ license, pushed, archived, stars = 0, installs = 0 }, now = Date.now()) {
  const days = pushed ? (now - Date.parse(pushed)) / 864e5 : null, used = Math.max(stars, installs / 50), why = [];
  if (!license || license === 'NOASSERTION') why.push('授權不明，只能學做法'); else if (COPYLEFT.test(license)) why.push(`${license}，改了要跟著公開或有限制，不放進來`); else if (!FREE.test(license)) why.push(`${license}，先看條文`);
  const legal = !!license && FREE.test(license); if (archived) why.push('已封存'); else if (days > 365) why.push(`${Math.round(days / 30)} 個月沒更新`); if (used < 50) why.push('很少人用，要自己讀過程式');
  const ok = legal && !archived && !(days > 730); return { ok, score: (ok ? 1000 : 0) + Math.log10(used + 1) * 100 - Math.min(days ?? 365, 1000) / 10, why: why.join('；') || '可以評估' };
}
export async function find(q, { skills = true, github = true, limit = 8, have = [] } = {}) {
  const own = new Set(); for (const d of have) for (const f of await readdir(d, { recursive: true, withFileTypes: true }).catch(() => [])) if (f.isDirectory()) own.add(f.name.toLowerCase());
  const got = n => own.has(n.split('/').pop().toLowerCase()), out = { skills: [], repos: [], errors: [] };
  await Promise.all([
    skills && (async () => { const r = (await json('https://www.skills.sh/api/search?q=' + encodeURIComponent(q))).skills.slice(0, limit), src = [...new Set(r.map(x => x.source))], info = new Map();
      if (src.length) for (const x of await repos(src.map(s => 'repo:' + s).join(' '), 50).catch(e => (out.errors.push('查不到技能的授權：' + String(e.message).slice(0, 80)), []))) info.set(x.name.toLowerCase(), x); // 技能清單沒有授權，回頭查它的 repo
      out.skills = r.map(x => { const i = info.get(x.source.toLowerCase()) ?? {}, item = { ...i, name: x.id, installs: x.installs, url: `https://www.skills.sh/${x.id}`, have: got(x.skillId) || got(x.source) }; return { ...item, ...judge(item) }; }); })().catch(e => out.errors.push('skills.sh 查不到：' + String(e.message).slice(0, 80))),
    github && repos(q + ' archived:false', limit).then(r => { out.repos = r.map(x => ({ ...x, have: got(x.name), ...judge(x) })); }).catch(e => out.errors.push('GitHub 查不到：' + String(e.message).slice(0, 80))),
  ]);
  for (const k of ['skills', 'repos']) out[k].sort((a, b) => b.score - a.score); return out;
}
async function main() {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; }, only = args.includes('--skills') !== args.includes('--repos');
  if (!args[0] || args[0].startsWith('--')) throw Error('要給關鍵字，例如 node find.mjs "threejs shadow"');
  const r = await find(args[0], { skills: !only || args.includes('--skills'), github: !only || args.includes('--repos'), limit: Number(opt('limit', 8)), have: opt('have', 'vendor,skills').split(',') });
  for (const [title, list, n] of [['技能', r.skills, x => `${x.installs.toLocaleString()} 次安裝`], ['GitHub 專案', r.repos, x => `${x.stars.toLocaleString()} 顆星`]]) {
    if (!list.length) continue; console.log(`\n${title}`); for (const x of list) console.log(`  ${x.have ? '已經有' : x.ok ? '可評估' : '不收　'}　${x.name}　${n(x)}、${x.license ?? '授權不明'}、${x.pushed?.slice(0, 10) ?? '日期不明'}　${x.why}${x.about ? `\n            ${x.about}` : ''}`);
  }
  for (const e of r.errors) console.log(e); if (!r.skills.length && !r.repos.length) console.log(r.errors.length ? '沒查成，不代表沒有。' : '找不到，換個同義詞再試一次。');
  if (opt('json')) await writeFile(opt('json'), JSON.stringify(r, null, 1));
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
