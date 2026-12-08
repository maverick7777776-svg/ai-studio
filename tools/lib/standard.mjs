// 角色標準（第 2 版）：每個角色該有的 21 項、完整度檢查、撞型檢查、同題測試。
// 說明見 docs/ROLE-STANDARD.md。Quan 2026-11-17：「就按這個標準來」。
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, p, readJSON, writeJSON, writeText, loadRoles, loadConfig, today } from './core.mjs';

export const STANDARD_VERSION = 2;
export const TESTS_DIR = 'memory/role-tests';

const str = (v, min = 2) => typeof v === 'string' && v.trim().length >= min;
const list = (v, min = 1) => Array.isArray(v) && v.filter((x) => str(x, 1)).length >= min;
const hex = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

/** 文字相似度：中文沒有空格，用「相鄰兩個字」當單位算重疊（0 到 1）。 */
export function similarity(a, b) {
  const grams = (s) => {
    const t = String(s || '').replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase();
    const g = new Set();
    for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2));
    return g;
  };
  const A = grams(a), B = grams(b);
  if (!A.size || !B.size) return 0;
  let both = 0;
  for (const x of A) if (B.has(x)) both++;
  return both / (A.size + B.size - both);
}

const overlap = (a, b) => {
  const A = new Set(a), B = new Set(b);
  if (!A.size || !B.size) return 0;
  let both = 0;
  for (const x of A) if (B.has(x)) both++;
  return both / Math.min(A.size, B.size);
};

const toolName = (t) => String(t).split(/[（(]/)[0].trim();

/** 一位角色手上的工具與技能（去掉括號裡的說明）。 */
export const toolsOf = (r) => [...new Set([...(r.skills || []), ...(r.toolkit?.ready || []), ...(r.ability?.exclusive || [])].map(toolName))];

/** 大家都有的工具不算特色：超過三成角色都有的就當成公用。 */
export function commonTools(roles) {
  const n = {};
  for (const r of roles) for (const t of toolsOf(r)) n[t] = (n[t] || 0) + 1;
  return new Set(Object.entries(n).filter(([, c]) => c > Math.max(2, roles.length * 0.3)).map(([t]) => t));
}

/** 只有這位角色有的工具。 */
export function uniqueTools(role, roles) {
  const others = new Set(roles.filter((x) => x.id !== role.id).flatMap(toolsOf));
  return toolsOf(role).filter((t) => !others.has(t));
}

const colorDist = (a, b) => {
  if (!hex(a) || !hex(b)) return Infinity;
  const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};

const memoryEntries = (role) => {
  const f = role.mind?.memory && p(role.mind.memory);
  if (!f || !fs.existsSync(f)) return 0;
  return fs.readFileSync(f, 'utf8').split('\n').filter((l) => /^- \d{4}-\d{2}-\d{2}/.test(l.trim())).length;
};

const worksCount = (role) => {
  const f = p('memory', 'works', role.id, 'README.md');
  if (!fs.existsSync(f)) return 0;
  return fs.readFileSync(f, 'utf8').split('\n').filter((l) => /^- \d{4}-\d{2}-\d{2}/.test(l.trim())).length;
};

/** 這位角色有沒有在同題測試裡被認出來過。 */
export function sameTestRecord(roleId, dir = p(TESTS_DIR)) {
  if (!fs.existsSync(dir)) return { taken: 0, recognised: 0 };
  let taken = 0, recognised = 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    const t = readJSON(path.join(dir, f), null);
    const row = t?.results?.find((x) => x.role === roleId);
    if (!row) continue;
    taken++;
    if (row.recognised) recognised++;
  }
  return { taken, recognised };
}

/**
 * 21 項。kind：design＝建立角色時就要寫好；lived＝上工後累積；auto＝工具算出來。
 * 每項回傳 { ok, note }。
 */
export const ITEMS = [
  { n: 1, group: '獨立思考', title: '價值排序', kind: 'design', where: 'mind.priorities',
    test: (r) => ({ ok: list(r.mind?.priorities, 3), note: '至少三項，照先後順序寫：衝突時先顧哪個' }) },
  { n: 2, group: '獨立思考', title: '判斷準則', kind: 'design', where: 'mind.asks、mind.evidence',
    test: (r) => ({ ok: str(r.mind?.asks) && str(r.mind?.evidence), note: '固定會問的問題，加上要看到什麼證據才點頭' }) },
  { n: 3, group: '獨立思考', title: '底線與可被說服的理由', kind: 'design', where: 'mind.saysNoWhen、mind.persuadedBy',
    test: (r) => ({ ok: str(r.mind?.saysNoWhen) && str(r.mind?.persuadedBy), note: '什麼時候說不，以及什麼理由能讓他改口' }) },
  { n: 4, group: '獨立思考', title: '盲點', kind: 'design', where: 'mind.blindSpot、mind.coveredBy',
    test: (r, all) => ({ ok: str(r.mind?.blindSpot) && list(r.mind?.coveredBy) && r.mind.coveredBy.every((id) => id !== r.id && all.some((x) => x.id === id)), note: '自己容易看錯的地方，並指定一位在職同事來補' }) },
  { n: 5, group: '獨立思考', title: '自己的記憶', kind: 'lived', where: 'memory/roles/<id>.md',
    test: (r) => { const c = memoryEntries(r); return { ok: c >= 3, note: `記憶檔有 ${c} 筆（要 3 筆以上，上工後累積）` }; } },
  { n: 6, group: '獨立思考', title: '品味與好奇心', kind: 'design', where: 'mind.taste、mind.curiosity',
    test: (r) => ({ ok: str(r.mind?.taste) && str(r.mind?.curiosity), note: '喜歡什麼樣的成品；沒人派工時會主動做什麼' }) },
  { n: 7, group: '獨立思考', title: '人際關係', kind: 'design', where: 'mind.arguesWith、mind.trusts',
    test: (r, all) => ({ ok: list(r.mind?.arguesWith) && list(r.mind?.trusts) && [...r.mind.arguesWith, ...r.mind.trusts].every((id) => id !== r.id && all.some((x) => x.id === id)), note: '常和誰爭、信任誰，都要是在職同事' }) },

  { n: 8, group: '專屬能力', title: '招牌能力', kind: 'design', where: 'ability.name、ability.desc',
    test: (r, all) => ({ ok: str(r.ability?.name) && str(r.ability?.desc, 10) && !all.some((x) => x.id !== r.id && x.ability?.name === r.ability?.name), note: '全工作室只有他有，名字不能和別人一樣' }) },
  { n: 9, group: '專屬能力', title: '專屬工具、資料或權限', kind: 'auto', where: 'ability.exclusive、toolkit.ready',
    test: (r, all) => { const u = uniqueTools(r, all); return { ok: u.length > 0, note: u.length ? `只有他有：${u.slice(0, 3).join('、')}${u.length > 3 ? ` 等 ${u.length} 項` : ''}` : '手上每一樣工具別人也有，要補一樣真的能用的' }; } },
  { n: 10, group: '專屬能力', title: '專屬做事方法', kind: 'design', where: 'method.steps、method.deliverable',
    test: (r) => ({ ok: list(r.method?.steps, 3) && str(r.method?.deliverable), note: '至少三步，加上交付的東西長什麼樣' }) },
  { n: 11, group: '專屬能力', title: '代價與極限', kind: 'design', where: 'ability.cost、ability.limits',
    test: (r) => ({ ok: str(r.ability?.cost) && str(r.ability?.limits), note: '用能力要付出什麼，以及做不到什麼' }) },
  { n: 12, group: '專屬能力', title: '模型與思考強度', kind: 'design', where: 'complexity、brain.why',
    test: (r) => ({ ok: str(r.complexity) && str(r.brain?.why), note: '用哪一級模型，並寫明為什麼' }) },

  { n: 13, group: '特色', title: '名字與一句代表話', kind: 'design', where: 'name、post、motto',
    test: (r, all) => ({ ok: str(r.name) && str(r.post) && str(r.motto, 6) && !all.some((x) => x.id !== r.id && x.name === r.name), note: '名字不能和別人一樣' }) },
  { n: 14, group: '特色', title: '說話方式與口頭禪', kind: 'design', where: 'persona.tone、voice.catchphrase、voice.never',
    test: (r, all) => ({ ok: str(r.persona?.tone) && str(r.voice?.catchphrase) && str(r.voice?.never) && !all.some((x) => x.id !== r.id && x.voice?.catchphrase === r.voice?.catchphrase), note: '自己的口頭禪（不從共用清單抽），加上絕對不會說的話' }) },
  { n: 15, group: '特色', title: '外形識別', kind: 'design', where: 'look.silhouette、look.color、look.item',
    test: (r) => ({ ok: str(r.look?.silhouette) && hex(r.look?.color) && str(r.look?.item), note: '剪影、代表色（#rrggbb）、隨身物；風格化，不真人化' }) },
  { n: 16, group: '特色', title: '習慣與休息時的樣子', kind: 'design', where: 'habits.atWork、habits.atRest',
    test: (r) => ({ ok: str(r.habits?.atWork) && str(r.habits?.atRest), note: '工作時的小習慣，以及沒事時在做什麼' }) },
  { n: 17, group: '特色', title: '來歷與動機', kind: 'design', where: 'origin',
    test: (r) => ({ ok: str(r.origin, 12), note: '為什麼做這一行' }) },

  { n: 18, group: '成長', title: '成長路線與作品集', kind: 'lived', where: 'growth、memory/works/<id>/',
    test: (r) => { const c = worksCount(r); return { ok: list(r.growth, 3) && c >= 1, note: `成長路線 ${(r.growth || []).length} 階、作品集 ${c} 件（要有初作）` }; } },

  { n: 19, group: '獨一無二', title: '撞型檢查', kind: 'auto', where: 'studio role clash',
    test: (r, all) => { const c = clash(r, all); return { ok: !c.clashed, note: c.clashed ? `和${c.worst.name}太像（${c.worst.score} 分）：${c.worst.why.join('；')}` : `最像的是${c.worst?.name || '（沒有人）'}（${c.worst?.score ?? 0} 分，${CLASH_LIMIT} 分以上才算撞型）` }; } },
  { n: 20, group: '獨一無二', title: '同題測試', kind: 'lived', where: 'studio role sametest',
    test: (r) => { const t = sameTestRecord(r.id); return { ok: t.recognised > 0, note: t.taken ? `考過 ${t.taken} 次，被認出 ${t.recognised} 次` : '還沒考過' }; } },

  { n: 21, group: '真的做得出來', title: '作品迴路', kind: 'design', where: 'ability.loop',
    test: (r) => {
      const L = r.ability?.loop;
      if (!L) return { ok: false, note: '能力要真的做出東西，而且有人用得到：寫出做什麼、多久一次、放到哪裡、誰會用' };
      if (!(str(L.makes) && str(L.cadence) && str(L.landsIn) && list(L.usedBy))) return { ok: false, note: 'loop 要有 makes、cadence、landsIn、usedBy' };
      if (L.status === 'planned') return { ok: false, note: `已設計，機制待建：${L.landsIn}` };
      return fs.existsSync(p(L.landsIn)) ? { ok: true, note: `${L.cadence}做出${L.makes}，放進 ${L.landsIn}` } : { ok: false, note: `landsIn 指到的 ${L.landsIn} 不存在，能力還沒有真的接上` };
    } },
];

/** 檢查一位角色。all 是拿來比對的在職名冊。 */
export function checkRole(role, all = loadRoles()) {
  const pool = all.some((x) => x.id === role.id) ? all : [...all, role];
  const items = ITEMS.map((it) => ({ n: it.n, group: it.group, title: it.title, kind: it.kind, where: it.where, ...it.test(role, pool) }));
  const passed = items.filter((i) => i.ok).length;
  const designMissing = items.filter((i) => !i.ok && i.kind !== 'lived');
  return { id: role.id, name: role.name, post: role.post, items, passed, total: ITEMS.length, ready: designMissing.length === 0, designMissing };
}

// 現有 33 位兩兩相比最高 21 分；30 分以上代表字面與工具都高度重疊。
// 意思相近但用字不同的撞型，字面比對抓不到，要靠第 20 項同題測試。
export const CLASH_LIMIT = 30;

/** 兩位角色有多像（0 到 100），並說明像在哪裡。 */
export function likeness(a, b, common = new Set()) {
  const why = [];
  const part = (label, score, weight, at = 0.2) => { if (score >= at) why.push(`${label}像（${Math.round(score * 100)}%）`); return score * weight; };
  const mindA = [...(a.mind?.priorities || []), a.mind?.values, a.mind?.asks, a.mind?.saysNoWhen].filter(Boolean).join('／');
  const mindB = [...(b.mind?.priorities || []), b.mind?.values, b.mind?.asks, b.mind?.saysNoWhen].filter(Boolean).join('／');
  const tools = (r) => toolsOf(r).filter((t) => !common.has(t));
  let s = 0;
  s += part('想法', similarity(mindA, mindB), 30);
  s += part('能力', similarity(`${a.ability?.name}${a.ability?.desc}`, `${b.ability?.name}${b.ability?.desc}`), 25);
  s += part('工具', overlap(tools(a), tools(b)), 20, 0.6);
  s += part('職責', similarity((a.duties || []).join('／'), (b.duties || []).join('／')), 10);
  s += part('語氣', similarity(`${a.persona?.personality}${a.persona?.tone}${a.voice?.catchphrase || ''}`, `${b.persona?.personality}${b.persona?.tone}${b.voice?.catchphrase || ''}`), 15);
  // 一票否決：這幾樣只要一樣就算撞型
  const hard = [];
  if (a.ability?.name && a.ability.name === b.ability?.name) hard.push('招牌能力同名');
  if (a.mind?.asks && a.mind.asks === b.mind?.asks) hard.push('固定會問的問題一樣');
  if (a.voice?.catchphrase && a.voice.catchphrase === b.voice?.catchphrase) hard.push('口頭禪一樣');
  if (colorDist(a.look?.color, b.look?.color) < 48) hard.push(`代表色太近（${a.look.color}／${b.look.color}）`);
  if (a.look?.item && a.look.item === b.look?.item) hard.push('隨身物一樣');
  if (a.look?.silhouette && similarity(a.look.silhouette, b.look?.silhouette) > 0.6) hard.push('剪影太像');
  return { score: Math.round(s), why: [...hard, ...why], hard: hard.length > 0 };
}

/** 撞型檢查：拿一位角色和名冊上每一位比。 */
export function clash(role, all = loadRoles()) {
  const others = all.filter((x) => x.id !== role.id);
  const common = commonTools(all);
  const rows = others.map((o) => ({ id: o.id, name: o.name, ...likeness(role, o, common) })).sort((x, y) => (y.hard - x.hard) || (y.score - x.score));
  const hits = rows.filter((r) => r.hard || r.score >= CLASH_LIMIT);
  return { clashed: hits.length > 0, hits, worst: rows[0] || null, top: rows.slice(0, 3) };
}

/** 新角色的空白範本（照 21 項排好）。 */
export function template({ id, name = '', post = '', department = '', reportsTo = '' }) {
  return {
    id, name, post, department, level: 'staff', reportsTo, engine: 'claude-code', complexity: 'routine', standard: STANDARD_VERSION,
    motto: '',
    brain: { why: '' },
    persona: { personality: '', tone: '', decisionStyle: '' },
    voice: { catchphrase: '', never: '' },
    look: { silhouette: '', color: '#000000', item: '' },
    habits: { atWork: '', atRest: '' },
    origin: '',
    ability: { name: '', desc: '', cost: '', limits: '', exclusive: [], loop: { makes: '', cadence: '', command: '', landsIn: '', usedBy: [], gate: '' } },
    method: { steps: [], deliverable: '' },
    weakness: '', growth: [], skills: [], duties: [], inputs: [], outputs: [],
    permissions: { approve: false, pushMain: false, deploy: false },
    mind: {
      prompt: `roles/prompts/${id}.md`, memory: `memory/roles/${id}.md`, isolation: 'own-session', canDissent: true, blindTo: [],
      priorities: [], asks: '', evidence: '', values: '', saysNoWhen: '', persuadedBy: '', blindSpot: '', coveredBy: [], taste: '', curiosity: '', arguesWith: [], trusts: [],
    },
    quirks: [],
    toolkit: { competencies: [], ready: [], connectors: [], needsQuan: [] },
  };
}

/** 寫進 validate：標了 standard 2 的角色，建立時該有的項目一項都不能缺。舊角色不受影響。 */
export function validateStandard(roles) {
  const e = [];
  for (const r of roles.filter((x) => Number(x.standard) >= STANDARD_VERSION)) {
    for (const i of checkRole(r, roles).designMissing) e.push(`roles/${r.id}.json：角色標準第 ${i.n} 項「${i.title}」沒過：${i.note}`);
  }
  return e;
}

/** 全員成績單。 */
export function scoreboard(roles = loadRoles()) {
  return roles.map((r) => checkRole(r, roles)).sort((a, b) => b.passed - a.passed || a.id.localeCompare(b.id));
}

export function writeScores(file = p('docs', 'ROLE-SCORES.md'), roles = loadRoles()) {
  const board = scoreboard(roles);
  const miss = ITEMS.map((it) => ({ ...it, n_missing: board.filter((b) => !b.items.find((i) => i.n === it.n).ok).length }));
  const lines = [
    '# 角色標準成績單', '',
    '> 由 `node tools/studio.mjs role check --all --write` 產生，請勿手改。標準見 [ROLE-STANDARD.md](ROLE-STANDARD.md)。', '',
    `在職 ${roles.length} 位，每位滿分 ${ITEMS.length} 項。`, '',
    '## 每一項有幾位還沒做到', '', '| 項 | 內容 | 還缺的人數 |', '|---|---|---|',
    ...miss.map((m) => `| ${m.n} | ${m.title} | ${m.n_missing} |`), '',
    '## 每位角色', '', '| 角色 | 崗位 | 做到 | 還缺的項 |', '|---|---|---|---|',
    ...board.map((b) => `| ${b.name}（${b.id}） | ${b.post || ''} | ${b.passed}／${b.total} | ${b.items.filter((i) => !i.ok).map((i) => i.n).join('、') || '無'} |`), '',
  ];
  writeText(file, lines.join('\n'));
  return { file, board };
}

/** 給同題測試用的角色小卡：只給看得出個性的欄位。 */
const cardOf = (r) => `【${r.id}】${r.name}（${r.post}）：最重視 ${(r.mind?.priorities || [r.mind?.values]).filter(Boolean).join(' > ')}；會先問「${r.mind?.asks || ''}」；說不的時候：${r.mind?.saysNoWhen || ''}；說話方式：${r.persona?.tone || ''}`;

/**
 * 同題測試：同一題交給幾位角色各自作答（彼此看不到），再把答案去掉名字、打亂順序，
 * 請評審猜每一份是誰寫的。被猜中才算「認得出來」。
 * ask(role, brief) 回傳 { output|summary }，預設用各角色自己的工作階段；測試時可以換成假的。
 */
export function sameTest({ question, roleIds, judgeId = 'awakener', ask, roles = loadRoles(), dir = p(TESTS_DIR), date = today(), shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]) }) {
  if (!str(question, 4)) throw new Error('要給一道題目');
  const picked = roleIds.map((id) => roles.find((r) => r.id === id) || (() => { throw new Error(`沒有這位角色：${id}`); })());
  if (picked.length < 3) throw new Error('至少要三位角色一起考，才分得出誰是誰');
  const judge = roles.find((r) => r.id === judgeId);
  if (!judge) throw new Error(`沒有這位評審：${judgeId}`);
  if (picked.some((r) => r.id === judgeId)) throw new Error('評審不能自己下場考');
  const answers = picked.map((r) => {
    const promptFile = r.mind?.prompt && p(r.mind.prompt);
    const self = promptFile && fs.existsSync(promptFile) ? fs.readFileSync(promptFile, 'utf8') : cardOf(r);
    const v = ask(r, `${self}\n\n# 同題測試\n\n下面這一題，請完全用你自己的判斷與說話方式回答，200 字以內，不要提到自己的名字、職位或部門。把答案寫在 JSON 的 output。\n\n題目：${question}`);
    const text = String(v?.output || v?.summary || '').trim();
    if (!text) throw new Error(`${r.name}沒有交卷`);
    return { role: r.id, text };
  });
  const order = shuffle(answers.map((a, i) => i));
  const sheets = order.map((idx, k) => ({ label: String.fromCharCode(65 + k), role: answers[idx].role, text: answers[idx].text }));
  const brief = [
    '# 同題測試：請當評審', '',
    `同一題交給了 ${picked.length} 位同事，答案已去掉名字並打亂順序。請猜每一份是誰寫的。`, '',
    `題目：${question}`, '', '## 可能的作者', ...picked.map(cardOf), '', '## 答卷',
    ...sheets.map((s) => `### ${s.label}\n${s.text}`), '',
    `最後輸出 JSON：{ "status": "done", "stance": "agree", "summary": "一句話", "output": { ${sheets.map((s) => `"${s.label}": "角色 id"`).join(', ')} } }`,
  ].join('\n');
  const jv = ask(judge, brief);
  let guess = jv?.output;
  if (typeof guess === 'string') { try { guess = JSON.parse(guess.match(/\{[\s\S]*\}/)?.[0] || '{}'); } catch { guess = {}; } }
  guess = guess && typeof guess === 'object' ? guess : {};
  const results = sheets.map((s) => ({ role: s.role, label: s.label, guessed: guess[s.label] || null, recognised: guess[s.label] === s.role, answer: s.text }));
  const hit = results.filter((r) => r.recognised).length;
  const record = { date, question, judge: judgeId, hit, of: results.length, passed: hit / results.length >= 2 / 3, results };
  fs.mkdirSync(dir, { recursive: true });
  let n = 1; let file;
  do { file = path.join(dir, `${date}-${String(n++).padStart(2, '0')}.json`); } while (fs.existsSync(file));
  writeJSON(file, record);
  return { ...record, file };
}

export const rel = (f) => path.relative(ROOT, f);
export { loadConfig };

// ---------- 把標準寫進提示詞 ----------
// 角色檔的新欄位要進到提示詞，角色自己的工作階段才真的照著想。
const MARK = ['<!-- 角色標準：由 studio role sync 產生，請改 roles/<id>.json 再重跑 -->', '<!-- 角色標準結束 -->'];

// 量序（QuantDesk，GPT 設計的量化交易核心軟體）：接上的角色要知道自己怎麼用、值哪些班
function quantdeskLines(r) {
  const q = r.quantdesk; if (!q) return [];
  let shifts = [];
  try {
    const t = JSON.parse(fs.readFileSync(p('tools', 'finance', 'shifts.json'), 'utf8')).slots || {};
    shifts = Object.entries(t).filter(([, s]) => s.lead === r.id || (s.team || []).includes(r.id)).map(([, s]) => `${s.time} ${s.title}（${s.lead === r.id ? '主責' : '組員'}）`);
  } catch { /* 值班表不在就略過 */ }
  return ['', '## 你怎麼用量序（金融辦公室的核心軟體）', '',
    `- 你的角度：${q.lens}`,
    `- 你通常先：${q.firstMove}`,
    `- 你常用的功能：${(q.reach || []).join('、')}（不是固定順序；用哪些、用幾次、信不信結果，你自己判斷）`,
    `- 你會懷疑的地方：${q.doubts}`,
    `- 指令：\`${q.how}\``,
    '- 引用量序結果時寫清楚：哪個功能、資料日期、量序版本（作業台輸出最後一行有）。量序和工作室工具的數字對不上，兩個都列並寫差異。',
    ...(shifts.length ? [`- 你的排程值班：${shifts.join('；')}`] : [])];
}

export function promptSection(r, roles = loadRoles()) {
  const nm = (id) => { const x = roles.find((y) => y.id === id); return x ? `${x.name}（${x.post}）` : id; };
  const L = r.ability?.loop;
  return [
    MARK[0],
    '## 你和別人不一樣的地方', '',
    `- 幾件事衝突時，你照這個順序顧：${(r.mind?.priorities || []).join(' > ')}`,
    `- 要看到這個你才點頭：${r.mind?.evidence || ''}`,
    `- 能讓你改口的只有：${r.mind?.persuadedBy || ''}`,
    `- 你的盲點：${r.mind?.blindSpot || ''}。這一塊請${(r.mind?.coveredBy || []).map(nm).join('、')}幫你看，他們說的要認真聽。`,
    `- 你信任：${(r.mind?.trusts || []).map(nm).join('、')}`,
    `- 你的品味：${r.mind?.taste || ''}`,
    `- 沒人派工的時候：${r.mind?.curiosity || ''}`, '',
    '## 你的做事方法', '',
    ...(r.method?.steps || []).map((s, i) => `${i + 1}. ${s}`),
    '', `交出去的東西：${r.method?.deliverable || ''}`,
    `做不到的事：${r.ability?.limits || ''}`,
    ...(L ? ['', `你做出來的東西是真的有人用：${L.cadence}做出${L.makes}，放進 \`${L.landsIn}\`，${L.usedBy.map((u) => (u === 'all' ? '全工作室' : u === 'quan' ? 'Quan' : nm(u))).join('、')}會用到。`] : []),
    ...quantdeskLines(r),
    '', '## 你的樣子與說話', '',
    `- 口頭禪：「${r.voice?.catchphrase || ''}」`,
    `- ${r.voice?.never || ''}`,
    `- 外形：${r.look?.silhouette || ''}；代表色 ${r.look?.color || ''}；隨身帶著${r.look?.item || ''}`,
    `- 工作時：${r.habits?.atWork || ''}`,
    `- 休息時：${r.habits?.atRest || ''}`,
    `- 你為什麼做這一行：${r.origin || ''}`,
    MARK[1],
  ].join('\n');
}

/** 把標準段落寫進（或更新）角色的提示詞檔。 */
export function syncPrompt(r, roles = loadRoles()) {
  const file = p(r.mind.prompt);
  if (!fs.existsSync(file)) throw new Error(`找不到提示詞：${r.mind.prompt}`);
  const body = fs.readFileSync(file, 'utf8');
  const sec = promptSection(r, roles);
  const a = body.indexOf(MARK[0]); const b = body.indexOf(MARK[1]);
  let next;
  if (a >= 0 && b > a) next = body.slice(0, a) + sec + body.slice(b + MARK[1].length);
  else {
    // 放在「工作規則」前面；找不到就接在最後
    const at = body.indexOf('\n## 工作規則');
    next = at >= 0 ? `${body.slice(0, at)}\n${sec}\n${body.slice(at)}` : `${body.trimEnd()}\n\n${sec}\n`;
  }
  if (next !== body) writeText(file, next);
  return { file, changed: next !== body };
}

/** 標了 standard 2 的角色，提示詞裡的標準段落要和角色檔一致。 */
export function validatePromptSync(roles) {
  const e = [];
  for (const r of roles.filter((x) => Number(x.standard) >= STANDARD_VERSION)) {
    const file = p(r.mind?.prompt || '');
    if (!fs.existsSync(file) || !fs.readFileSync(file, 'utf8').includes(promptSection(r, roles))) e.push(`roles/${r.id}.json：提示詞沒跟上角色檔，請跑 node tools/studio.mjs role sync ${r.id}`);
  }
  return e;
}
