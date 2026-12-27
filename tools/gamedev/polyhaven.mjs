#!/usr/bin/env node
// Poly Haven 素材下載（材質貼圖、HDRI 天空、3D 模型），全部 CC0：商用免費、不必署名。
// 走官方 API（https://api.polyhaven.com，不需金鑰）；官方要求帶可辨識的 User-Agent，所以這裡固定送工具名稱。
// 每次下載都比對 md5，並在目的資料夾寫 SOURCE.md（來源網址、作者、授權），方便日後查證。
//
// 用法：
//   node tools/gamedev/polyhaven.mjs search <關鍵字> [--type textures|hdris|models]
//   node tools/gamedev/polyhaven.mjs get <slug> [--res 1k] [--dest 資料夾] [--maps diff,nor_gl,rough,ao]
//   例：get aerial_grass_rock --res 1k --dest projects/x/assets/polyhaven
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const API = 'https://api.polyhaven.com';
const UA = 'ai-studio-gamedev-kit/1.0 (internal game-asset fetcher; downloads CC0 assets via the public API)';
const MAP_KEYS = { diff: 'Diffuse', nor_gl: 'nor_gl', nor_dx: 'nor_dx', rough: 'Rough', ao: 'AO', arm: 'arm', disp: 'Displacement', metal: 'Metal' };

async function getJSON(url) {
  const r = await fetch(url, { headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error(`Poly Haven API ${r.status}：${url}`);
  return r.json();
}

async function download(url, file, md5) {
  const r = await fetch(url, { headers: { 'user-agent': UA } });
  if (!r.ok) throw new Error(`下載失敗 ${r.status}：${url}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (md5 && crypto.createHash('md5').update(buf).digest('hex') !== md5) throw new Error(`md5 不符（檔案可能損壞）：${url}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  return buf.length;
}

/** 依關鍵字找素材（比對 id、名稱、標籤、分類），依下載數排序。 */
export async function search(word, type = 'all') {
  const all = await getJSON(`${API}/assets?t=${type}`);
  const w = String(word).toLowerCase();
  return Object.entries(all)
    .filter(([id, v]) => [id, v.name, ...(v.tags || []), ...(v.categories || [])].join(' ').toLowerCase().includes(w))
    .sort((a, b) => (b[1].download_count || 0) - (a[1].download_count || 0))
    .map(([id, v]) => ({ id, name: v.name, type: ['hdris', 'textures', 'models'][v.type], downloads: v.download_count || 0, authors: Object.keys(v.authors || {}) }));
}

/** 下載一個素材到 dest/<slug>/。回傳 { dir, files:[{file,bytes}], info }。 */
export async function get(slug, { res = '1k', dest = '.', maps = 'diff,nor_gl,rough,ao' } = {}) {
  const info = await getJSON(`${API}/info/${slug}`);
  const files = await getJSON(`${API}/files/${slug}`);
  const dir = path.resolve(dest, slug);
  const out = [];
  const type = ['hdris', 'textures', 'models'][info.type];
  const pick = (node) => { if (!node?.[res]) throw new Error(`${slug} 沒有 ${res} 解析度，可用：${Object.keys(node || {}).join('、')}`); return node[res]; };
  if (type === 'textures') {
    for (const m of String(maps).split(',')) {
      const key = MAP_KEYS[m.trim()] || m.trim();
      if (!files[key]) continue;
      const f = pick(files[key]).jpg || pick(files[key]).png;
      const file = path.join(dir, path.basename(f.url));
      out.push({ file, bytes: await download(f.url, file, f.md5) });
    }
  } else if (type === 'hdris') {
    const f = pick(files.hdri).hdr || pick(files.hdri).exr;
    const file = path.join(dir, path.basename(f.url));
    out.push({ file, bytes: await download(f.url, file, f.md5) });
  } else {
    const g = pick(files.gltf).gltf;
    const file = path.join(dir, path.basename(g.url));
    out.push({ file, bytes: await download(g.url, file, g.md5) });
    for (const [rel, inc] of Object.entries(g.include || {})) {
      const f2 = path.join(dir, rel);
      out.push({ file: f2, bytes: await download(inc.url, f2, inc.md5) });
    }
  }
  if (!out.length) throw new Error(`${slug} 沒有下載到任何檔案（maps=${maps}）`);
  fs.writeFileSync(path.join(dir, 'SOURCE.md'), [
    `# ${info.name}（Poly Haven）`, '',
    `- 網址：https://polyhaven.com/a/${slug}`,
    `- 類型：${type}；解析度：${res}`,
    `- 作者：${Object.keys(info.authors || {}).join('、')}`,
    '- 授權：CC0 1.0（公有領域，商用免費、不必署名）https://polyhaven.com/license',
    `- 下載日期：${new Date().toISOString().slice(0, 10)}（tools/gamedev/polyhaven.mjs，已比對 md5）`,
    `- 檔案：${out.map((x) => path.basename(x.file)).join('、')}`, '',
  ].join('\n'));
  return { dir, files: out, info: { name: info.name, type, authors: Object.keys(info.authors || {}) } };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flags = {}, pos = [];
  for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (flags[args[i].slice(2)] = args[++i]) : pos.push(args[i]);
  const [cmd, arg] = pos;
  try {
    if (cmd === 'search' && arg) {
      const r = await search(arg, flags.type || 'all');
      console.log(r.slice(0, Number(flags.limit || 15)).map((x) => `${x.id.padEnd(32)} ${x.type.padEnd(9)} ${x.name}（下載 ${x.downloads}）`).join('\n') || '找不到');
    } else if (cmd === 'get' && arg) {
      const r = await get(arg, flags);
      console.log(`${r.info.name}（${r.info.type}，CC0）→ ${r.dir}\n` + r.files.map((f) => `  ${path.basename(f.file)}  ${Math.round(f.bytes / 1024)} KB`).join('\n'));
    } else {
      console.log('用法：polyhaven.mjs search <關鍵字> [--type textures|hdris|models]\n      polyhaven.mjs get <slug> [--res 1k] [--dest 資料夾] [--maps diff,nor_gl,rough,ao]');
      process.exitCode = cmd ? 1 : 0;
    }
  } catch (e) { console.error(`✗ ${e.message}`); process.exitCode = 1; }
}
