// 紅線守衛（.claude/settings.json 的 PreToolUse hook）：紅線動作在執行前就被擋下
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-guard-'));
fs.mkdirSync(path.join(TMP, 'memory'), { recursive: true });
fs.copyFileSync(path.join(REAL, 'studio.config.json'), path.join(TMP, 'studio.config.json'));
const approvals = path.join(TMP, 'memory', 'approvals.md');
fs.writeFileSync(approvals, '# 同意紀錄\n\n- 2026-11-03 | push-main | ai-studio | 合併 PR #17 | Quan | 已使用\n');
process.env.STUDIO_ROOT = TMP;
const { check } = await import('../tools/hooks/guard.mjs');
test.after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const bash = (command) => check({ tool_name: 'Bash', tool_input: { command } });

test('推 main 沒有 Quan 的有效同意就擋，有了才放行', () => {
  for (const c of ['git push origin main', 'git push -u origin HEAD:main', 'git -C ../ai-studio push origin main', 'cd x && git push origin master', 'git push origin feature:refs/heads/main'])
    assert.match(bash(c) || '', /紅線|main/, c);
  fs.appendFileSync(approvals, '- 2026-11-03 | push-main | ai-studio | 合併 PR #18 | 大掌錨 | 有效\n');
  assert.ok(bash('git push origin main'), 'AI 老闆寫的同意不算');
  const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
  fs.appendFileSync(approvals, `- ${now} | push-main | ai-studio | 合併 PR #18 | Quan | 有效\n`);
  assert.equal(bash('git push origin main'), null);
});

test('強制推送、刪分支、rm -rf、清空工作區都擋', () => {
  for (const c of ['git push --force origin claude/x', 'git push -f origin claude/x', 'git push origin +claude/x',
    'git push origin --delete claude/x', 'git push origin :claude/x', 'git branch -D claude/x',
    'git reset --hard origin/main', 'git clean -fdx', 'rm -rf memory', 'rm -fr /', 'sudo rm -r -f ./roles', 'rm -rf "$HOME"'])
    assert.ok(bash(c), `應該擋：${c}`);
});

test('日常動作放行', () => {
  for (const c of ['git push -u origin claude/project-thread-1jz8bv', 'git push --force-with-lease origin claude/x',
    'git status && git log --oneline -5', 'npm test', 'rm -f dashboard/tmp.png', `rm -rf ${path.join(os.tmpdir(), 'studio-x')}`,
    'git branch -d merged-branch', 'cat .env.example', 'node tools/studio.mjs verify'])
    assert.equal(bash(c), null, `不該擋：${c}`);
});

test('讀或改金鑰檔都擋，範例檔可以', () => {
  assert.ok(check({ tool_name: 'Read', tool_input: { file_path: '/repo/.env' } }));
  assert.ok(check({ tool_name: 'Read', tool_input: { file_path: 'C:\\Users\\Youqu\\.env.local' } }));
  assert.ok(check({ tool_name: 'Edit', tool_input: { file_path: '/home/u/.ssh/id_rsa' } }));
  assert.ok(bash('cat ./.env'));
  assert.equal(check({ tool_name: 'Read', tool_input: { file_path: '/repo/.env.example' } }), null);
  assert.equal(check({ tool_name: 'Read', tool_input: { file_path: '/repo/README.md' } }), null);
});

test('超過 40KB 的 Markdown 不整份讀，回目錄讓它按章節讀', () => {
  const big = path.join(TMP, 'big.md');
  fs.writeFileSync(big, '# 大文件\n\n## 第一章\n' + 'x'.repeat(30000) + '\n## 第二章\n' + 'y'.repeat(20000));
  const why = check({ tool_name: 'Read', tool_input: { file_path: big } });
  assert.match(why, /40KB/);
  assert.match(why, /## 第二章/);
  assert.equal(check({ tool_name: 'Read', tool_input: { file_path: big, offset: 1, limit: 50 } }), null);
});

test('當成 hook 執行：擋下時 exit 2、訊息寫在 stderr', () => {
  const run = (evt) => spawnSync(process.execPath, [path.join(REAL, 'tools', 'hooks', 'guard.mjs')], { input: JSON.stringify(evt), encoding: 'utf8', env: { ...process.env, STUDIO_ROOT: TMP } });
  const bad = run({ tool_name: 'Bash', tool_input: { command: 'git push --force origin claude/x' } });
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /紅線守衛擋下/);
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'ls' } }).status, 0);
  assert.equal(run({ tool_name: 'Bash' }).status, 0, '格式不對不要卡住工作');
});

test('.claude/settings.json 有掛上守衛', () => {
  const s = JSON.parse(fs.readFileSync(path.join(REAL, '.claude', 'settings.json'), 'utf8'));
  const h = s.hooks.PreToolUse.find((x) => /Bash/.test(x.matcher));
  assert.match(h.hooks[0].command, /tools\/hooks\/guard\.mjs/);
});

// 2026-11-12 進廠維護：用 71 個案例實測，舊守衛有 41 個不符預期。以下是補上的案例。
test('換個寫法推 main 也擋：人在 main 上直接 push、--all、合併 PR、包一層 shell', () => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date());
  fs.writeFileSync(approvals, '# 同意紀錄\n\n- 2026-11-03 | push-main | ai-studio | 舊的 | Quan | 有效\n');
  const onMain = (c) => check({ tool_name: 'Bash', tool_input: { command: c } }, { branch: 'main' });
  for (const c of ['git push', 'git push origin HEAD', 'git push -u origin HEAD']) assert.ok(onMain(c), `人在 main：${c}`);
  for (const c of ['git.exe push origin main', '(git push origin main)', 'bash -c "git push origin main"', 'powershell -Command "git push origin main"',
    'git push origin main&', 'git push --all origin', 'git push --mirror origin', 'gh pr merge 30 --merge', 'gh api -X PUT repos/o/r/pulls/30/merge'])
    assert.ok(bash(c), `應該擋：${c}`);
  assert.ok(bash('git push origin main'), '超過兩天的「有效」不算');
  fs.appendFileSync(approvals, `- ${today} | push-main | ai-studio | 合併 PR #30 | Quan | 有效\n`);
  assert.equal(bash('git push origin main'), null, '今天的同意可以放行');
  assert.equal(check({ tool_name: 'Bash', tool_input: { command: 'git push' } }, { branch: 'claude/x' }), null);
});

test('其他刪除寫法也擋，可重建的資料夾放行', () => {
  for (const c of ['/bin/rm -rf memory', 'rm -r memory', 'Remove-Item -Recurse -Force memory', 'rd /s /q memory', 'cmd /c "rmdir /s /q memory"',
    'git rm -r memory', 'find memory -type f -delete', 'gh repo delete o/r --yes', 'gh api -X DELETE repos/o/r/git/refs/heads/x'])
    assert.ok(bash(c), `應該擋：${c}`);
  for (const c of ['rm -rf node_modules', 'rm -rf dashboard/.cache', 'rm -f a.png']) assert.equal(bash(c), null, `不該擋：${c}`);
});

test('提交訊息、寫進檔案的文字提到紅線指令，不要誤擋', () => {
  const nl = String.fromCharCode(10);
  for (const c of [`git commit -F - <<'EOF'${nl}不再誤擋 rm -rf memory 和 git push origin main${nl}EOF`,
    `cat > docs/x.md <<'EOF'${nl}紅線：不可以 rm -rf memory${nl}EOF`])
    assert.equal(bash(c), null, c);
  assert.ok(bash(`bash <<'EOF'${nl}rm -rf memory${nl}EOF`), '餵給 bash 執行的 heredoc 要照樣檢查');
});
