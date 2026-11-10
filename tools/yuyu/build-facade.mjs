// 把 Quan 給的餘裕之境外觀建模（EX01 大樓外殼＋ENV01 周邊環境，OBJ）打包成 dashboard/yuyu/facade-data.js
// 讓 office3d.html 用 file:// 直接開也讀得到（不用 fetch）。用法：node tools/yuyu/build-facade.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('../../dashboard/yuyu/', import.meta.url);
const strip = s => s.split(/\r?\n/).filter(l => /^(o|usemtl|v|f) /.test(l)).map(l => l.startsWith('v ') ? l.replace(/\.(\d*?)0+(?=\s|$)/g, '.$1').replace(/\.(?=\s|$)/g, '') : l).join('\n');
const out = { exterior: strip(readFileSync(new URL('yuyu-exterior.obj', dir), 'utf8')), env: strip(readFileSync(new URL('environment.obj', dir), 'utf8')) };
writeFileSync(new URL('facade-data.js', dir), '// 由 tools/yuyu/build-facade.mjs 產生，不要手改。來源：Quan 提供的 EX01／ENV01 建模底稿（OBJ，公尺，X 東 Y 北 Z 上，原點大樓西南角）\nwindow.YUYU_OBJ = ' + JSON.stringify(out) + ';\n');
console.log('facade-data.js', out.exterior.length + out.env.length, 'bytes of OBJ');
