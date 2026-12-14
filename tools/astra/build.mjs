import { mkdir, copyFile, readFile } from 'node:fs/promises';
import { residents } from '../../dashboard/yuyu-office/astra/residents.js';
const folder = 'dashboard/vendor/astra';
await mkdir(folder, { recursive: true });
for (const file of ['three.module.min.js', 'three.core.min.js'])
  await copyFile('node_modules/three/' + ('build/' + file), folder + '/' + file);
await copyFile('node_modules/three/LICENSE', folder + '/LICENSE.txt');
for (const [id, name] of residents) {
  const r = JSON.parse(await readFile('roles/' + id + '.json', 'utf8'));
  if (r.id !== id || r.name !== name) throw Error('角色版本不符 ' + id);
}
console.log('已核對 100 個角色，完成 Three.js 本機資產。');
