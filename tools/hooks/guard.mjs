#!/usr/bin/env node
// 紅線守衛（Claude Code PreToolUse hook）：在指令執行前擋下「不小心」踩到 AGENTS.md 紅線的動作。
//
// 它是防手滑的減速丘，不是保險箱：
//   - 擋得住：照常見寫法推 main、合併 PR、強推、刪分支、整個資料夾刪掉、讀金鑰檔。
//   - 擋不住：存心繞過（把指令藏進腳本檔、用別的程式語言呼叫 git、直接改這支守衛）。
//   - memory/approvals.md 是「同意紀錄」，AI 自己就寫得進去，所以它不是鎖。
//     真正的鎖只有兩個：Quan 本人在對話裡說同意，或 GitHub 的分支保護（付費功能，目前沒開）。
// 2026-11-12 進廠維護時用 80 多個案例實測過，結果與剩下的洞寫在 docs/MAINTENANCE-2026-11.md。
//
// 擋下時 exit 2，訊息回給 AI：
//   1. 推 main／master：寫明 main、人在 main 上直接 push、--all／--mirror、gh pr merge、gh api …/merge
//      只有 approvals.md 有 Quan「今天或昨天」的有效同意才放行
//   2. 強制推送：--force／-f 一律擋；--force-with-lease 只准推自己的非 main 分支
//   3. 刪遠端分支、git branch -D、git reset --hard origin/…、git clean -fd、gh repo delete、gh api -X DELETE
//   4. 整個資料夾刪掉：rm -r、Remove-Item -Recurse、rd /s、git rm -r、find -delete
//      （系統暫存資料夾與 node_modules 這類可重建的資料夾除外）
//   5. 碰金鑰檔：.env（.env.example 除外）、*.pem、*.key、id_rsa 等
//   6. 整份讀超過 40KB 的 Markdown：要先看目錄，用 offset／limit 按章節讀
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.STUDIO_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BIG_MD = 40 * 1024;

const SECRET_NAME = String.raw`(\.env(\.(?!example$|sample$|template$)[\w.-]+)?|[^\\/:=]+\.(pem|key|p12|pfx)|id_(rsa|ed25519|ecdsa)|\.npmrc|\.netrc|credentials(\.json)?)`;
const SECRET_FILE = new RegExp(String.raw`(^|[\\/:=])${SECRET_NAME}$`, 'i');
/** 包在程式碼字串裡的金鑰檔名，例如 readFileSync('.env')。 */
const SECRET_INLINE = /(^|[\s'"`(=:\\/])(\.env(?!\.(example|sample|template)(?![\w.-]))(\.[\w-]+)*|id_(rsa|ed25519|ecdsa)|[\w.-]+\.(pem|p12|pfx))(?=$|[\s'"`),;])/i;

/** 可以直接整個刪掉的資料夾：刪了能重建，裡面沒有工作成果。 */
const REBUILDABLE = new Set(['node_modules', '.cache', 'dist', 'build', 'coverage', '__pycache__', '.pytest_cache', '.turbo', '.parcel-cache', '.vite']);

const ymd = (tz, d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

/**
 * 這次推 main 有沒有 Quan 的有效同意：只認 config.owner.approvers，狀態「有效」，而且日期是今天或昨天。
 * 加日期限制是因為沒有人會自動把用過的同意改成「已使用」，舊的「有效」不該永遠有效。
 */
export function mainApproved(now = new Date()) {
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'studio.config.json'), 'utf8'));
    const approvers = cfg.owner?.approvers || ['Quan'];
    const tz = cfg.timezone || 'Asia/Taipei';
    const fresh = new Set([ymd(tz, now), ymd(tz, new Date(now.getTime() - 86400000))]);
    const txt = fs.readFileSync(path.join(ROOT, 'memory', 'approvals.md'), 'utf8');
    return txt.split('\n').filter((l) => /^-\s*\d{4}-\d{2}-\d{2}\s*\|/.test(l)).some((l) => {
      const [date, action, project, , by, state] = l.replace(/^-\s*/, '').split('|').map((x) => x.trim());
      return fresh.has(date) && action.split(/[／/]/).includes('push-main') && project === 'ai-studio' && approvers.includes(by) && (state || '有效') === '有效';
    });
  } catch { return false; }
}

const tmpRoots = [os.tmpdir(), '/tmp', process.env.TEMP, process.env.TMP].filter(Boolean).map((d) => path.resolve(d));
const inTmp = (t) => { const r = path.resolve(t.replace(/^["']|["']$/g, '')); return tmpRoots.some((d) => r === d ? false : r.startsWith(d + path.sep)); };
/** 可以整個刪掉的目標：在系統暫存資料夾裡，或是 node_modules 這類可重建的資料夾。 */
const disposable = (t) => inTmp(t) || (!/[*?$~]|\.\.([\\/]|$)/.test(t) && REBUILDABLE.has(path.basename(t.replace(/[\\/]+$/, ''))));

/** 會把後面那段文字當指令執行的程式；它們吃的 heredoc 與字串要照樣檢查。 */
const RUNNERS = /(^|[\s;&|(])(bash|sh|zsh|dash|ksh|pwsh|powershell|cmd|wsl|ssh|eval|source|xargs|python3?|node|perl|ruby|iex|Invoke-Expression)(\.exe)?(?=$|[\s;&|)])/i;

/** 拿掉只是「文字」的 heredoc／here-string 內容（提交訊息、要寫進檔案的說明），免得文件裡提到 rm -rf 就被擋。 */
export function stripText(cmd) {
  let s = String(cmd).replace(/\r\n/g, '\n');
  // Bash heredoc：<<'EOF' … EOF。餵給 bash、python 這類會執行內容的程式時不拿掉。
  s = s.replace(/^([^\n]*?)<<-?[ \t]*(['"]?)([A-Za-z_]\w*)\2([^\n]*)\n[\s\S]*?\n[ \t]*\3[ \t]*(?=\n|$)/gm,
    (all, head, _q, _tag, tail) => (RUNNERS.test(head) || RUNNERS.test(tail) ? all : `${head} ${tail}`));
  // PowerShell here-string：@' … '@
  s = s.replace(/^([^\n]*?)@(['"])\n[\s\S]*?\n\2@/gm, (all, head) => (RUNNERS.test(head) ? all : `${head} ''`));
  return s;
}

/** 把一串指令拆成一段一段（&&、||、;、|、背景執行的 &、換行），逐段檢查。 */
const segments = (cmd) => String(cmd).split(/&&|\|\||;|\n|\||(?<![>&\d])&(?![&>\d])/).map((s) => s.trim()).filter(Boolean);
const words = (s) => (s.match(/"[^"]*"|'[^']*'|\S+/g) || []).map((w) => w.replace(/^["']|["']$/g, ''));
/** 去掉黏在指令前後的括號、反引號：(git、$(git、main)、main&。 */
const bare = (w) => w.replace(/^(\$\(|[({`]+)/, '').replace(/[)}`&]+$/, '');
const isCmd = (w, name) => new RegExp(String.raw`(^|[\\/])${name}(\.exe)?$`, 'i').test(w);

function currentBranch(dir) {
  try {
    const r = spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: dir || process.cwd(), encoding: 'utf8', timeout: 4000 });
    return r.status === 0 ? r.stdout.trim() : null;
  } catch { return null; }
}

const NEED_MAIN = '推送到 main 是紅線（AGENTS.md 一-1）：memory/approvals.md 沒有 Quan 今天或昨天的有效同意。請開 PR，等 Quan 在對話裡說同意';
const MAINS = new Set(['main', 'master']);

function checkGit(w, i, ctx) {
  const all = w.slice(i + 1);
  const dirAt = all.indexOf('-C');
  const sub = all.filter((x, k, a) => x !== '-C' && a[k - 1] !== '-C' && a[k - 1] !== '-c' && x !== '-c');
  const verb = sub.find((x) => !x.startsWith('-'));
  const rest = sub.slice(sub.indexOf(verb) + 1);
  if (verb === 'push') {
    const refs = rest.filter((x) => !x.startsWith('-'));
    const specs = refs.slice(1).map((r) => r.replace(/^\+/, ''));
    const dst = (r) => (r.includes(':') ? r.split(':').pop() : r).replace(/^refs\/heads\//, '');
    const everything = rest.some((x) => x === '--all' || x === '--mirror' || x === '--branches');
    const implicit = !specs.length || specs.some((r) => ['HEAD', '@'].includes(dst(r)));
    const here = implicit && !everything ? (ctx.branch !== undefined ? ctx.branch : currentBranch(dirAt >= 0 ? path.resolve(ctx.cwd || '.', all[dirAt + 1]) : ctx.cwd)) : null;
    const toMain = specs.some((r) => MAINS.has(dst(r))) || (implicit && MAINS.has(here));
    const force = rest.some((x) => x === '--force' || x === '-f' || /^-[a-z]*f/.test(x) && !x.startsWith('--')) || refs.some((r) => r.startsWith('+'));
    const lease = rest.some((x) => x.startsWith('--force-with-lease'));
    if (rest.includes('--delete') || rest.includes('-d') || specs.some((r) => r.startsWith(':'))) return '刪除遠端分支是紅線（AGENTS.md 一-3），需要 Quan 明確同意';
    if (force) return '強制推送會覆蓋別人的提交，工作室一律不用 --force；自己的分支要改歷史請用 --force-with-lease';
    if (everything) return 'git push --all／--mirror 會連 main 一起推。請寫明要推哪一個分支';
    if (toMain && lease) return '不能強制推送 main';
    if (toMain && !mainApproved()) return implicit && MAINS.has(here) ? `你現在人在 ${here} 分支上，這個 push 會直接推到 ${here}。${NEED_MAIN}` : NEED_MAIN;
    if (lease && refs.length < 2) return '--force-with-lease 要寫明是哪個分支（不能是 main）';
  }
  if (verb === 'branch' && rest.some((x) => x === '-D' || x === '--delete' && rest.includes('--force'))) return '強制刪除分支是紅線（AGENTS.md 一-3），需要 Quan 明確同意';
  if (verb === 'reset' && rest.includes('--hard') && rest.some((x) => /(origin|upstream)\//.test(x))) return 'git reset --hard 到遠端會丟掉本機還沒推的工作，先問 Quan';
  if (verb === 'clean' && rest.some((x) => /^-[a-z]*f/.test(x) && /d/.test(x))) return 'git clean -fd 會永久刪除未追蹤的檔案，先問 Quan';
  if (verb === 'rm' && rest.some((x) => /^-[a-z]*r/i.test(x) && !x.startsWith('--') || x === '--recursive')) return 'git rm -r 會把整個資料夾從 repo 刪掉（AGENTS.md 一-3），需要 Quan 明確同意';
  return null;
}

function checkGh(w, i) {
  const rest = w.slice(i + 1);
  const [a, b] = rest.filter((x) => !x.startsWith('-'));
  if (a === 'pr' && b === 'merge' && !mainApproved()) return `合併 PR 等於推 main。${NEED_MAIN}`;
  if (a === 'repo' && b === 'delete') return '刪除 repo 是紅線（AGENTS.md 一-3），需要 Quan 明確同意';
  if (a === 'api') {
    const mAt = rest.findIndex((x) => x === '-X' || x === '--method');
    const method = (mAt >= 0 ? rest[mAt + 1] : (rest.find((x) => /^(-X|--method=)/.test(x)) || '').replace(/^(-X|--method=)/, '')).toUpperCase();
    if (method === 'DELETE') return '用 GitHub API 刪除（分支、repo、檔案）是紅線（AGENTS.md 一-3），需要 Quan 明確同意';
    if (rest.some((x) => /\/pulls\/\d+\/merge$|\/merges$/.test(x)) && !mainApproved()) return `用 GitHub API 合併等於推 main。${NEED_MAIN}`;
  }
  return null;
}

const RM_PS = /^(remove-item|ri|rmdir|rd|del|erase)$/i;
const DELETE_MSG = '會把整個資料夾刪掉（AGENTS.md 一-3）。只有系統暫存資料夾和 node_modules 這類可重建的資料夾可以直接刪，其他要 Quan 同意';

function checkDelete(w) {
  for (let r = 0; r < w.length; r++) {
    const unix = isCmd(w[r], 'rm');
    if (!unix && !RM_PS.test(w[r])) continue;
    const after = w.slice(r + 1);
    const recursive = after.some((x) => x === '--recursive' || /^\/s$/i.test(x) || /^-(r|rec\w*)$/i.test(x) || (unix && /^-[a-zA-Z]*[rR]/.test(x) && !x.startsWith('--')));
    if (!recursive) continue;
    const targets = after.filter((x) => !/^(-|\/[a-z]$)/i.test(x));
    if (!(targets.length && targets.every(disposable))) return `${w[r]} ${DELETE_MSG}`;
  }
  const f = w.findIndex((x) => isCmd(x, 'find'));
  if (f >= 0 && w.includes('-delete')) {
    const start = w.slice(f + 1).find((x) => !x.startsWith('-'));
    if (!start || !disposable(start)) return `find -delete ${DELETE_MSG}`;
  }
  return null;
}

/** 這一段指令有沒有碰金鑰檔。只列檔名（ls、Test-Path）不算。 */
function touchesSecret(seg, w) {
  const first = (w[0] || '').toLowerCase();
  if (/^(ls|dir|stat|test|\[|test-path|get-childitem|gci)$/.test(first)) return false;
  if (first === 'git' && ['check-ignore', 'ls-files', 'status'].includes(w[1])) return false;
  // grep 類的第一個非選項參數是「要找的字」，不是檔案
  let args = w.slice(1);
  if (/^(grep|egrep|rg|findstr|select-string|sls)$/.test(first) && !args.some((x) => /^-(path|literalpath)$/i.test(x))) { const k = args.findIndex((x) => !x.startsWith('-')); if (k >= 0) args = [...args.slice(0, k), ...args.slice(k + 1)]; }
  if (args.some((x) => SECRET_FILE.test(x))) return true;
  // 程式碼字串裡的檔名：node -e "readFileSync('.env')"
  return /^(node|python3?|deno|bun|perl|ruby|pwsh|powershell)(\.exe)?$/i.test(first) && args.some((x) => /\s|[('"]/.test(x) && SECRET_INLINE.test(x));
}

const SHELL = /^(bash|sh|zsh|dash|ksh|pwsh|powershell|cmd|wsl)(\.exe)?$/i;

export function checkBash(cmd, ctx = {}, depth = 0) {
  for (const seg of segments(stripText(cmd))) {
    const w = words(seg).map(bare).filter(Boolean);
    for (let i = 0; i < w.length; i++) {
      if (isCmd(w[i], 'git')) { const why = checkGit(w, i, ctx); if (why) return why; }
      if (isCmd(w[i], 'gh')) { const why = checkGh(w, i); if (why) return why; }
      // 包一層的指令：bash -c "…"、powershell -Command "…"、cmd /c "…"、eval "…"
      const wrapped = (SHELL.test(path.basename(w[i])) && /^(-l?c|-command|\/c|\/k)$/i.test(w[i + 1] || '') && w[i + 2])
        || (/^(eval|iex|invoke-expression)$/i.test(w[i]) && w[i + 1]);
      if (wrapped && depth < 3) { const why = checkBash(wrapped, ctx, depth + 1); if (why) return why; }
    }
    const del = checkDelete(w);
    if (del) return del;
    if (/^(node|python3?|deno|bun)(\.exe)?$/i.test(w[0] || '') && w.slice(1).some((x) => /(rmSync|rmdirSync|rimraf|rmtree)\s*\(/.test(x)))
      return '用程式刪資料夾守衛看不到刪的是什麼。要刪暫存資料夾請直接用 rm -rf <路徑>；其他要 Quan 同意';
    if (touchesSecret(seg, w)) return '不能碰金鑰檔（.env、私鑰等）。需要的設定請 Quan 提供或用環境變數';
  }
  return null;
}

export function checkFile(tool, input) {
  if (tool === 'Grep') {
    return [input.path, input.glob].some((x) => x && SECRET_FILE.test(String(x))) ? '不能搜尋金鑰檔的內容（.env、私鑰等）' : null;
  }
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

/** ctx.branch 可以指定「現在在哪個分支」（測試用）；沒給就問 git。 */
export function check(evt, ctx = {}) {
  const tool = evt.tool_name || '';
  const input = evt.tool_input || {};
  if (tool === 'Bash' || tool === 'PowerShell') return checkBash(input.command || '', { cwd: evt.cwd, ...ctx });
  if (/^(Read|Edit|Write|MultiEdit|NotebookEdit|Grep)$/.test(tool)) return checkFile(tool, input);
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
