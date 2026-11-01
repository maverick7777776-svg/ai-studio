// 盤點員、核驗員、測試員的實際動作。只讀專案 repo，不寫入、不複製。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fmtTime } from './core.mjs';

const sh = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 32 * 1024 * 1024 }).trim();

const strip = (s) => s.replace(/\*\*/g, '').replace(/`/g, '').trim();

/** 取出 Markdown 某個標題底下（到下一個同級或更高標題為止）的內容。 */
export function sliceSection(md, section) {
  if (!section) return md;
  const lines = md.split('\n');
  const start = lines.findIndex((l) => /^#{1,6}\s/.test(l) && l.replace(/^#+\s*/, '').startsWith(section));
  if (start < 0) return null;
  const level = lines[start].match(/^#+/)[0].length;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return lines.slice(start + 1, end).join('\n');
}

export function parseTableRows(md) {
  return md
    .split('\n')
    .filter((l) => /^\s*\|.*\|\s*$/.test(l))
    .map((l) => l.trim().slice(1, -1).split('|').map((c) => c.trim()))
    .filter((cells) => !cells.every((c) => /^:?-{2,}:?$/.test(c)));
}

/** 依 source 規則把表格列轉成盤點項目。 */
export function itemsFromTable(md, source) {
  const body = sliceSection(md, source.section);
  if (body == null) throw new Error(`找不到標題「${source.section}」（${source.file}）`);
  const idRe = new RegExp(source.idPattern || '.');
  const out = [];
  for (const cells of parseTableRows(body)) {
    const id = strip(cells[source.idColumn ?? 0] || '');
    if (!id || !idRe.test(id)) continue;
    const title = strip(cells[source.titleColumn ?? 1] || id);
    let statusRaw = cells[source.statusColumn ?? 2] || '';
    if (!statusRaw.trim() && source.emptyStatusUsesLastCell) statusRaw = [...cells].reverse().find((c) => c.trim()) || '';
    let bucket = source.defaultBucket || 'todo';
    let note = strip(statusRaw).slice(0, 160);
    if (source.ratio) {
      const m = statusRaw.match(/(\d+)\s*\/\s*(\d+)/);
      if (!m) continue;
      const [a, b] = [Number(m[1]), Number(m[2])];
      bucket = a >= b ? 'done' : a > 0 ? 'inProgress' : 'todo';
      note = `${a} / ${b}`;
    } else {
      for (const r of source.rules || []) {
        if (new RegExp(r.pattern).test(statusRaw.trim())) { bucket = r.bucket; break; }
      }
    }
    if (source.note && !source.ratio && !(source.rules || []).length) note = source.note;
    out.push({ id, title, bucket, note, group: source.label, evidence: source.file, branchHint: !!source.branchHint });
  }
  return out;
}

export function gitHead(repo) {
  const [sha, date, subject] = sh('git', ['log', '-1', '--format=%H%x00%cI%x00%s'], repo).split('\0');
  return { sha, date, subject };
}

/** 淺複製時先補抓歷史，確保日期區間內的提交都看得到。 */
export function ensureHistory(repo, depth = 300) {
  try {
    if (sh('git', ['rev-parse', '--is-shallow-repository'], repo) === 'true') sh('git', ['fetch', '--quiet', `--depth=${depth}`, 'origin', 'HEAD'], repo);
  } catch { /* 離線時就用現有歷史 */ }
}

export function commitsSince(repo, date) {
  return sh('git', ['log', `--since=${date}T23:59:59+08:00`, '--no-merges', '--format=%h%x00%cI%x00%s', 'HEAD'], repo)
    .split('\n').filter(Boolean)
    .map((l) => { const [sha, d, subject] = l.split('\0'); return { sha, date: d, subject }; });
}

export function recentCommits(repo, n) {
  if (!n) return [];
  return sh('git', ['log', `-${n}`, '--format=%h%x00%cI%x00%s'], repo)
    .split('\n')
    .filter(Boolean)
    .map((l) => { const [sha, date, subject] = l.split('\0'); return { sha, date, subject }; });
}

/** 分支比對：優先用 GitHub API（淺複製也準），沒有 gh 時退回本機 git。 */
export function branchStatus(repo, project, opts = {}) {
  const cfg = project.inventory?.branches || {};
  if (cfg.enabled === false) return { via: 'disabled', branches: [] };
  const base = project.repo.defaultBranch || 'main';
  const ignore = new Set([base, ...(cfg.ignore || [])]);
  const gh = project.repo.github;
  const list = sh('git', ['ls-remote', '--heads', 'origin'], repo)
    .split('\n').filter(Boolean)
    .map((l) => l.split(/\s+/)[1].replace('refs/heads/', ''))
    .filter((b) => !ignore.has(b));
  const branches = [];
  let via = 'github-api';
  for (const name of list) {
    let row = null;
    if (!opts.offline) {
      try {
        const out = sh('gh', ['api', `repos/${gh}/compare/${encodeURIComponent(base)}...${encodeURIComponent(name)}`,
          '--jq', '[.ahead_by,.behind_by,(.commits[-1].commit.committer.date // ""),((.commits[-1].commit.message // "")|split("\n")[0])]|@json'], repo);
        const [ahead, behind, lastDate, lastSubject] = JSON.parse(JSON.parse(out));
        row = { name, ahead, behind, lastDate: lastDate || null, lastSubject: lastSubject || null };
      } catch { row = null; }
    }
    if (!row) {
      via = 'local-git';
      try {
        sh('git', ['fetch', '--quiet', '--depth=300', 'origin', `+refs/heads/${name}:refs/remotes/origin/${name}`], repo);
        const [behind, ahead] = sh('git', ['rev-list', '--left-right', '--count', `origin/${base}...origin/${name}`], repo).split(/\s+/).map(Number);
        const [lastDate, lastSubject] = sh('git', ['log', '-1', '--format=%cI%x00%s', `origin/${name}`], repo).split('\0');
        row = { name, ahead, behind, lastDate, lastSubject };
      } catch (err) {
        row = { name, ahead: null, behind: null, error: err.message.split('\n')[0] };
      }
    }
    branches.push(row);
  }
  return { via, base, branches };
}

const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

/** 核驗員：文件新鮮度、規則衝突、分支整理。 */
export function verify(repo, project, head, branchInfo) {
  const findings = [];
  const inv = project.inventory || {};
  for (const f of inv.freshness || []) {
    const file = path.join(repo, f.file);
    if (!fs.existsSync(file)) { findings.push({ severity: 'medium', kind: 'missing-doc', message: `找不到狀態文件 ${f.file}` }); continue; }
    const m = fs.readFileSync(file, 'utf8').match(new RegExp(f.datePattern));
    if (!m) { findings.push({ severity: 'low', kind: 'no-date', message: `${f.file} 沒有可辨識的更新日期` }); continue; }
    const lag = daysBetween(m[1], head.date);
    if (lag > (f.maxLagDays ?? 3)) {
      findings.push({ severity: lag > 7 ? 'high' : 'medium', kind: 'stale-doc', file: f.file,
        message: `${f.file} 最後更新 ${m[1]}，比最新提交（${head.date.slice(0, 10)}）落後 ${lag} 天，內容可能不是現況` });
    }
  }
  for (const c of inv.policyChecks || []) {
    const file = path.join(repo, c.file);
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(c.pattern)) {
      findings.push({ severity: c.severity || 'medium', kind: 'policy-conflict', file: c.file, message: c.message });
    }
  }
  for (const b of branchInfo.branches || []) {
    if (b.ahead === 0) findings.push({ severity: 'low', kind: 'merged-branch', message: `分支 ${b.name} 沒有 main 以外的提交（已合併或空分支），可考慮刪除（刪除需 Quan 同意）` });
    else if (b.ahead > 0 && b.behind > 20) findings.push({ severity: 'medium', kind: 'diverged-branch', message: `分支 ${b.name} 有 ${b.ahead} 個未合併提交，但落後 main ${b.behind} 個，合併前需要先更新` });
    if (b.error) findings.push({ severity: 'low', kind: 'branch-unknown', message: `分支 ${b.name} 無法比對：${b.error}` });
  }
  return findings;
}

/** 測試員：執行專案設定的測試指令，記錄結果。 */
export function runTests(repo, project) {
  const results = [];
  for (const t of project.tests || []) {
    const started = Date.now();
    const r = spawnSync(t.command, { cwd: repo, shell: true, encoding: 'utf8', timeout: (t.timeoutSec || 600) * 1000, maxBuffer: 64 * 1024 * 1024 });
    const out = `${r.stdout || ''}\n${r.stderr || ''}`;
    const row = { name: t.name, command: t.command, ok: r.status === 0, exitCode: r.status, seconds: Math.round((Date.now() - started) / 1000) };
    if (t.parser === 'vitest') {
      const clean = out.replace(/\x1b\[[0-9;]*m/g, '');
      const m = clean.match(/Tests\s+(.+?)\(\s*(\d+)\s*\)/);
      if (m) {
        row.total = Number(m[2]);
        row.passed = Number(m[1].match(/(\d+)\s+passed/)?.[1] || 0);
        row.failed = Number(m[1].match(/(\d+)\s+failed/)?.[1] || 0);
      }
    }
    if (!row.ok) row.tail = out.trim().split('\n').slice(-15).join('\n');
    results.push(row);
  }
  return results;
}

/** 盤點員主流程。 */
export function collect(repo, project, opts = {}) {
  if (!opts.offline) ensureHistory(repo);
  const head = gitHead(repo);
  const items = [];
  const sourceErrors = [];
  for (const s of project.inventory?.sources || []) {
    const file = path.join(repo, s.file);
    try {
      items.push(...itemsFromTable(fs.readFileSync(file, 'utf8'), s));
    } catch (err) {
      sourceErrors.push({ severity: 'high', kind: 'source-error', message: `${s.label}：${err.message}` });
    }
  }
  const branchInfo = branchStatus(repo, project, opts);
  // branchHint：項目 id 對上未合併分支名稱（例如 R1 ↔ r1-save-data）就算進行中
  for (const it of items) {
    if (!it.branchHint) continue;
    const key = it.id.toLowerCase();
    const b = branchInfo.branches.find((x) => x.ahead > 0 && (x.name.toLowerCase() === key || x.name.toLowerCase().startsWith(key + '-')));
    if (b && it.bucket === 'todo') { it.bucket = 'inProgress'; it.note = `分支 ${b.name} 有 ${b.ahead} 個未合併提交（最後 ${String(b.lastDate || '').slice(0, 10)}）`; it.evidence = `origin/${b.name}`; }
  }
  for (const it of items) delete it.branchHint;
  for (const b of branchInfo.branches) {
    if (b.ahead > 0) {
      items.push({ id: `branch:${b.name}`, title: `分支 ${b.name}：${b.lastSubject || ''}`, bucket: 'inProgress',
        note: `${b.ahead} 個未合併提交，最後 ${String(b.lastDate || '').slice(0, 10)}`, group: '未合併分支', evidence: `origin/${b.name}` });
    }
  }
  // 狀態文件日期之後才進 main 的提交：已上線但文件沒記載的工作
  for (const fr of project.inventory?.freshness || []) {
    if (!fr.undocumentedCommits) continue;
    const file = path.join(repo, fr.file);
    const m = fs.existsSync(file) && fs.readFileSync(file, 'utf8').match(new RegExp(fr.datePattern));
    if (!m) continue;
    for (const c of commitsSince(repo, m[1])) {
      items.push({ id: `commit:${c.sha}`, title: c.subject, bucket: 'done', note: `${c.date.slice(0, 10)} 已進 main，${fr.file} 尚未記載`,
        group: `已上線但狀態文件未記載（${m[1]} 之後）`, evidence: c.sha });
    }
  }
  return { head, items, branchInfo, sourceErrors, commits: recentCommits(repo, project.inventory?.recentCommits ?? 10) };
}

export function summarize(items) {
  const s = { done: 0, inProgress: 0, todo: 0 };
  for (const i of items) s[i.bucket]++;
  return s;
}

const B = { done: '已完成', inProgress: '進行中', todo: '未完成' };
const SEV = { high: '高', medium: '中', low: '低' };

export function renderMarkdown(project, inv) {
  const s = inv.summary;
  const lines = [
    `# ${project.name}・盤點結果`,
    '',
    '> 這份文件由 `node tools/studio.mjs inventory` 自動產生，請勿手改；要改規則請改 `project.json`。',
    '',
    `- 盤點時間：${fmtTime(inv.generatedAt)}`,
    `- 專案 repo：\`${project.repo.github}\`（只讀連接，未複製檔案）`,
    `- 基準提交：\`${inv.head.sha.slice(0, 7)}\`（${inv.head.date.slice(0, 10)}）${inv.head.subject}`,
    `- 分支比對方式：${inv.branchInfo.via}`,
    `- 結果：**已完成 ${s.done}**・**進行中 ${s.inProgress}**・**未完成 ${s.todo}**`,
    '',
  ];
  const tests = inv.tests || [];
  if (tests.length) {
    lines.push('## 測試員：測試結果', '', '| 項目 | 結果 | 細節 | 耗時 |', '|---|---|---|---|');
    for (const t of tests) {
      const detail = t.total != null ? `${t.passed}/${t.total} 通過${t.failed ? `，${t.failed} 失敗` : ''}` : `exit ${t.exitCode}`;
      lines.push(`| ${t.name} | ${t.ok ? '通過' : '**失敗**'} | ${detail} | ${t.seconds}s |`);
    }
    lines.push('');
  } else {
    lines.push('## 測試員：測試結果', '', '本次未執行測試（加 `--with-tests` 才會跑）。', '');
  }
  const ops = inv.opinions || [];
  if (ops.length) {
    const ST = { agree: '同意', dissent: '**異議**', veto: '**否決**' };
    lines.push('## 各角色的獨立意見', '', '每個角色各自判斷，異議原文保留，不由主管改寫。', '', '| 角色 | 意見 | 判斷方式 | 理由 |', '|---|---|---|---|');
    for (const o of ops) lines.push(`| ${o.name} | ${ST[o.stance] || o.stance} | ${o.by === 'agent' ? '獨立工作階段' : '工具規則'} | ${(o.reasons || []).join('；').replace(/\|/g, '／').slice(0, 400) || '—'} |`);
    lines.push('');
  }
  const findings = inv.findings || [];
  lines.push('## 核驗員：發現的問題', '');
  if (!findings.length) lines.push('沒有發現問題。');
  for (const f of findings) lines.push(`- 【${SEV[f.severity] || f.severity}】${f.message}`);
  lines.push('');
  for (const bucket of ['done', 'inProgress', 'todo']) {
    const rows = inv.items.filter((i) => i.bucket === bucket);
    lines.push(`## ${B[bucket]}（${rows.length}）`, '');
    if (!rows.length) { lines.push('（無）', ''); continue; }
    const groups = [...new Set(rows.map((r) => r.group))];
    for (const g of groups) {
      lines.push(`### ${g}`, '', '| 項目 | 狀態依據 | 來源 |', '|---|---|---|');
      for (const r of rows.filter((x) => x.group === g)) {
        const title = r.id === r.title || /^(branch|commit):/.test(r.id) ? r.title : `${r.id} ${r.title}`;
        lines.push(`| ${title.replace(/\|/g, '／')} | ${r.note.replace(/\|/g, '／')} | \`${r.evidence}\` |`);
      }
      lines.push('');
    }
  }
  if (inv.commits?.length) {
    lines.push('## 最近提交', '');
    for (const c of inv.commits) lines.push(`- \`${c.sha}\` ${c.date.slice(0, 10)} ${c.subject}`);
    lines.push('');
  }
  return lines.join('\n');
}
