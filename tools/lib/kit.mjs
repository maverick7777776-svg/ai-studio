// 工具櫃：把已安裝的免費開源工具變成角色一行就能用的指令。
// 用法：studio kit <工具> <目標> [--role 角色 id] [--out 報告.md] [其他參數]
//       studio doctor   檢查每項工具在這台機器有沒有裝好、誰會用到
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { ROOT, p, today, loadRoles } from './core.mjs';

const PY = process.platform === 'win32' ? 'python' : 'python3';
const run = (cmd, argv, opts = {}) => spawnSync(cmd, argv, { encoding: 'utf8', maxBuffer: 64 << 20, ...opts });
const has = (bin) => run(process.platform === 'win32' ? 'where' : 'which', [bin]).status === 0;
const pyHas = (mod) => run(PY, ['-c', `import ${mod}`]).status === 0;
const kitPy = (name) => path.join(ROOT, 'tools', 'kit', name);

// 每項工具：要什麼（bin／py 模組）、給誰用、怎麼跑。run() 回傳 { ok, summary, body }。
export const KITS = {
  secrets: {
    name: '找外洩金鑰', tool: 'detect-secrets', needs: { bin: ['detect-secrets'] },
    roles: ['reviewer', 'gatekeeper', 'builder', 'security'], usage: 'secrets <資料夾>',
    run(target) {
      const r = run('detect-secrets', ['scan', '--all-files', '--exclude-files', '(node_modules|\\.git[/\\\\]|vendor[/\\\\]|package-lock\\.json|dashboard[/\\\\](index\\.html|roster\\.js)|inventory\\.json$)'], { cwd: path.resolve(target) });
      if (r.status !== 0) return { ok: false, summary: 'detect-secrets 執行失敗', body: r.stderr };
      const res = JSON.parse(r.stdout).results || {};
      const rows = Object.entries(res).flatMap(([f, list]) => list.map((x) => `| ${f} | ${x.line_number} | ${x.type} |`));
      return { ok: rows.length === 0, summary: rows.length ? `疑似外洩 ${rows.length} 處，要人工確認` : '沒有發現外洩金鑰',
        body: rows.length ? `| 檔案 | 行 | 類型 |\n|---|---|---|\n${rows.join('\n')}` : '' };
    },
  },
  sast: {
    name: '程式碼資安掃描', tool: 'semgrep', needs: { bin: ['semgrep'] },
    roles: ['reviewer', 'gatekeeper', 'builder', 'security'], usage: 'sast <資料夾> [--config p/javascript,p/python]',
    run(target, flags) {
      const configs = String(flags.config || 'p/javascript,p/python,p/secrets').split(',').flatMap((c) => ['--config', c]);
      const r = run('semgrep', ['scan', ...configs, '--json', '--metrics=off', '--quiet', '--exclude', 'vendor', '--exclude', 'node_modules', path.resolve(target)]);
      let data; try { data = JSON.parse(r.stdout); } catch { return { ok: false, summary: 'semgrep 執行失敗（規則要連 semgrep.dev）', body: (r.stderr || '').slice(-2000) }; }
      const LV = { ERROR: '必改', WARNING: '建議', INFO: '參考' };
      const rows = data.results.map((x) => `| ${LV[x.extra.severity] || x.extra.severity} | ${path.relative(ROOT, x.path)}:${x.start.line} | ${x.check_id.split('.').pop()} | ${x.extra.message.replace(/\s+/g, ' ').replace(/\|/g, '／').slice(0, 140)} |`);
      const must = data.results.filter((x) => x.extra.severity === 'ERROR').length;
      return { ok: must === 0, summary: `發現 ${data.results.length} 項（必改 ${must}）`,
        body: rows.length ? `| 等級 | 位置 | 規則 | 說明 |\n|---|---|---|---|\n${rows.join('\n')}` : '' };
    },
  },
  a11y: {
    name: '無障礙檢查（WCAG 2.2 AA）', tool: 'axe-core＋Playwright', needs: { npmGlobal: ['axe-core'] },
    roles: ['tester', 'frontend', 'ux'], usage: 'a11y <網址或 html 檔>',
    run(target) {
      const r = run(process.execPath, [p('tools/setup/a11y-check.mjs'), target, '--json']);
      let v; try { v = JSON.parse(r.stdout); } catch { return { ok: false, summary: 'a11y-check 執行失敗', body: (r.stderr || r.stdout).slice(-2000) }; }
      const rows = v.map((x) => `| ${x.impact} | ${x.id} | ${x.help} | ${x.nodes.length} | ${x.nodes.slice(0, 2).map((n) => '`' + n.target.join(' ').replace(/\|/g, '／').slice(0, 60) + '`').join('<br>')} |`);
      return { ok: v.length === 0, summary: v.length ? `違規 ${v.length} 類` : '沒有違規',
        body: rows.length ? `| 嚴重度 | 規則 | 說明 | 處數 | 例子 |\n|---|---|---|---|---|\n${rows.join('\n')}` : '' };
    },
  },
  shot: {
    name: '畫面截圖（真的看過才算完成）', tool: 'Playwright＋Chromium', needs: { npmGlobal: ['playwright'] },
    roles: ['tester', 'frontend', 'ux'], usage: 'shot <網址或 html 檔> [--width 1280] [--height 800] [--png 輸出.png]',
    run(target, flags) {
      const role = flags.role || 'tester';
      const png = path.resolve(String(flags.png || p('memory', 'works', role, 'evidence', `${today()}-${path.basename(String(target)).replace(/[^\w一-鿿.-]+/g, '_').replace(/\.html?$/i, '')}-${Date.now().toString(36)}.png`)));
      return shoot(target, png, flags);
    },
  },
  lighthouse: {
    name: '網頁效能／SEO／無障礙分數', tool: 'lighthouse', needs: { bin: ['lighthouse'] },
    roles: ['frontend', 'growth', 'tester'], usage: 'lighthouse <網址或 html 檔>',
    async run(target) {
      let url = target, server;
      if (!/^https?:\/\//.test(target)) { // 本機檔案：臨時開一個 http 伺服器
        const file = path.resolve(target);
        server = http.createServer((req, res) => {
          const f = path.join(path.dirname(file), decodeURIComponent(req.url.split('?')[0]) === '/' ? path.basename(file) : path.normalize(decodeURIComponent(req.url.split('?')[0])));
          if (!f.startsWith(path.dirname(file)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
          const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
          res.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
        });
        await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
        url = `http://127.0.0.1:${server.address().port}/`;
      }
      const chrome = findChrome();
      const out = path.join(os.tmpdir(), `lh-${process.pid}.json`);
      const { spawn } = await import('node:child_process');
      let err = '';
      const code = await new Promise((ok) => {
        const c = spawn('lighthouse', [url, '--quiet', '--output=json', `--output-path=${out}`, '--chrome-flags=--headless=new --no-sandbox', '--only-categories=performance,accessibility,best-practices,seo', '--max-wait-for-load=45000'],
          { env: { ...process.env, ...(chrome ? { CHROME_PATH: chrome } : {}) }, stdio: ['ignore', 'ignore', 'pipe'], shell: process.platform === 'win32' });
        c.stderr.on('data', (d) => { err = (err + d).slice(-3000); });
        const t = setTimeout(() => { err += '\n超過 3 分鐘，強制停止（動畫一直跑的頁面可能測不到「載入完成」）'; c.kill('SIGKILL'); }, 180000);
        c.on('close', (x) => { clearTimeout(t); ok(x); });
      });
      server?.close();
      if (!fs.existsSync(out)) return { ok: false, summary: `lighthouse 執行失敗（代碼 ${code}）`, body: '```\n' + err.trim().split('\n').slice(-8).join('\n') + '\n```' };
      const lh = JSON.parse(fs.readFileSync(out, 'utf8')); fs.unlinkSync(out);
      const ZH = { performance: '效能', accessibility: '無障礙', 'best-practices': '最佳做法', seo: 'SEO' };
      if (lh.runtimeError) return { ok: false, summary: `lighthouse 測不到：${lh.runtimeError.code}`, body: lh.runtimeError.message || '' };
      const scores = Object.entries(lh.categories).map(([k, c]) => [ZH[k] || k, c.score === null ? '—' : Math.round(c.score * 100)]);
      const low = Object.values(lh.audits).filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode === 'binary').slice(0, 12);
      return { ok: scores.every(([, s]) => typeof s === 'number' && s >= 80), summary: scores.map(([k, s]) => `${k} ${s}`).join('、'),
        body: `| 項目 | 分數 |\n|---|---|\n${scores.map(([k, s]) => `| ${k} | ${s} |`).join('\n')}${low.length ? `\n\n**沒過的檢查**\n\n${low.map((a) => `- ${a.title}`).join('\n')}` : ''}` };
    },
  },
  zhtw: {
    name: '轉台灣正體用語', tool: 'opencc（s2twp）', needs: { bin: ['opencc'] },
    roles: ['copywriter', 'reviewer', 'support'], usage: 'zhtw <文字檔> [--write]',
    run(target, flags) {
      const src = fs.readFileSync(target, 'utf8');
      const r = run('opencc', ['-c', 's2twp'], { input: src });
      if (r.status !== 0) return { ok: false, summary: 'opencc 執行失敗', body: r.stderr };
      const a = src.split('\n'), b = r.stdout.split('\n');
      const diff = a.map((l, i) => (l !== b[i] ? `- 第 ${i + 1} 行：${l.trim().slice(0, 60)}\n  → ${(b[i] || '').trim().slice(0, 60)}` : null)).filter(Boolean);
      if (flags.write && diff.length) fs.writeFileSync(target, r.stdout);
      return { ok: diff.length === 0, summary: diff.length ? `${diff.length} 行要改成台灣用語${flags.write ? '（已寫回）' : ''}` : '用語都已是台灣正體',
        body: diff.slice(0, 80).join('\n') };
    },
  },
  ocr: {
    name: 'PDF／掃描檔轉文字', tool: 'pymupdf＋tesseract 繁中', needs: { py: ['pymupdf'], bin: ['tesseract'] },
    roles: ['legal', 'inventory', 'secretary', 'finance'], usage: 'ocr <pdf 或圖片> [--out 文字.md]',
    run(target) { return pyKit('ocr.py', [path.resolve(target)]); },
  },
  chart: {
    name: 'CSV 畫成圖表', tool: 'pandas＋matplotlib', needs: { py: ['pandas', 'matplotlib'] },
    roles: ['analyst', 'finance', 'fin-model', 'growth'], usage: 'chart <csv> --x 欄 --y 欄[,欄] [--kind line|bar] [--png 輸出.png]',
    run(target, flags) {
      const png = flags.png || target.replace(/\.csv$/i, '') + '.png';
      return pyKit('chart.py', [path.resolve(target), String(flags.x || ''), String(flags.y || ''), String(flags.kind || 'line'), path.resolve(png), String(flags.title || '')]);
    },
  },
  sql: {
    name: '用 SQL 查 CSV／Parquet', tool: 'duckdb', needs: { py: ['duckdb'] },
    roles: ['analyst', 'finance', 'fin-research'], usage: 'sql <檔案> "SELECT ... FROM data"',
    run(target, flags, extra) { return pyKit('sql.py', [path.resolve(target), extra[0] || 'SELECT * FROM data LIMIT 10']); },
  },
  vectorize: {
    name: '點陣圖轉向量 SVG', tool: 'ImageMagick＋potrace', needs: { bin: ['potrace'] },
    roles: ['artist', 'ux'], usage: 'vectorize <png/jpg> [--svg 輸出.svg] [--threshold 50]',
    run(target, flags) {
      const svg = path.resolve(flags.svg || target.replace(/\.\w+$/, '') + '.svg');
      const pbm = path.join(os.tmpdir(), `vec-${process.pid}.pbm`);
      const im = has('magick') ? ['magick', []] : ['convert', []];
      const c = run(im[0], [path.resolve(target), '-alpha', 'remove', '-colorspace', 'gray', '-threshold', `${flags.threshold || 50}%`, pbm]);
      if (c.status !== 0) return { ok: false, summary: 'ImageMagick 轉黑白失敗', body: c.stderr };
      const t = run('potrace', [pbm, '-s', '-o', svg]); fs.rmSync(pbm, { force: true });
      if (t.status !== 0) return { ok: false, summary: 'potrace 失敗', body: t.stderr };
      return { ok: true, summary: `已輸出 ${path.relative(ROOT, svg)}（${Math.round(fs.statSync(svg).size / 1024)} KB）`, body: '' };
    },
  },
  score: {
    name: 'MIDI 排成樂譜 PDF', tool: 'music21＋LilyPond', needs: { py: ['music21'] },
    roles: ['composer'], usage: 'score <midi> [--pdf 輸出.pdf]',
    run(target, flags) { return pyKit('score.py', [path.resolve(target), path.resolve(flags.pdf || target.replace(/\.midi?$/i, '') + '.pdf')]); },
  },
  godot: {
    name: 'Godot 遊戲專案檢查（匯入、執行、自動測試、截圖、匯出）', tool: 'Godot 4.8', needs: { app: ['godot'] },
    roles: ['builder', 'frontend', 'tester'], usage: 'godot <專案資料夾> [--test] [--shot 圖.png] [--export Web|Windows]',
    run(target, flags) {
      const g = findApp('godot'), dir = path.resolve(target), out = [];
      if (!fs.existsSync(path.join(dir, 'project.godot'))) return { ok: false, summary: `${target} 不是 Godot 專案（找不到 project.godot）`, body: '' };
      run(g, ['--headless', '--path', dir, '--import'], { timeout: 600000 });
      const boot = run(g, ['--headless', '--path', dir, '--quit-after', '60'], { timeout: 300000 });
      const errs = ((boot.stderr || '') + (boot.stdout || '')).split('\n').filter((l) => /SCRIPT ERROR|Parse Error|ERROR: Failed|No loader found|Required object/.test(l));
      out.push(`- 開機 60 格：${errs.length ? `✗ ${errs.length} 個錯誤` : '✓ 沒有錯誤'}`, ...errs.slice(0, 8).map((e) => `  - ${e.trim()}`));
      let ok = errs.length === 0;
      if (flags.test) { // 專案自己約定：-- --autotest 跑完印 AUTOTEST PASS／FAIL
        const t = run(g, ['--headless', '--path', dir, '--fixed-fps', '30', '--', '--autotest'], { timeout: 300000 });
        const line = ((t.stdout || '') + (t.stderr || '')).split('\n').find((l) => l.startsWith('AUTOTEST')) || 'AUTOTEST 沒有回報（專案要支援 -- --autotest）';
        out.push(`- 自動測試：${line}`); ok = ok && /AUTOTEST PASS/.test(line);
      }
      if (flags.shot) { // 截圖要有畫面：Linux 雲端用 Xvfb＋軟體繪圖
        const png = path.resolve(String(flags.shot));
        const env = { ...process.env };
        if (process.platform === 'linux' && !env.DISPLAY && has('xvfb-run')) {
          const s = run('xvfb-run', ['-a', '-s', '-screen 0 1920x1080x24', g, '--path', dir, '--resolution', String(flags.size || '1280x720'), '--fixed-fps', '30', '--', `--shot=${png}`, `--shot-frame=${flags.frame || 60}`], { timeout: 300000 });
          if (!fs.existsSync(png)) out.push(`- 截圖：✗ 沒拍到（${tail(s).split('\n').pop()}）`);
        } else run(g, ['--path', dir, '--resolution', String(flags.size || '1280x720'), '--fixed-fps', '30', '--', `--shot=${png}`, `--shot-frame=${flags.frame || 60}`], { timeout: 300000, env });
        if (fs.existsSync(png)) out.push(`- 截圖：${path.relative(ROOT, png)}（專案要支援 -- --shot=路徑）`); else ok = false;
      }
      if (flags.export) {
        const preset = String(flags.export), dest = path.resolve(String(flags.dest || path.join(dir, '..', 'export', preset.toLowerCase(), preset === 'Web' ? 'index.html' : 'game.exe')));
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        const e = run(g, ['--headless', '--path', dir, '--export-release', preset, dest], { timeout: 600000 });
        const good = fs.existsSync(dest);
        out.push(`- 匯出 ${preset}：${good ? `✓ ${path.relative(ROOT, dest)}（${Math.round(fs.statSync(dest).size / 1048576)} MB）` : `✗ ${tail(e).split('\n').pop()}（要先裝匯出範本 export templates）`}`); ok = ok && good;
      }
      return { ok, summary: ok ? 'Godot 專案正常' : 'Godot 專案有問題', body: out.join('\n') };
    },
  },
  blender: {
    name: 'Blender 建模輸出 glb（不開視窗）', tool: 'Blender 5.3', needs: { app: ['blender'] },
    roles: ['artist', 'lighting-artist'], usage: 'blender <建模腳本.py｜檔案.blend> [--glb 輸出.glb]',
    run(target, flags) {
      const b = findApp('blender'), src = path.resolve(target);
      const glb = path.resolve(String(flags.glb || src.replace(/\.(py|blend)$/i, '') + '.glb'));
      const exporter = `import bpy,sys\nbpy.ops.export_scene.gltf(filepath=sys.argv[-1], export_format='GLB', export_apply=True)`;
      const r = /\.py$/i.test(src)
        ? run(b, ['-b', '-P', src, '--', glb], { timeout: 900000 })
        : run(b, ['-b', src, '--python-expr', exporter, '--', glb], { timeout: 900000 });
      if (!fs.existsSync(glb)) return { ok: false, summary: 'Blender 沒有產出 glb', body: '```\n' + tail(r) + '\n```' };
      const info = run(b, ['-b', '--factory-startup', '--python-expr', `import bpy,sys\nbpy.ops.wm.read_factory_settings(use_empty=True)\nbpy.ops.import_scene.gltf(filepath=sys.argv[-1])\nm=[o for o in bpy.data.objects if o.type=='MESH']\nprint('GLBINFO',len(bpy.data.objects),len(m),sum(len(o.data.polygons) for o in m),len(bpy.data.materials),len(bpy.data.actions))`, '--', glb], { timeout: 300000 });
      const [, objs, meshes, faces, mats, acts] = ((info.stdout || '').match(/GLBINFO (\d+) (\d+) (\d+) (\d+) (\d+)/) || []).map(Number);
      return { ok: true, summary: `已輸出 ${path.relative(ROOT, glb)}（${Math.round(fs.statSync(glb).size / 1024)} KB）`,
        body: `| 物件 | 網格 | 面 | 材質 | 動畫 |\n|---|---|---|---|---|\n| ${objs ?? '?'} | ${meshes ?? '?'} | ${faces ?? '?'} | ${mats ?? '?'} | ${acts ?? '?'} |` };
    },
  },
  sprite: {
    name: '像素動畫組成精靈表（LibreSprite 批次）', tool: 'LibreSprite 1.1', needs: { app: ['libresprite'] },
    roles: ['artist'], usage: 'sprite <.ase｜第一格.png> [--sheet 精靈表.png] [--scale 4] [--ase 存成.ase]',
    run(target, flags) {
      const ls = findApp('libresprite'), src = path.resolve(target);
      const sheet = path.resolve(String(flags.sheet || src.replace(/(_?0)?\.(ase|aseprite|png)$/i, '') + '_sheet.png'));
      const argv = ['-b', src];
      if (flags.ase) { const a = run(ls, ['-b', src, '--save-as', path.resolve(String(flags.ase))]); if (a.status !== 0) return { ok: false, summary: '存 .ase 失敗', body: tail(a) }; }
      if (flags.scale) argv.push('--scale', String(flags.scale));
      argv.push('--sheet', sheet, '--data', sheet.replace(/\.png$/i, '.json'), '--format', 'json-array', '--sheet-type', String(flags.type || 'horizontal'));
      const r = run(ls, argv, { timeout: 120000 });
      if (!fs.existsSync(sheet)) return { ok: false, summary: 'LibreSprite 沒有產出精靈表', body: tail(r) };
      const frames = (JSON.parse(fs.readFileSync(sheet.replace(/\.png$/i, '.json'), 'utf8')).frames || []).length;
      return { ok: frames > 0, summary: `${frames} 格 → ${path.relative(ROOT, sheet)}（＋同名 .json 給引擎讀格子位置）`, body: '' };
    },
  },
  polyhaven: {
    name: 'Poly Haven 素材下載（CC0 貼圖／HDRI／模型）', tool: 'Poly Haven API', needs: {},
    roles: ['artist', 'lighting-artist', 'frontend'], usage: 'polyhaven <素材代號｜--search 關鍵字> [--res 1k] [--dest 資料夾]',
    async run(target, flags) {
      const ph = await import('../gamedev/polyhaven.mjs');
      if (flags.search) {
        const r = (await ph.search(target, flags.type || 'all')).slice(0, 15);
        return { ok: r.length > 0, summary: `找到 ${r.length} 個`, body: `| 代號 | 類型 | 名稱 | 下載數 |\n|---|---|---|---|\n${r.map((x) => `| ${x.id} | ${x.type} | ${x.name} | ${x.downloads} |`).join('\n')}` };
      }
      const r = await ph.get(target, { res: flags.res || '1k', dest: flags.dest || '.', maps: flags.maps || 'diff,nor_gl,rough,ao' });
      return { ok: true, summary: `${r.info.name}（${r.info.type}，CC0）→ ${path.relative(ROOT, r.dir) || r.dir}`, body: r.files.map((f) => `- ${path.basename(f.file)}（${Math.round(f.bytes / 1024)} KB）`).join('\n') + '\n- 來源與授權寫在同資料夾 SOURCE.md' };
    },
  },
  kenney: {
    name: 'Kenney 素材包匯入（CC0 模型／圖塊／UI／音效）', tool: 'Kenney（kenney.nl／OpenGameArt）', needs: {},
    roles: ['artist', 'frontend'], usage: 'kenney <zip｜OpenGameArt 網址｜代號> [--dest 資料夾] [--only "Models/GLB format"]',
    async run(target, flags) {
      const k = await import('../gamedev/kenney.mjs');
      const r = await k.importPack(target, { dest: flags.dest || '.', only: flags.only || '' });
      return { ok: r.files.length > 0, summary: `${r.pack}（CC0）→ ${path.relative(ROOT, r.dir) || r.dir}：${r.files.length} 個檔`, body: `- 來源：${r.source}\n- 授權 License.txt 與 SOURCE.md 一起放在資料夾裡` };
    },
  },
  sfx: {
    name: '遊戲音效產生（Bfxr／sfxr 同款合成）', tool: 'jsfxr（vendor/jsfxr）', needs: {},
    roles: ['audio', 'composer'], usage: 'sfx <預設｜sfxr.me 分享碼｜參數.json> [--wav 輸出.wav] [--seed 7] [--variants 3]',
    run(target, flags) {
      const wav = String(flags.wav || `${target.replace(/[^\w-]+/g, '_').slice(0, 40)}.wav`);
      const r = nodeTool('sfx.mjs', [target, wav, '--seed', String(flags.seed || 1), '--variants', String(flags.variants || 1)]);
      const lines = (r.stdout || '').trim().split('\n').filter(Boolean);
      return { ok: r.status === 0 && lines.length > 0, summary: r.status === 0 ? `產生 ${lines.length} 個音效` : '音效產生失敗', body: (r.status === 0 ? lines.map((l) => `- ${l}`).join('\n') : tail(r)) };
    },
  },
  lmms: {
    name: 'LMMS 配樂輸出（MIDI 或 LMMS 專案 → ogg／wav，響度對齊）', tool: 'LMMS 1.2＋ffmpeg', needs: { app: ['lmms'], bin: ['ffmpeg'] },
    roles: ['composer', 'audio'], usage: 'lmms <.mmp｜.mid> [--audio 音樂.ogg] [--lufs -16] [--loop]',
    run(target, flags) {
      const l = findApp('lmms'); let src = path.resolve(target); const notes = [];
      if (/\.midi?$/i.test(src)) { // MIDI 先轉 LMMS 專案（每聲部一軌 SF2 音色），專案留著可再編
        const mmp = src.replace(/\.midi?$/i, '.mmp');
        const c = run(PY, [p('tools', 'gamedev', 'mid2mmp.py'), src, mmp]);
        if (c.status !== 0) return { ok: false, summary: 'MIDI 轉 LMMS 專案失敗', body: tail(c) };
        notes.push(`- ${c.stdout.trim()}`); src = mmp;
      }
      const out = path.resolve(String(flags.audio || src.replace(/\.mmpz?$/i, '') + '.ogg'));
      const raw = path.join(os.tmpdir(), `lmms-${process.pid}.wav`);
      const argv = [...(process.platform !== 'win32' && process.getuid?.() === 0 ? ['--allowroot'] : []), 'render', src, '-o', raw, '-f', 'wav', ...(flags.loop ? ['-l'] : [])];
      const r = run(l, argv, { timeout: 900000, env: { ...process.env, QT_QPA_PLATFORM: process.env.QT_QPA_PLATFORM || (process.platform === 'linux' ? 'offscreen' : '') } });
      if (!fs.existsSync(raw)) return { ok: false, summary: 'LMMS 算不出音檔', body: tail(r) };
      const target_ = Number(flags.lufs ?? -16), before = lufs(raw);
      const gain = before == null ? 0 : +(target_ - before).toFixed(2);
      const enc = /\.ogg$/i.test(out) ? ['-c:a', 'libvorbis', '-q:a', '5'] : /\.mp3$/i.test(out) ? ['-c:a', 'libmp3lame', '-q:a', '2'] : [];
      const f = run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `volume=${gain}dB,alimiter=limit=0.89:level=false`, ...enc, out]);
      fs.rmSync(raw, { force: true });
      if (f.status !== 0) return { ok: false, summary: 'ffmpeg 輸出失敗', body: tail(f) };
      return { ok: true, summary: `已輸出 ${path.relative(ROOT, out)}（${lufs(out)} LUFS）`, body: [...notes, `- 原始響度 ${before} LUFS，調整 ${gain} dB 到 ${target_} LUFS（遊戲、影片常用）`].join('\n') };
    },
  },
};

// ---------- 0 元遊戲開發工具組（docs/GAMEDEV-TOOLKIT.md）----------
// 桌面程式在 Windows 常不在 PATH：先看環境變數（GODOT／BLENDER／LMMS／LIBRESPRITE），
// 再找 tools/setup/install-gamedev.ps1 的安裝位置與官方安裝程式的預設位置。
const LOCAL = process.env.LOCALAPPDATA || '';
const APPS = {
  godot: { env: 'GODOT', bins: ['godot', 'godot4'], win: [path.join(LOCAL, 'GameDevKit', 'godot', 'godot.exe')] },
  blender: { env: 'BLENDER', bins: ['blender'], win: [path.join(LOCAL, 'GameDevKit', 'blender', 'blender.exe'), 'C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe'] },
  lmms: { env: 'LMMS', bins: ['lmms'], win: ['C:\\Program Files\\LMMS\\lmms.exe'] },
  libresprite: { env: 'LIBRESPRITE', bins: ['libresprite'], win: [path.join(LOCAL, 'GameDevKit', 'libresprite', 'libresprite.exe')] },
};
export function findApp(id) {
  const a = APPS[id];
  if (process.env[a.env] && fs.existsSync(process.env[a.env])) return process.env[a.env];
  for (const b of a.bins) if (has(b)) return b;
  if (process.platform === 'win32') for (const f of a.win) if (f && fs.existsSync(f)) return f;
  return null;
}
const nodeTool = (script, argv) => run(process.execPath, [p('tools', 'gamedev', script), ...argv]);
const tail = (r) => ((r.stderr || '') + (r.stdout || '')).trim().split('\n').slice(-12).join('\n');

/** 用 ffmpeg 量整體響度（LUFS）。 */
function lufs(file) {
  const r = run('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128', '-f', 'null', '-']);
  const m = [...(r.stderr || '').matchAll(/^\s+I:\s+(-?[\d.]+) LUFS/gm)].pop();
  return m ? Number(m[1]) : null;
}

/** 用 Playwright 截一張圖；回報頁面錯誤與畫到視窗外的元素（測試抓不到的跑版）。 */
export function shoot(target, png, flags = {}) {
  const argv = [p('tools/setup/shot.mjs'), String(target), png];
  for (const k of ['width', 'height', 'wait']) if (flags[k]) argv.push(`--${k}`, String(flags[k]));
  if (flags.full) argv.push('--full');
  const r = run(process.execPath, argv);
  let v; try { v = JSON.parse(r.stdout.trim().split('\n').pop()); } catch { return { ok: false, summary: '截圖失敗', body: (r.stderr || r.stdout || '').slice(-1500), file: null }; }
  const rel = path.relative(ROOT, v.file).split(path.sep).join('/');
  const probs = [...v.errors.map((e) => `頁面錯誤：${e}`), ...v.offscreen.map((e) => `畫到視窗外：${e}`)];
  return { ok: v.ok, file: v.file, problems: probs, summary: `截圖 ${rel}${probs.length ? `；${probs.length} 個問題` : '；畫面正常'}`,
    body: [`- 截圖檔：${rel}`, `- 頁面標題：${v.title || '（無）'}`, ...probs.map((x) => `- ${x}`)].join('\n') };
}

function pyKit(script, argv) {
  const r = run(PY, [kitPy(script), ...argv]);
  if (r.status !== 0 && !r.stdout.trim().startsWith('{')) return { ok: false, summary: `${script} 執行失敗`, body: (r.stderr || '').slice(-2000) };
  try { return JSON.parse(r.stdout); } catch { return { ok: false, summary: `${script} 輸出看不懂`, body: r.stdout.slice(-2000) }; }
}

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const base = '/opt/pw-browsers';
  if (!fs.existsSync(base)) return null;
  for (const d of fs.readdirSync(base).filter((x) => x.startsWith('chromium-'))) {
    const f = path.join(base, d, 'chrome-linux64', 'chrome'); if (fs.existsSync(f)) return f;
  }
  return null;
}

function npmGlobalHas(mod) {
  const root = run('npm', ['root', '-g'], { shell: process.platform === 'win32' }).stdout?.trim();
  return !!root && fs.existsSync(path.join(root, mod));
}

export function checkKit(id) {
  const k = KITS[id]; const miss = [];
  for (const a of k.needs.app || []) if (!findApp(a)) miss.push(a);
  for (const b of k.needs.bin || []) if (!has(b)) miss.push(b);
  for (const m of k.needs.py || []) if (!pyHas(m)) miss.push(`python:${m}`);
  for (const m of k.needs.npmGlobal || []) if (!npmGlobalHas(m)) miss.push(`npm:${m}`);
  return miss;
}

export function doctor() {
  const roles = Object.fromEntries(loadRoles().map((r) => [r.id, r.name]));
  return Object.entries(KITS).map(([id, k]) => ({ id, name: k.name, tool: k.tool, missing: checkKit(id), roles: k.roles.map((r) => roles[r] || r) }));
}

// 執行一項工具，寫報告；--role 時順便登記進該角色作品集（Quan 規則：作品不分大小都要記）。
export async function runKit(id, target, flags = {}, extra = []) {
  const k = KITS[id];
  if (!k) throw new Error(`沒有這項工具：${id}。可用：${Object.keys(KITS).join('、')}`);
  if (!target) throw new Error(`用法：studio kit ${k.usage}`);
  const miss = checkKit(id);
  if (miss.length) return { ok: false, summary: `缺少 ${miss.join('、')}，先跑 ${k.needs.app ? (process.platform === 'win32' ? 'tools/setup/install-gamedev.ps1' : 'bash tools/setup/install-gamedev.sh') : 'bash tools/setup/install-free-tools.sh'}`, body: '', report: null };
  const res = await k.run(target, flags, extra);
  const role = flags.role ? loadRoles().find((r) => r.id === flags.role) : null;
  if (flags.role && !role) throw new Error(`沒有這個角色：${flags.role}`);
  let report = flags.out ? path.resolve(String(flags.out)) : null;
  if (!report && role) report = p('memory', 'works', role.id, 'files', `${today()}-${id}-${path.basename(path.resolve(target)).replace(/[^\w一-鿿.-]+/g, '_')}.md`);
  if (report) {
    fs.mkdirSync(path.dirname(report), { recursive: true });
    fs.writeFileSync(report, `# ${k.name}：${target}\n\n- 日期：${today()}\n- 工具：${k.tool}\n${role ? `- 執行角色：${role.name}\n` : ''}- 結果：${res.ok ? '✓' : '✗'} ${res.summary}\n\n${res.body || ''}\n`);
  }
  if (role) logWork(role, `${k.name}：${path.basename(path.resolve(target))}`, report, res.summary);
  return { ...res, report };
}

export function logWork(role, title, file, note) {
  const dir = p('memory', 'works', role.id);
  const readme = path.join(dir, 'README.md');
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(readme)) fs.writeFileSync(readme, `# ${role.name}的作品集\n\n\`日期｜類別｜名稱｜檔案或連結｜說明\`\n\n`);
  const rel = file ? path.relative(dir, file).split(path.sep).join('/') : '';
  let line = `- ${today()}｜作品｜${title}｜${rel ? `[${rel}](${encodeURI(rel)})` : '—'}｜工具櫃 studio kit；${note}`;
  let txt = fs.readFileSync(readme, 'utf8');
  if (txt.includes(line) || txt.includes(line.replace('｜作品｜', '｜作品｜🎖 初作：'))) return;
  if (!/^- \d{4}-/m.test(txt)) line = line.replace(`｜作品｜`, '｜作品｜🎖 初作：'); // 角色第一件作品留作紀念
  const at = txt.search(/^- \d{4}-/m);
  fs.writeFileSync(readme, at < 0 ? txt.trimEnd() + '\n\n' + line + '\n' : txt.slice(0, at) + line + '\n' + txt.slice(at));
}
