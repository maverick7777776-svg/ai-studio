#!/usr/bin/env node
// Kenney 遊戲素材包匯入（3D 模型、2D 圖塊、UI、音效…），全部 CC0：商用免費、不必署名。
// 來源兩種：
//   1. Quan 或角色在 https://kenney.nl/assets 按 Download 下載的 zip（最完整，一定是最新版）
//   2. Kenney 本人上傳到 OpenGameArt 的頁面（雲端機器可以直接抓）：給頁面網址或代號，例如 mini-characters
// 只解出要用的資料夾（--only），保留原本的 License.txt，另寫 SOURCE.md 記來源與日期。
//
// 用法：
//   node tools/gamedev/kenney.mjs <zip 檔｜OpenGameArt 網址｜代號> [--dest 資料夾] [--only "Models/GLB format"] [--list]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const UA = 'ai-studio-gamedev-kit/1.0 (internal game-asset importer for CC0 packs)';

async function fetchZip(src) {
  const page = /^https?:/.test(src) ? src : `https://opengameart.org/content/${src}`;
  if (!/opengameart\.org\/content\//.test(page)) throw new Error('網址只收 OpenGameArt 的素材頁；kenney.nl 請在瀏覽器按 Download 後把 zip 路徑給我');
  const html = await (await fetch(page, { headers: { 'user-agent': UA } })).text();
  if (!/CC0/.test(html)) throw new Error(`這頁沒標 CC0，不收：${page}`);
  const zips = [...new Set(html.match(/https:\/\/opengameart\.org\/sites\/default\/files\/[^"'<>\s]+\.zip/g) || [])];
  if (!zips.length) throw new Error(`這頁找不到 zip 下載：${page}`);
  const url = zips.find((z) => /kenney/i.test(z)) || zips[0];
  const r = await fetch(url, { headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error(`下載失敗 ${r.status}：${url}`);
  const file = path.join(os.tmpdir(), `kenney-${process.pid}-${path.basename(url)}`);
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  return { file, url, page };
}

function unzip(zip, dir) {
  fs.mkdirSync(dir, { recursive: true });
  let r = spawnSync('unzip', ['-oq', zip, '-d', dir], { encoding: 'utf8' });
  if (r.error) r = spawnSync('tar', ['-xf', zip, '-C', dir], { encoding: 'utf8' }); // Windows 10 以上內建 tar 能解 zip
  if (r.status !== 0) throw new Error(`解壓縮失敗：${(r.stderr || r.error?.message || '').slice(0, 300)}`);
}

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

/** 匯入一個素材包。回傳 { dir, files, pack, source }。 */
export async function importPack(src, { dest = '.', only = '', list = false } = {}) {
  const local = fs.existsSync(src);
  const got = local ? { file: path.resolve(src), url: '', page: '' } : await fetchZip(src);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kenney-x-'));
  try {
    unzip(got.file, tmp);
    const all = walk(tmp).map((f) => path.relative(tmp, f).split(path.sep).join('/'));
    if (list) return { files: all, pack: path.basename(got.file, '.zip') };
    const lic = all.find((f) => /license\.txt$/i.test(f));
    const licText = lic ? fs.readFileSync(path.join(tmp, lic), 'utf8') : '';
    if (!/CC0|Creative Commons Zero/i.test(licText)) throw new Error('壓縮檔裡的 License.txt 沒寫 CC0，不收（工作室只收 CC0／MIT 等授權清楚的素材）');
    const pack = (licText.match(/^\s*(.+?)\s*\(([\d.]+)\)\s*$/m) || [])[1]?.trim() || path.basename(got.file, '.zip').replace(/^kenney[-_]?/i, '');
    const slug = pack.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const dir = path.resolve(dest, slug);
    const keep = all.filter((f) => !only || only.split(',').some((o) => f.startsWith(o.trim())) || f === lic);
    for (const f of keep) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.copyFileSync(path.join(tmp, f), path.join(dir, f)); }
    fs.writeFileSync(path.join(dir, 'SOURCE.md'), [
      `# ${pack}（Kenney）`, '',
      `- 作者：Kenney（www.kenney.nl）`,
      `- 來源：${got.page || '本機 zip：' + path.basename(got.file)}${got.url ? `（${got.url}）` : ''}`,
      '- 授權：CC0 1.0（見同資料夾 License.txt；商用免費、不必署名，願意的話可寫感謝 Kenney）',
      `- 匯入日期：${new Date().toISOString().slice(0, 10)}（tools/gamedev/kenney.mjs）`,
      `- 收進來的：${only || '整包'}（${keep.length} 個檔）`, '',
    ].join('\n'));
    return { dir, files: keep, pack, source: got.page || got.file };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
    if (!local) fs.rmSync(got.file, { force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flags = {}, pos = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--list') flags.list = true; else if (args[i].startsWith('--')) flags[args[i].slice(2)] = args[++i]; else pos.push(args[i]);
  }
  if (!pos[0]) { console.log('用法：kenney.mjs <zip｜OpenGameArt 網址｜代號> [--dest 資料夾] [--only "Models/GLB format"] [--list]'); process.exit(0); }
  try {
    const r = await importPack(pos[0], flags);
    if (flags.list) console.log(r.files.join('\n'));
    else console.log(`${r.pack}（CC0）→ ${r.dir}：${r.files.length} 個檔`);
  } catch (e) { console.error(`✗ ${e.message}`); process.exitCode = 1; }
}
