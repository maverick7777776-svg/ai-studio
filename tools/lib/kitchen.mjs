// 廚房：掌杓人（廚師）的作品迴路。真的出菜譜（材料到公克、步驟到分鐘、附採買清單），
// 也真的端給同事吃（寫進對方日記與看板資料）。說明見 docs/KITCHEN.md。
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, p, readJSON, writeJSON, writeText, loadRoles, loadConfig, today } from './core.mjs';
import { logEntry } from './life.mjs';

export const CHEF_ID = 'chef';
const base = (...x) => p('memory', 'works', CHEF_ID, ...x);
export const PATHS = {
  recipes: () => base('recipes'), menu: () => base('menu'), avoid: () => base('avoid.json'), seasonal: () => base('pantry', 'seasonal.json'),
  served: () => base('served.json'), works: () => base('README.md'), board: () => p('dashboard', 'data', 'kitchen.json'),
};
export const KINDS = { main: '主食', side: '配菜', soup: '湯' };
// 家裡通常都有的，採買清單另外列，不算在「要買的」裡
export const STAPLES = ['油', '鹽', '糖', '水', '白飯'];
// 手邊食材比對：「蛋」算有「雞蛋」，但「番茄」不算有「番茄醬」
const got = (name, have) => have.some((h) => name === h || name.endsWith(h) || h.endsWith(name));
const VAGUE = /適量|少許|酌量|依個人口味|隨意|一些/;

/** 廚師本人：上工後在 roles/，還沒上工時讀草稿。 */
export function chef(roles = loadRoles()) {
  return roles.find((r) => r.id === CHEF_ID) || readJSON(p('roles', 'drafts', `${CHEF_ID}.json`), null) || { id: CHEF_ID, name: '掌杓人' };
}

export const loadAvoid = () => readJSON(PATHS.avoid(), { note: '', people: {} });
export const loadSeasonal = () => readJSON(PATHS.seasonal(), { items: {} });

export function loadRecipes(dir = PATHS.recipes()) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => readJSON(path.join(dir, f)));
}

export const totalMinutes = (r) => (r.steps || []).reduce((s, x) => s + (Number(x.minutes) || 0), 0);

/** 這個人不能吃這道菜的原因（忌口簿對材料名與 contains 標籤）；沒有就回傳空陣列。 */
export function conflicts(recipe, who, avoid = loadAvoid()) {
  const bans = avoid.people?.[who] || [];
  const words = [...(recipe.ingredients || []).map((i) => i.name), ...(recipe.contains || [])];
  return bans.filter((b) => words.some((w) => w.includes(b) || b.includes(w)));
}

/**
 * 菜譜檢查：這道菜是不是真的照著做得出來。
 * 材料要有公克數、步驟要有分鐘數與火候、不准寫「適量」、要有替換食材。
 */
export function validateRecipe(r) {
  const e = [];
  const need = (ok, msg) => { if (!ok) e.push(msg); };
  need(/^[a-z][a-z0-9-]*$/.test(r.id || ''), 'id 要是小寫英文');
  need(typeof r.name === 'string' && r.name.length >= 2, '缺菜名');
  need(KINDS[r.kind], `kind 只能是 ${Object.keys(KINDS).join('／')}`);
  need(Number.isInteger(r.servings) && r.servings > 0, 'servings 要是正整數（幾人份）');
  need(Array.isArray(r.ingredients) && r.ingredients.length >= 2, '材料至少兩樣');
  for (const i of r.ingredients || []) {
    need(typeof i.name === 'string' && i.name, '材料缺名字');
    need(Number(i.grams) > 0, `「${i.name}」沒有公克數`);
    need(!VAGUE.test(`${i.note || ''}`), `「${i.name}」的備註不能寫適量、少許`);
  }
  need(Array.isArray(r.steps) && r.steps.length >= 2, '步驟至少兩步');
  for (const [k, s] of (r.steps || []).entries()) {
    need(typeof s.do === 'string' && s.do.length >= 4, `第 ${k + 1} 步沒寫做什麼`);
    need(Number(s.minutes) > 0, `第 ${k + 1} 步沒有分鐘數`);
    need(typeof s.heat === 'string' && s.heat, `第 ${k + 1} 步沒寫火候（不開火就寫「不開火」）`);
    need(!VAGUE.test(s.do || ''), `第 ${k + 1} 步不能寫適量、少許`);
  }
  need((r.ingredients || []).some((i) => i.sub), '至少一樣材料要有替換食材');
  need(Array.isArray(r.tools) && r.tools.length > 0, '要寫用到的鍋具');
  need(typeof r.doneWhen === 'string' && r.doneWhen.length >= 4, '要寫怎樣算做好（doneWhen）');
  need(r.effect && typeof r.effect.text === 'string' && r.effect.text, '要寫吃完的人會怎樣（effect.text）');
  // 步驟裡提到的材料都要在材料表裡，材料表裡的也都要用到
  const text = (r.steps || []).map((s) => s.do).join('');
  for (const i of r.ingredients || []) need(i.name === '水' || text.includes(i.name) || (i.alias || []).some((a) => text.includes(a)), `材料「${i.name}」沒有出現在任何步驟`);
  return e;
}

const monthOf = (date) => Number(date.slice(5, 7));

/** 這道菜用了幾樣當季食材。 */
export function inSeason(recipe, date = today(), seasonal = loadSeasonal()) {
  const m = monthOf(date);
  return (recipe.ingredients || []).map((i) => i.name).filter((n) => seasonal.items?.[n]?.months?.includes(m));
}

/** 採買清單：照人數換算，扣掉手邊已經有的。 */
export function shopping(recipes, people, have = []) {
  const sum = {};
  for (const r of recipes) for (const i of r.ingredients) {
    if (i.name === '水') continue;
    const g = Math.round((i.grams * people) / r.servings);
    sum[i.name] = sum[i.name] || { name: i.name, grams: 0, unit: i.unit, sub: i.sub };
    sum[i.name].grams += g;
  }
  return Object.values(sum).map((x) => ({ ...x, staple: STAPLES.includes(x.name), have: got(x.name, have) }));
}

/** 一張菜譜卡（Markdown），份量照人數換算。 */
export function card(r, people = r.servings) {
  const k = people / r.servings;
  const qty = (i) => (i.count ? `${Math.round(i.grams * k)} 公克（約 ${Math.round(i.count * k * 10) / 10} ${i.unit}）` : `${Math.round(i.grams * k)} 公克`);
  return [
    `# ${r.name}`, '',
    `${KINDS[r.kind]}・${people} 人份・全部 ${totalMinutes(r)} 分鐘・用到${r.tools.join('、')}`, '',
    ...(r.why ? [`掌杓人：${r.why}`, ''] : []),
    '## 材料', '', '| 材料 | 份量 | 沒有的話 |', '|---|---|---|',
    ...r.ingredients.map((i) => `| ${i.name}${i.note ? `（${i.note}）` : ''} | ${qty(i)} | ${i.sub || '—'} |`), '',
    '## 步驟', '',
    ...r.steps.map((s, n) => `${n + 1}. ${s.do}（${s.heat}，${s.minutes} 分鐘）`), '',
    `做好的樣子：${r.doneWhen}`, '',
    ...((r.contains || []).length ? [`含有：${r.contains.join('、')}`, ''] : []),
  ].join('\n');
}

/**
 * 今天吃什麼：依人數、時間、手邊食材、累不累、當季、忌口，挑一道主食、一道配菜或湯。
 * 回傳 { date, people, dishes, shopping, skipped }，並存成當日菜單。
 */
export function menu({ date = today(), people = 2, minutes = 40, have = [], tired = false, eaters = ['quan'], write = true } = {}) {
  const avoid = loadAvoid(); const seasonal = loadSeasonal();
  const skipped = [];
  const ok = loadRecipes().filter((r) => {
    const bad = [...new Set(eaters.flatMap((w) => conflicts(r, w, avoid)))];
    if (bad.length) { skipped.push({ id: r.id, name: r.name, why: `忌口：${bad.join('、')}` }); return false; }
    return true;
  });
  const score = (r) => inSeason(r, date, seasonal).length * 3
    + r.ingredients.filter((i) => got(i.name, have)).length * 4
    + (tired && r.easy ? 5 : 0) - totalMinutes(r) / 20;
  // 同分時依日期輪替，免得每天都一樣
  const daySeed = Number(date.replaceAll('-', ''));
  const rank = (list) => list.map((r, i) => ({ r, s: score(r) + ((i + daySeed) % list.length) * 0.01 })).sort((a, b) => b.s - a.s).map((x) => x.r);
  const fits = (list, budget) => rank(list.filter((r) => totalMinutes(r) <= budget && (!tired || r.easy)));
  const main = fits(ok.filter((r) => r.kind === 'main'), minutes)[0];
  if (!main) return { date, people, dishes: [], shopping: [], skipped, reason: `${minutes} 分鐘內${tired ? '、又不累人' : ''}的主食，菜譜簿裡沒有；放寬時間，或請掌杓人想一道新的（kitchen invent）` };
  // 兩道菜可以同時做，所以另一道只要自己不超過時間就行
  const second = fits(ok.filter((r) => r.kind !== 'main'), minutes)[0];
  const dishes = [main, second].filter(Boolean);
  const out = {
    date, people, minutes, tired, have, eaters,
    dishes: dishes.map((r) => ({ id: r.id, name: r.name, kind: r.kind, minutes: totalMinutes(r), inSeason: inSeason(r, date, seasonal) })),
    shopping: shopping(dishes, people, have), skipped,
  };
  if (write) {
    writeJSON(path.join(PATHS.menu(), `${date}.json`), out);
    writeText(path.join(PATHS.menu(), `${date}.md`), menuText(out, dishes));
    board({ today: out });
  }
  return out;
}

export function menuText(m, dishes) {
  const buy = m.shopping.filter((x) => !x.have && !x.staple);
  const staples = m.shopping.filter((x) => x.staple && !x.have);
  return [
    `# ${m.date} 今日菜單（${m.people} 人份）`, '',
    ...m.dishes.map((d) => `- ${KINDS[d.kind]}：${d.name}（${d.minutes} 分鐘${d.inSeason.length ? `，當季：${d.inSeason.join('、')}` : ''}）`), '',
    '## 要買的', '', ...(buy.length ? buy.map((x) => `- ${x.name} ${x.grams} 公克`) : ['- 都有了，不用買']), '',
    ...(staples.length ? [`家裡常備的也看一下夠不夠：${staples.map((x) => `${x.name} ${x.grams} 公克`).join('、')}`, ''] : []),
    ...(m.shopping.some((x) => x.have) ? [`你說家裡已經有：${m.shopping.filter((x) => x.have).map((x) => x.name).join('、')}`, ''] : []),
    ...dishes.map((r) => card(r, m.people).replace(/^# /, '## ').replace(/\n## /g, '\n### ')),
  ].join('\n');
}

/** 看板資料：辦公室讀這份，知道今天吃什麼、誰吃了什麼。 */
export function board(patch = {}) {
  const cur = readJSON(PATHS.board(), { note: '廚房：今天的菜單與誰吃了什麼；由 studio kitchen 寫入，不要手改。', today: null, served: [] });
  const next = { ...cur, ...patch };
  writeJSON(PATHS.board(), next);
  return next;
}

/** 新菜登記進菜譜簿與作品集；第一道標成初作。 */
export function addRecipe(r, { date = today(), by = chef() } = {}) {
  const errs = validateRecipe(r);
  if (errs.length) throw new Error(`這道菜還不能進菜譜簿：\n  ${errs.join('\n  ')}`);
  const file = path.join(PATHS.recipes(), `${r.id}.json`);
  if (fs.existsSync(file)) throw new Error(`菜譜簿已經有 ${r.id}`);
  writeJSON(file, { ...r, addedAt: date });
  const works = PATHS.works();
  const head = `# ${by.name}的作品集\n\n\`日期｜類別｜名稱｜檔案或連結｜說明\`\n\n`;
  const body = fs.existsSync(works) ? fs.readFileSync(works, 'utf8') : head;
  const first = !/^- \d{4}-\d{2}-\d{2}/m.test(body);
  const line = `- ${date}｜作品｜${first ? '🎖 初作：' : ''}${r.name}｜[recipes/${r.id}.json](recipes/${r.id}.json)｜${KINDS[r.kind]}，${r.servings} 人份 ${totalMinutes(r)} 分鐘。${r.why || ''}\n`;
  const at = body.indexOf('\n- ');
  writeText(works, at < 0 ? body + line : body.slice(0, at + 1) + line + body.slice(at + 1));
  return file;
}

/**
 * 想一道新菜：請掌杓人自己的工作階段想，回來的菜譜要通過檢查、避開忌口才收。
 * ask(role, brief) 回傳 { output: 菜譜物件或 JSON 字串 }。
 */
export function invent({ have = [], minutes = 30, people = 2, eaters = ['quan'], wish = '', ask, date = today() }) {
  const me = chef(); const avoid = loadAvoid(); const seasonal = loadSeasonal();
  const m = monthOf(date);
  const season = Object.entries(seasonal.items || {}).filter(([, v]) => v.months.includes(m)).map(([k]) => k);
  const bans = [...new Set(eaters.flatMap((w) => avoid.people?.[w] || []))];
  const sample = loadRecipes()[0];
  const promptFile = me.mind?.prompt && p(me.mind.prompt);
  const self = promptFile && fs.existsSync(promptFile) ? fs.readFileSync(promptFile, 'utf8') : `你是${me.name}（廚師）。${me.persona?.personality || ''}。你會先問：「${me.mind?.asks || ''}」。${me.voice?.never || ''}。`;
  const brief = [
    self, '', '# 想一道新菜', '',
    `- 幾人份：${people}　時間上限：${minutes} 分鐘`,
    `- 手邊有：${have.join('、') || '沒說'}`,
    `- 這個月（${m} 月）當季：${season.join('、')}`,
    `- 不能用：${bans.join('、') || '沒有'}`,
    wish ? `- 想吃的方向：${wish}` : '',
    `- 菜譜簿已經有：${loadRecipes().map((r) => r.name).join('、')}（不要重複）`, '',
    '規則：材料一律寫公克數；步驟寫分鐘數與火候；不准寫適量、少許；至少一樣材料有替換食材；材料要在一般超市或傳統市場買得到。',
    '把菜譜放在 JSON 的 output，格式照這個例子：', '```json', JSON.stringify(sample, null, 1), '```',
  ].filter((x) => x !== '').join('\n');
  const v = ask(me, brief);
  let r = v?.output;
  if (typeof r === 'string') { try { r = JSON.parse(r.match(/\{[\s\S]*\}/)?.[0] || 'null'); } catch { r = null; } }
  if (!r || typeof r !== 'object') throw new Error('掌杓人沒有交出菜譜');
  const bad = [...new Set(eaters.flatMap((w) => conflicts(r, w, avoid)))];
  if (bad.length) throw new Error(`這道菜用了忌口的東西：${bad.join('、')}，退回重想`);
  if (totalMinutes(r) > minutes) throw new Error(`這道菜要 ${totalMinutes(r)} 分鐘，超過 ${minutes} 分鐘，退回重想`);
  const file = addRecipe(r, { date, by: me });
  logEntry(me, { did: `想出新菜「${r.name}」，收進菜譜簿`, next: '找人試做，回報再調整' });
  return { recipe: r, file };
}

/**
 * 端菜：把做好的菜端給同事。忌口的人不給、份數不夠的人排不到；
 * 吃到的人日記多一行，廚師也記一行，看板資料同步更新。
 */
export function serve(recipeId, eaterIds, { date = today(), portions, roles = loadRoles() } = {}) {
  const r = loadRecipes().find((x) => x.id === recipeId);
  if (!r) throw new Error(`菜譜簿沒有這道：${recipeId}`);
  const me = chef(roles); const avoid = loadAvoid();
  const left0 = portions ?? r.servings;
  const want = (eaterIds.includes('all') ? roles.map((x) => x.id) : eaterIds).filter((id) => id !== me.id);
  const ate = []; const missed = [];
  let left = left0;
  for (const id of want) {
    const who = roles.find((x) => x.id === id);
    if (!who) { missed.push({ id, why: '沒有這位同事' }); continue; }
    const bad = conflicts(r, id, avoid);
    if (bad.length) { missed.push({ id, name: who.name, why: `忌口：${bad.join('、')}` }); continue; }
    if (left <= 0) { missed.push({ id, name: who.name, why: `只做了 ${left0} 份，沒排到` }); continue; }
    left--;
    logEntry(who, { did: `吃了${me.name}做的「${r.name}」`, mood: { text: r.effect.text }, next: '—' });
    ate.push({ id, name: who.name, effect: r.effect.text });
  }
  if (!ate.length) throw new Error(`沒有人吃到：${missed.map((m) => `${m.name || m.id}（${m.why}）`).join('、')}`);
  logEntry(me, { did: `做了「${r.name}」${left0} 份，端給${ate.map((a) => a.name).join('、')}`, next: missed.length ? `${missed.map((m) => m.name || m.id).join('、')}沒吃到，下次補` : '—' });
  const rec = { date, at: new Date().toISOString(), recipe: r.id, name: r.name, portions: left0, ate, missed };
  const log = readJSON(PATHS.served(), { note: '端菜紀錄：誰吃了什麼、誰沒吃到與原因。', meals: [] });
  log.meals.unshift(rec);
  writeJSON(PATHS.served(), log);
  board({ served: log.meals.filter((m) => m.date === date) });
  return rec;
}

/** 忌口簿：記下某個人不吃什麼。 */
export function setAvoid(who, { add = [], remove = [] } = {}) {
  const a = loadAvoid();
  const cur = new Set(a.people?.[who] || []);
  add.forEach((x) => cur.add(x)); remove.forEach((x) => cur.delete(x));
  a.people = { ...(a.people || {}), [who]: [...cur] };
  writeJSON(PATHS.avoid(), a);
  return a.people[who];
}

export const rel = (f) => path.relative(ROOT, f);
export { loadConfig };
