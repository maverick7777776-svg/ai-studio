// 把 3D 世界打包成線上預覽可收的檔案：.glb/.hdr 改成 base64 包進 .js
// 用法：node tools/world/pack-artifact.mjs <輸出資料夾>
import fs from 'node:fs'; import path from 'node:path';
const D = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../dashboard');
const out = path.resolve(process.argv[2] || 'world-pack');
fs.rmSync(out, { recursive: true, force: true });
const cp = (rel, data) => { const f = path.join(out, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); data == null ? fs.copyFileSync(path.join(D, rel), f) : fs.writeFileSync(f, data); };
const walk = d => fs.readdirSync(path.join(D, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
let html = fs.readFileSync(path.join(D, 'world.html'), 'utf8');
html = html.replace('<script src="world/world.js">', '<script>window.__PACKED=1</script>\n<script src="world/world.js">')
  .replace(/<a class="btn" href="estate.html">畫冊版<\/a><a class="btn" href="index.html">看板<\/a>/, '');
cp('world.html', html);
const EXTRA = ['world/world.js', 'roster.js', 'talk.js', 'world/data/minds.js', 'audio/playlist.js', 'data/trading-room.js', 'trading-room.html', 'trading-room.js', 'trading-room-3d.js', 'vendor/three.min.js', 'office/ui/office-ui.css'];   // 漂價廳可以直接打開完整操盤室
EXTRA.forEach(f => cp(f));
const files = [];
for (const f of [...walk('world/assets'), ...walk('estate/p'), ...walk('audio/source').filter(f => f.endsWith('.mp3'))]) {
  if (/\.(glb|hdr)$/.test(f) || /people[\\/]clips_\w\.(bin|json)$/.test(f)) {
    const b64 = fs.readFileSync(path.join(D, f)).toString('base64');
    cp(f + '.js', `__pk(${JSON.stringify(f.split(path.sep).join('/'))},"${b64}")`); files.push(f + '.js');
  } else { cp(f); files.push(f); }
}
files.push(...EXTRA);
fs.writeFileSync(path.join(out, 'files.json'), JSON.stringify(files));
console.log(files.length, 'files →', out);
