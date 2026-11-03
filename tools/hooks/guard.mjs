#!/usr/bin/env node
// 紅線守衛（Claude Code PreToolUse hook）：把 AGENTS.md 第一節的紅線寫成程式，執行前就擋下。
// 借鏡 Claude Code Game Studios 的 hook 做法（只借想法，程式是工作室自己寫的）。
// 用 Node 寫，Windows 不必另外裝 Bash；只在工作室資料夾最外層開 Claude Code 時生效。
//
// 擋下（exit 2，訊息回給 AI）：
//   1. 推 main／master：只有 memory/approvals.md 有 Quan 的有效同意才放行（同 studio gate push-main）
//   2. 強制推送：--force／-f 一律擋；--force-with-lease 只准推自己的非 main 分支
//   3. 刪遠端分支、git branch -D、git reset --hard origin、git clean -fd
//   4. rm -rf（只放行系統暫存資料夾裡的東西）
//   5. 讀金鑰檔：.env（.env.example 除外）、*.pem、*.key、id_rsa 等
//   6. 整份讀超過 40KB 的 Markdown：要先看目錄，用 offset／limit 按章節讀
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.STUDIO_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BIG_MD = 40 * 1024;

const SECRET_FILE = /(^|[\\/])(\.env(\.(?!example$|sample$|template$)[\w.-]+)?|[^\\/]+\.(pem|key|p12|pfx)|id_(rsa|ed25519|ecdsa)|\.npmrc|\.netrc|credentials(\.json)?)$/i;

/** 這次推 main 有沒有 Quan 的有效同意（只認 config.owner.approvers）。 */
function mainApproved() {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'studio.config.json'), 'utf8'));
    const approvers = cfg.owner?.approvers || ['Quan'];
    const txt = fs.readFileSync(path.join(ROOT, 'memory', 'approvals.md'), 'utf8');
    return txt.split('\n').filter((l) => /^-\s*\d{4}-\d{2}-\d{2}\s*\|/.test(l)).some((l) => {
      const [, action, project, , by, state] = l.replace(/^-\s*/, '').split('|').map((x) => x.trim());
      return action === 'push-main' && project === 'ai-studio' && approvers.includes(by) && (state || '有效') === '有效';
    });
  } catch { return false; }
}

const tmpRoots = [os.tmpdir(), '/tmp', process.env.TEMP, process.env.TMP].filter(Boolean).map((d) => path.resolve(d));
const inTmp = (t) => { const r = path.resolve(t.replace(/^["']|["']$/g, '')); return tmpRoots.some((d) => r === d ? false : r.startsWith(d + path.sep)); };

/** 把一串指令拆成一段一段（&&、||、;、|、換行），逐段檢查。 */
const segments = (cmd) => String(cmd).split(/&&|\|\||;|\n|\|/).map((s) => s.trim()).filter(Boolean);
const words = (s) => (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((w) => w.replace(/^["']|["']$/g, ''));

export function checkBash(cmd) {
  for (const seg of segments(cmd)) {
    const w = words(seg);
    const i = w.indexOf('git');
    if (i >= 0) {
      const sub = w.slice(i + 1).filter((x, k, a) => x !== '-C' && a[k - 1] !== '-C' && a[k - 1] !== '-c' && x !== '-c');
      const verb = sub.find((x) => !x.startsWith('-'));
      const rest = sub.slice(sub.indexOf(verb) + 1);
      if (verb === 'push') {
        const refs = rest.filter((x) => !x.startsWith('-'));
        const toMain = refs.slice(1).some((r) => /(^|:|\/)(main|master)$/.test(r.replace(/^\+/, '')));
        const force = rest.some((x) => x === '--force' || x === '-f' || /^-[a-z]*f/.test(x) && !x.startsWith('--')) || refs.some((r) => r.startsWith('+'));
        const lease = rest.some((x) => x.startsWith('--force-with-lease'));
        if (rest.includes('--delete') || rest.includes('-d') || refs.slice(1).some((r) => r.startsWith(':'))) return '刪除遠端分支是紅線（AGENTS.md 一-3），需要 Quan 明確同意';
        if (force) return '強制推送會覆蓋別人的提交，工作室一律不用 --force；自己的分支要改歷史請用 --force-with-lease';
        if (toMain && lease) return '不能強制推送 main';
        if (toMain && !mainApproved()) return '推送到 main 是紅線（AGENTS.md 一-1）：memory/approvals.md 沒有 Quan 這一次的有效同意。請開 PR 等 Quan 同意';
        if (lease && refs.length < 2) return '--force-with-lease 要寫明是哪個分支（不能是 main）';
      }
      if (verb === 'branch' && rest.some((x) => x === '-D' || x === '--delete' && rest.includes('--force'))) return '強制刪除分支是紅線（AGENTS.md 一-3），需要 Quan 明確同意';
      if (verb === 'reset' && rest.includes('--hard') && rest.some((x) => /(origin|upstream)\//.test(x))) return 'git reset --hard 到遠端會丟掉本機還沒推的工作，先問 Quan';
      if (verb === 'clean' && rest.some((x) => /^-[a-z]*f/.test(x) && /d/.test(x))) return 'git clean -fd 會永久刪除未追蹤的檔案，先問 Quan';
    }
    const r = w.indexOf('rm');
    if (r >= 0) {
      const opts = w.slice(r + 1).filter((x) => x.startsWith('-'));
      const recursive = opts.some((x) => /^-[a-z]*r/i.test(x) && !x.startsWith('--') || x === '--recursive');
      const force = opts.some((x) => /^-[a-z]*f/.test(x) && !x.startsWith('--') || x === '--force');
      const targets = w.slice(r + 1).filter((x) => !x.startsWith('-'));
      if (recursive && force && !(targets.length && targets.every(inTmp))) return 'rm -rf 會大量刪除檔案（AGENTS.md 一-3）。只有系統暫存資料夾裡的東西可以直接刪，其他要 Quan 同意';
    }
    const reader = w.findIndex((x) => /^(cat|less|more|head|tail|type|bat|source|\.)$/.test(x) || /^(Get-Content|gc)$/i.test(x));
    if (reader >= 0 && w.slice(reader + 1).some((x) => SECRET_FILE.test(x))) return '不能讀金鑰檔（.env、私鑰等）。需要的設定請請 Quan 提供或用環境變數';
  }
  return null;
}

export function checkFile(tool, input) {
  const f = input.file_path || input.path || input.notebook_path || '';
  if (!f) return null;
  if (SECRET_FILE.test(f)) return `不能${tool === 'Read' ? '讀' : '改'}金鑰檔（${path.basename(f)}）。需要的設定請 Quan 提供或用環境變數`;
  if (tool === 'Read' && /\.md$/i.test(f) && input.offset == null && input.limit == null) {
    try {
      const size = fs.statSync(path.resolve(ROOT, f)).size;
      if (size > BIG_MD) {
        const heads = fs.readFileSync(path.resolve(ROOT, f), 'utf8').split('\n').map((l, n) => [n + 1, l]).filter(([, l]) => /^#{1,3} /.test(l)).slice(0, 60);
        return `這份文件 ${Math.round(size / 1024)}KB，超過 40KB 不整份讀。請依目錄用 offset／limit 讀需要的章節：\n${heads.map(([n, l]) => `${n}: ${l}`).join('\n')}`;
      }
    } catch { /* 檔案不存在就交給工具自己報錯 */ }
  }
  return null;
}

export function check(evt) {
  const tool = evt.tool_name || '';
  const input = evt.tool_input || {};
  if (tool === 'Bash' || tool === 'PowerShell') return checkBash(input.command || '');
  if (/^(Read|Edit|Write|MultiEdit|NotebookEdit)$/.test(tool)) return checkFile(tool, input);
  return null;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let raw = '';
  process.stdin.on('data', (d) => { raw += d; }).on('end', () => {
    let evt; try { evt = JSON.parse(raw || '{}'); } catch { process.exit(0); }
    const why = check(evt);
    if (why) { process.stderr.write(`【紅線守衛擋下】${why}\n`); process.exit(2); }
    process.exit(0);
  });
}
