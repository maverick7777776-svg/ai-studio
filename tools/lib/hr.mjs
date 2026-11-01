// 公司制度 v0.1：KPI、週會整頓名單、站會、重大事件判斷。
// 數字全部從任務紀錄（memory/ledger/runs.json）自動算，不由任何角色手填；可調參數在 memory/hr/policy.json。
import { p, readJSON, writeJSON, writeText, loadConfig, loadRoles } from './core.mjs';
import { loadRuns } from './runner.mjs';
import { loadDiscipline } from './life.mjs';

export function loadPolicy() {
  return readJSON(p('memory', 'hr', 'policy.json'), null) || (() => { throw new Error('找不到 memory/hr/policy.json'); })();
}

/** 台北時間的日期字串 YYYY-MM-DD */
export function dateIn(iso, tz = 'Asia/Taipei') {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
}

/** ISO 週：2026-W44 */
export function isoWeek(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const firstThu = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const week = 1 + Math.round(((d - firstThu) / 86400000 - 3 + ((firstThu.getUTCDay() + 6) % 7)) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

export function grade(score, cutoffs) {
  if (score == null) return null;
  return score >= cutoffs.A ? 'A' : score >= cutoffs.B ? 'B' : score >= cutoffs.C ? 'C' : 'D';
}

/**
 * 一個角色在某週的 KPI。量不到的項目（目前：用量效率、異議是否被採納）標「未量測」，權重按比例分給量得到的項目，不編數字。
 */
export function kpiFor(roleId, week, { runs = loadRuns(), policy = loadPolicy(), tz = 'Asia/Taipei' } = {}) {
  const steps = runs.flatMap((r) => r.steps.map((s) => ({ ...s, run: r })))
    .filter((s) => s.role === roleId && s.startedAt && isoWeek(dateIn(s.startedAt, tz)) === week && s.status !== 'working');
  const assigned = steps.length;
  const done = steps.filter((s) => s.status === 'done').length;
  const errors = steps.filter((s) => s.status === 'error' && !s.envFailure).length;
  const reworked = steps.filter((s) => (s.revisions || 0) > 0).length;
  const dissents = steps.filter((s) => s.stance === 'dissent' && (s.reasons || []).length).length;
  const W = policy.kpi_weights;
  const parts = {
    completion: assigned ? done / assigned : null,
    error: assigned ? 1 - errors / assigned : null,
    rework: done ? 1 - reworked / done : null,
    efficiency: null, // 目前沒有逐任務用量，未量測
    independent_judgment: null, // 「異議被採納」需要裁決紀錄，未量測
  };
  const measured = Object.entries(parts).filter(([, v]) => v != null);
  const wsum = measured.reduce((a, [k]) => a + (W[k] || 0), 0);
  const score = measured.length && wsum ? Math.round((measured.reduce((a, [k, v]) => a + v * (W[k] || 0), 0) / wsum) * 100) : null;
  return { role: roleId, week, assigned, done, errors, reworked, dissents, parts, score, grade: grade(score, policy.grade_cutoffs),
    unmeasured: Object.entries(parts).filter(([, v]) => v == null).map(([k]) => k) };
}

/** 北極星指標：本週通過千渠閘印師的交付數 */
export function northStar(week, { runs = loadRuns(), tz = 'Asia/Taipei' } = {}) {
  return runs.flatMap((r) => r.steps).filter((s) => s.role === 'gatekeeper' && s.stance === 'agree' && s.startedAt && isoWeek(dateIn(s.startedAt, tz)) === week).length;
}

const LIGHT = { green: '綠燈', yellow: '黃燈', red: '紅燈', none: '—' };

/** 週會整頓名單：綠（A/B）、黃（C 或第一次 D）、紅（連續 2 週 D，或本週回家反省＝嚴重違紀） */
export function weeklyReview(week, opts = {}) {
  const config = opts.config || loadConfig();
  const policy = opts.policy || loadPolicy();
  const runs = opts.runs || loadRuns();
  const roles = loadRoles();
  const disc = loadDiscipline();
  const rows = roles.map((r) => {
    const k = kpiFor(r.id, week, { runs, policy, tz: config.timezone });
    const ledger = readJSON(p('memory', 'hr', 'ledger', `${r.id}.json`), { grades: [] });
    const prev = (ledger.grades || []).filter((g) => g.week < week).at(-1);
    const sus = (disc.suspended || {})[r.id];
    const suspended = !!(sus?.since && isoWeek(sus.since) === week);
    let light = 'none'; let note = k.assigned ? '' : '本週沒有派工';
    if (suspended) { light = 'red'; note = '本週回家反省（嚴重違紀）'; }
    else if (k.grade === 'A' || k.grade === 'B') light = 'green';
    else if (k.grade === 'C') { light = 'yellow'; note = '發書面改進要求'; }
    else if (k.grade === 'D') {
      if (prev?.grade === 'D') { light = 'red'; note = '連續 2 週 D：進入績效改進計畫（培訓 → 調崗 → 解雇）'; }
      else { light = 'yellow'; note = '第一次 D：下週再 D 就是紅燈'; }
    }
    return { ...k, name: r.name, post: r.post, light, note };
  });
  return { week, northStar: northStar(week, { runs, tz: config.timezone }), rows };
}

/** 寫入 memory/weekly/<週>.md，並把等級記進每位角色的人事檔 */
export function writeWeekly(week, opts = {}) {
  const policy = opts.policy || loadPolicy();
  const rv = weeklyReview(week, { ...opts, policy });
  const L = [`# 週會 ${week}`, '',
    `- 北極星指標（通過千渠閘印師的交付數）：**${rv.northStar}**`,
    `- 數據由程式從任務紀錄算出，不由任何角色手填。等級線：A ≥ ${policy.grade_cutoffs.A}、B ≥ ${policy.grade_cutoffs.B}、C ≥ ${policy.grade_cutoffs.C}。${policy.forced_ranking ? '採強制排名。' : '不強制排名。'}`,
    `- 未量測的項目（權重按比例分給其他項目）：${[...new Set(rv.rows.flatMap((r) => r.unmeasured))].join('、') || '無'}`, '',
    '## 紅黃綠燈', '', '| 角色 | 崗位 | 派工 | 完成 | 錯誤 | 被退回 | 有理由的異議 | 分數 | 等級 | 燈號 | 備註 |', '|---|---|---|---|---|---|---|---|---|---|---|',
    ...rv.rows.map((r) => `| ${r.name} | ${r.post || ''} | ${r.assigned} | ${r.done} | ${r.errors} | ${r.reworked} | ${r.dissents} | ${r.score ?? '—'} | ${r.grade ?? '—'} | ${LIGHT[r.light]} | ${r.note} |`), '',
    '## 自評（各角色在自己的工作階段寫 3 行：做好了什麼、哪裡出錯、下週要改什麼）', '', '（待填；主管不得代寫）', '',
    '## 申訴', '', `被評 C／D 的角色可在 24 小時內向城舵公申訴，城舵公須逐條書面回覆。`, '',
    '## 城舵公裁示', '', '（解雇、裁員、調額度由城舵公當場裁決寫在這裡，不需 Quan 同意；重大事件才呈報 Quan。）', ''];
  const file = p('memory', 'weekly', `${week}.md`);
  writeText(file, L.join('\n'));
  for (const r of rv.rows.filter((x) => x.grade)) {
    const lf = p('memory', 'hr', 'ledger', `${r.role}.json`);
    const led = readJSON(lf, null);
    if (!led) continue;
    led.grades = [...(led.grades || []).filter((g) => g.week !== week), { week, score: r.score, grade: r.grade, light: r.light }].sort((a, b) => a.week.localeCompare(b.week));
    writeJSON(lf, led);
  }
  return { file, review: rv };
}

/** 每日站會：每位角色 3 行（昨天完成、今天要做、卡在哪），由任務紀錄自動整理，不開對話 */
export function standup(dateStr, opts = {}) {
  const config = opts.config || loadConfig();
  const runs = opts.runs || loadRuns();
  const y = new Date(`${dateStr}T00:00:00Z`); y.setUTCDate(y.getUTCDate() - 1);
  const yesterday = y.toISOString().slice(0, 10);
  const rows = loadRoles().map((r) => {
    const mine = runs.flatMap((x) => x.steps.map((s) => ({ ...s, projectId: x.projectId }))).filter((s) => s.role === r.id && s.startedAt);
    const did = mine.filter((s) => dateIn(s.startedAt, config.timezone) === yesterday && s.status === 'done');
    const stuck = mine.filter((s) => ['waiting', 'error'].includes(s.status)).slice(-1)[0];
    return { role: r.id, name: r.name, did: did.map((s) => `${s.projectId}／${s.id}`), today: '待排舟令官派工', stuck: stuck ? `${stuck.projectId}／${stuck.id}：${stuck.message || stuck.status}` : '無' };
  });
  const L = [`# 站會 ${dateStr}`, '', '每位角色 3 行；有阻礙的已經是「等待」，交給主管處理，不在站會裡解決。', '',
    ...rows.flatMap((r) => [`## ${r.name}`, `- 昨天完成：${r.did.join('、') || '無'}`, `- 今天要做：${r.today}`, `- 卡在哪裡：${r.stuck}`, ''])];
  const file = p('memory', 'standup', `${dateStr}.md`);
  writeText(file, L.join('\n'));
  return { file, rows };
}

const ALIAS = { 'push-main': 'push_main', 'paid-service': 'payment', 'paid_service': 'payment' };

/** 這件事要不要呈報 Quan？不在清單上的，城舵公自己決定（問了會計入「不該問卻問」）。 */
export function escalation(event, policy = loadPolicy()) {
  const key = ALIAS[event] || String(event).replace(/-/g, '_');
  const list = policy.boss.escalate_to_quan;
  if (list.includes(key)) return { escalate: true, key, reason: `「${key}」是重大事件，呈報 Quan` };
  if ((policy.boss.autonomous || []).includes(key)) return { escalate: false, key, reason: `「${key}」由城舵公自己決定，不問 Quan` };
  return { escalate: false, key, reason: `「${key}」不在重大事件清單，由城舵公自己決定；問了會計入「不該問卻問」` };
}

