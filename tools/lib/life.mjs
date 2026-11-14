// 公司生活：小狀態（心情）、日記、紀律、提案、創意大賽與獎勵、模型分派。
// 所有「好玩」的東西都要真的有作用：回家反省會擋派工、獎勵會加用量、被退回會重跑。
import fs from 'node:fs';
import path from 'node:path';
import { p, readJSON, writeJSON, loadConfig, today, fmtTime } from './core.mjs';

// ---------- 小狀態 ----------

/** 依 seed 穩定挑一個（同一次執行同一個角色每次都一樣，方便重現）。 */
export function pick(list, seed) {
  if (!list?.length) return null;
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return list[Math.abs(h) % list.length];
}

/** 平常隨機出現的小狀態種類；其他種類（queue、approval、rejected、approved、scolded、suspended）只在真的發生時才用。 */
export const AMBIENT_KINDS = ['daily', 'slacking', 'dozing'];

/** 小狀態清單的一筆：舊格式是字串，新格式是 { id, text, pose, trope?, effect? }。 */
export function moodEntry(x, fallbackId) {
  return typeof x === 'string' ? { id: fallbackId, text: x, pose: null } : { ...x };
}

/**
 * 小狀態：大狀態（工作中／等待／完成／錯誤）底下的「現在在幹嘛」。
 * kind 指定時用指定的（例如 rejected、suspended），否則依 seed 從平常的種類（daily、slacking、dozing）一起挑。
 * 回傳 { kind, id, text, pose, trope?, effect? }；text 裡的 {boss}、{n} 由呼叫端填。
 */
export function mood(status, seed, kind, config = loadConfig(), prefer = []) {
  const M = config.moods?.[status] || {};
  const kinds = kind && M[kind] ? [kind] : AMBIENT_KINDS.filter((k) => M[k]);
  const pool = kinds.flatMap((k) => (M[k] || []).map((x, i) => ({ kind: k, ...moodEntry(x, `${status}.${k}.${i}`) })));
  // 性格調味：角色的職場動漫典型偏好某些小狀態，大約一半的機會從偏好的裡面挑
  const fav = pool.filter((m) => prefer.includes(m.id));
  if (fav.length && pick([true, false], `${seed}:quirk`)) return pick(fav, seed);
  return pick(pool, seed) || null;
}

/** 角色的典型偏好的小狀態 id（roles/library/tropes.json 的 favorMoods） */
export function favoredMoods(role, lib = readJSON(p('roles', 'library', 'tropes.json'), { tropes: [] })) {
  const q = new Set(role?.quirks || []);
  return lib.tropes.filter((t) => q.has(t.id)).flatMap((t) => t.favorMoods || []);
}

// ---------- 日記 ----------
// 角色日記：時間戳工作日誌（做了什麼→心情→下一步）＋ 決策日誌（決策當下就寫，事後回顧）。
// 來源：Farnam Street 決策日誌、Interstitial Journaling（見 references/README.md 第 5 節）。

const month = (tz) => today(tz).slice(0, 7);
export const roleJournalPath = (roleId, tz) => p('memory', 'journals', roleId, `${month(tz)}.md`);
export const companyJournalPath = (tz) => p('memory', 'journals', 'company', `${month(tz)}.md`);

function append(file, header, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, header);
  fs.appendFileSync(file, text);
}

function ensureDay(file, header, tz) {
  const d = today(tz);
  const body = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (!body.includes(`\n## ${d}\n`)) append(file, header, `\n## ${d}\n`);
}

const hhmm = (tz) => fmtTime(new Date().toISOString(), tz).slice(11, 16);

/** 時間戳工作日誌：一行一筆。 */
export function logEntry(role, { did, mood: m, next }, config = loadConfig()) {
  const tz = config.timezone;
  const file = roleJournalPath(role.id, tz);
  const header = `# ${role.name}的工作日記（${month(tz)}）\n\n只有${role.name}本人寫。格式：時間｜做了什麼｜當下小狀態｜下一步。決策另記在「決策」區塊，事後回顧對照結果。\n`;
  ensureDay(file, header, tz);
  append(file, header, `- ${hhmm(tz)}｜${did}｜${m ? m.text : '—'}｜${next || '—'}\n`);
  return file;
}

/**
 * 決策日誌：情境、問題、考慮過的選項、決定、理由、預期結果與信心、當下狀態、回顧日。
 * 回顧日到了要回來寫「實際結果」，比對當初的判斷。
 */
export function logDecision(who, d, config = loadConfig(), { company = false } = {}) {
  const tz = config.timezone;
  const file = company ? companyJournalPath(tz) : roleJournalPath(who.id, tz);
  const header = company
    ? `# 公司決策日誌（${month(tz)}）\n\n記錄公司層級的決定：否決、異議、同意、回家反省、創意大賽、獎勵。每筆寫在決定的當下，回顧日回來補「實際結果」。\n`
    : `# ${who.name}的工作日記（${month(tz)}）\n\n只有${who.name}本人寫。\n`;
  ensureDay(file, header, tz);
  const review = new Date(Date.now() + (d.reviewInDays ?? 7) * 86400000).toISOString().slice(0, 10);
  const lines = [
    `\n### ${hhmm(tz)} 決策：${d.title}${company ? `（${who.name}）` : ''}`,
    `- 情境：${d.context || '—'}`,
    `- 問題：${d.problem || '—'}`,
    `- 考慮過的選項：${(d.options || []).join('／') || '—'}`,
    `- 決定：**${d.decision}**`,
    `- 理由：${(d.reasons || []).join('；') || '—'}`,
    `- 預期結果：${d.expected || '—'}（信心 ${d.confidence ?? '—'}）`,
    `- 當下狀態：${d.state || '—'}`,
    `- 回顧日：${review}　實際結果：（待回顧）`,
    '',
  ];
  append(file, header, lines.join('\n'));
  return file;
}

/** 列出回顧日已到、還沒補實際結果的決策。 */
export function dueReviews(config = loadConfig(), now = new Date()) {
  const dir = p('memory', 'journals');
  if (!fs.existsSync(dir)) return [];
  const out = [];
  const todayStr = now.toISOString().slice(0, 10);
  for (const who of fs.readdirSync(dir)) {
    for (const f of fs.readdirSync(path.join(dir, who)).filter((x) => x.endsWith('.md'))) {
      const text = fs.readFileSync(path.join(dir, who, f), 'utf8').replace(/\r\n/g, '\n'); // Windows 換行會讓比對整個失效（2026-11-12：14 筆過期回顧一筆都沒列出）
      const re = /### (\S+) 決策：(.+)\n[\s\S]*?- 回顧日：(\d{4}-\d{2}-\d{2})　實際結果：（待回顧）/g;
      for (const m of text.matchAll(re)) if (m[3] <= todayStr) out.push({ who, file: `memory/journals/${who}/${f}`, title: m[2], review: m[3] });
    }
  }
  return out;
}

// ---------- 紀律：挨罵、重做、回家反省 ----------

const DISCIPLINE = () => p('memory', 'ledger', 'discipline.json');

export function loadDiscipline() {
  return readJSON(DISCIPLINE(), { errors: {}, suspended: {} });
}

/** 角色今天是不是在家反省。回傳原因或 null。 */
export function suspension(roleId, config = loadConfig()) {
  const d = loadDiscipline();
  const s = d.suspended[roleId];
  if (s && s.until > today(config.timezone)) return s;
  return null;
}

/**
 * 記一次錯誤，回傳後果：第一次挨罵＋重做；當天累積到上限（或嚴重錯誤）就回家反省到明天。
 */
export function recordError(roleId, reason, config = loadConfig(), { severe = false } = {}) {
  const d = loadDiscipline();
  const t = today(config.timezone);
  const key = `${t}:${roleId}`;
  d.errors[key] = (d.errors[key] || 0) + 1;
  const max = config.discipline?.errorsBeforeSuspension ?? 2;
  let consequence = 'scolded';
  if (severe || d.errors[key] >= max) {
    const until = new Date(Date.now() + 86400000);
    d.suspended[roleId] = { since: t, until: today(config.timezone, until), reason };
    consequence = 'suspended';
  }
  for (const k of Object.keys(d.errors)) if (k.slice(0, 10) < t) delete d.errors[k];
  writeJSON(DISCIPLINE(), d);
  return { consequence, count: d.errors[key] };
}

// ---------- 獎勵 ----------

const REWARDS = () => p('memory', 'ledger', 'rewards.json');

export function loadRewards() {
  return readJSON(REWARDS(), { points: {}, bonuses: [] });
}

/** 今天還有效的額外用量（創意大賽獎勵）。 */
export function bonusRuns(roleId, config = loadConfig()) {
  const t = today(config.timezone);
  return loadRewards().bonuses.filter((b) => b.role === roleId && b.from <= t && b.until >= t).reduce((s, b) => s + b.runs, 0);
}

export function grantReward(roleId, { points = 0, runs = 0, days = 7, reason }, config = loadConfig()) {
  const r = loadRewards();
  r.points[roleId] = (r.points[roleId] || 0) + points;
  const from = today(config.timezone);
  if (runs) r.bonuses.push({ role: roleId, runs, from, until: today(config.timezone, new Date(Date.now() + (days - 1) * 86400000)), reason });
  writeJSON(REWARDS(), r);
  return r;
}

// ---------- 提案（私底下的想法簡報） ----------

const PROPOSALS = () => p('memory', 'proposals');

export function slug(s) {
  return String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'idea';
}

export function submitProposal(role, { title, kind, problem, idea, benefit, cost, firstStep, file: work }, config = loadConfig()) {
  if (!title || !idea) throw new Error('提案至少要有 title 與 idea');
  // 提案不能是虛無的：要嘛有具體的第一步，要嘛附上已經做出來的作品
  if (!String(firstStep || '').trim() && !String(work || '').trim()) throw new Error('提案要寫具體的第一步（firstStep），或附上作品檔案（file）');
  const t = today(config.timezone);
  const file = path.join(PROPOSALS(), `${t}-${role.id}-${slug(title)}.md`);
  const meta = { title, kind: kind || '其他', author: role.id, authorName: role.name, date: t, status: 'open', ...(work ? { work } : {}) };
  const body = [
    '<!-- proposal ' + JSON.stringify(meta) + ' -->',
    `# ${title}`, '',
    `提案人：${role.name}　日期：${t}　類別：${kind || '其他'}`, '',
    '## 我看到的問題', problem || '—', '',
    '## 我的想法', idea, '',
    '## 好處', benefit || '—', '',
    '## 代價與風險', cost || '—', '',
    '## 第一步', firstStep || '—', '',
    ...(work ? ['## 作品', work, ''] : []),
  ].join('\n');
  fs.mkdirSync(PROPOSALS(), { recursive: true });
  fs.writeFileSync(file, body);
  return file;
}

export function listProposals(status) {
  if (!fs.existsSync(PROPOSALS())) return [];
  return fs.readdirSync(PROPOSALS()).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const text = fs.readFileSync(path.join(PROPOSALS(), f), 'utf8');
    const meta = JSON.parse(text.match(/<!-- proposal (.*?) -->/)?.[1] || '{}');
    return { ...meta, file: `memory/proposals/${f}`, text };
  }).filter((x) => !status || x.status === status);
}

function setProposalStatus(file, patch) {
  const full = p(file);
  const text = fs.readFileSync(full, 'utf8');
  const meta = { ...JSON.parse(text.match(/<!-- proposal (.*?) -->/)[1]), ...patch };
  fs.writeFileSync(full, text.replace(/<!-- proposal .*? -->/, '<!-- proposal ' + JSON.stringify(meta) + ' -->'));
}

// ---------- 創意大賽 ----------

const CONTESTS = () => p('memory', 'ledger', 'contests.json');

export function loadContests() {
  return readJSON(CONTESTS(), { contests: [] });
}

export function contestDue(config = loadConfig()) {
  const every = config.creative?.everyDays ?? 7;
  const last = loadContests().contests.at(-1);
  if (!last) return listProposals('open').length > 0;
  return (Date.now() - new Date(last.at).getTime()) / 86400000 >= every;
}

/**
 * 舉辦創意大賽：所有未評的提案都能參加。
 * votes：{ 評審角色 id: [提案 file 依喜好排序] }。評審不能投自己的提案。
 * 計分：第一志願 3 分、第二 2 分、第三 1 分。前三名依 config.creative.prizes 發獎。
 */
export function runContest(votes, roles, config = loadConfig()) {
  const entries = listProposals('open');
  if (!entries.length) return { held: false, reason: '沒有新的提案可以參賽' };
  const score = Object.fromEntries(entries.map((e) => [e.file, 0]));
  const ballots = {};
  for (const [judge, ranking] of Object.entries(votes)) {
    // 提案路徑一律用 /；Windows 上 path.relative 產生的 \ 也要認得
    const valid = (ranking || []).map((f) => String(f).replace(/\\/g, '/')).filter((f) => score[f] !== undefined && entries.find((e) => e.file === f).author !== judge).slice(0, 3);
    ballots[judge] = valid;
    valid.forEach((f, i) => { score[f] += 3 - i; });
  }
  const ranked = entries.map((e) => ({ ...e, score: score[e.file] })).sort((a, b) => b.score - a.score || a.date.localeCompare(b.date));
  const prizes = config.creative?.prizes || [];
  const winners = [];
  ranked.forEach((e, i) => {
    const prize = prizes[i];
    if (prize && e.score > 0) {
      grantReward(e.author, { points: prize.points, runs: prize.bonusRuns, days: prize.days, reason: `創意大賽第 ${i + 1} 名：${e.title}` }, config);
      winners.push({ rank: i + 1, file: e.file, author: e.author, title: e.title, score: e.score, prize });
      setProposalStatus(e.file, { status: 'awarded', rank: i + 1 });
    } else {
      setProposalStatus(e.file, { status: 'reviewed' });
    }
  });
  const contest = { at: new Date().toISOString(), entries: entries.length, ballots, ranked: ranked.map(({ text, ...x }) => x), winners };
  const all = loadContests();
  all.contests.push(contest);
  writeJSON(CONTESTS(), all);
  const byId = Object.fromEntries(roles.map((r) => [r.id, r]));
  logDecision({ id: 'company', name: '創意大賽評審團' }, {
    title: `第 ${all.contests.length} 屆創意大賽結果`,
    context: `${entries.length} 份提案參賽，${Object.keys(ballots).length} 位評審各自投票`,
    problem: '哪些想法值得獎勵並排進工作',
    options: ranked.map((r) => `${r.title}（${r.score} 分）`),
    decision: winners.length ? winners.map((w) => `第 ${w.rank} 名 ${byId[w.author]?.name || w.author}「${w.title}」`).join('；') : '本屆從缺',
    reasons: ['第一志願 3 分、第二 2 分、第三 1 分；評審不能投自己'],
    expected: '前三名由公司評估實現，主管排進下週工作', confidence: '中',
  }, config, { company: true });
  return { held: true, ...contest };
}

// ---------- 模型分派 ----------

/** 依步驟或角色的難度挑模型：complex→Opus、routine→Sonnet、quick→Haiku。 */
export function modelFor(role, step = {}, config = loadConfig()) {
  const level = step.complexity || role.complexity || 'routine';
  return { level, model: config.models?.[level]?.id || null };
}

// ---------- 小狀態目錄（docs/STATES.md，由 studio verify 自動產生） ----------

const KIND_LABEL = { daily: '日常', slacking: '摸魚', dozing: '打盹', queue: '等名額', approval: '等簽核', rejected: '被退回修改', approved: '過關', scolded: '挨罵、重做', suspended: '回家反省' };
const KIND_WHEN = {
  daily: '隨機（依 seed 穩定）', slacking: '隨機', dozing: '隨機',
  queue: '同時開工名額滿了', approval: '被關印司否決、等 Quan 同意', rejected: '上級退回（--agents，最多 review.maxRevisions 次）',
  approved: '上級審過', scolded: '當天第一次出錯，自動重做一次', suspended: '當天再出錯，回家反省到明天，期間不能派工',
};

export function statesDoc(config = loadConfig()) {
  const L = ['# 角色狀態目錄', '',
    '> 由 `node tools/studio.mjs verify` 從 `studio.config.json` 的 `moods` 自動產生，請改設定檔，不要手改這份。', '',
    '大狀態固定四種，底下的小狀態描述「現在在幹嘛」，有些會真的影響工作（見「什麼時候出現」）。', '',
    '## 資料格式（給看板與 3D 辦公室）', '',
    '每個步驟紀錄（`memory/ledger/runs.json` 的 `steps[]`）與看板資料（`roles[].state`）都有：', '',
    '```json',
    '{ "status": "working", "mood": { "kind": "slacking", "id": "watch-show", "pose": "watch-show", "trope": "…", "effect": "…", "text": "螢幕角落開著一集追番，聲音調到最小" } }',
    '```', '',
    '- `status`：working／waiting／done／error，對應工作中／等待／完成／錯誤。',
    '- `mood.kind`：小狀態種類（下表）。看板另外會補兩種：`idle`（還沒派工，pose `idle`）與回家反省中的 `suspended`（pose `absent`）。',
    '- `mood.id`：在同一個大狀態內穩定、不重複，可以拿來對應動畫。',
    '- `mood.pose`：姿勢代碼。3D 辦公室只要認得 pose，就不用解析中文。',
    '- `mood.trope`：漫畫效果（例如靈魂出竅、背景火焰），可以沒有。',
    '- `mood.effect`：只有真的影響工作的才有（例如回家反省會停止派工）。', ''];
  const poses = new Map();
  for (const [st, label] of Object.entries(config.statuses || {})) {
    L.push(`## ${label}（${st}）`, '', '| 種類 | 什麼時候出現 | id | 小狀態 | pose | 漫畫效果 | 實際作用 |', '|---|---|---|---|---|---|---|');
    for (const [kind, list] of Object.entries(config.moods?.[st] || {})) {
      list.forEach((x, i) => {
        const m = moodEntry(x, `${st}.${kind}.${i}`);
        if (m.pose) poses.set(m.pose, [...(poses.get(m.pose) || []), `${st}.${m.id}`]);
        L.push(`| ${KIND_LABEL[kind] || kind}（${kind}） | ${KIND_WHEN[kind] || ''} | \`${m.id}\` | ${m.text.replace(/\|/g, '｜')} | \`${m.pose || '—'}\` | ${m.trope || ''} | ${m.effect || ''} |`);
      });
    }
    L.push('');
  }
  poses.set('idle', ['看板：還沒派工']);
  poses.set('absent', ['看板：回家反省中，座位空著']);
  L.push('## 姿勢代碼一覽', '', '| pose | 用在 |', '|---|---|',
    ...[...poses.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `| \`${k}\` | ${v.join('、')} |`), '');
  return L.join('\n');
}

export function writeStatesDoc(config = loadConfig()) {
  const file = p('docs', 'STATES.md');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, statesDoc(config));
  return file;
}
