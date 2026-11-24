// 把掌杓人的菜譜簿與當季食材曆匯出給 3D 辦公大樓用（9F 廚房每天排菜單、算採購單）
// 用法：node tools/realism/kitchen-data.mjs   → 寫出 dashboard/realism/kitchen-data.js
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = join(root, 'memory/works/chef/recipes');
const recipes = readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  return { id: r.id, name: r.name, kind: r.kind, servings: r.servings, ingredients: (r.ingredients || []).map(i => ({ name: i.name, grams: i.grams })) };
});
const seasonal = Object.fromEntries(Object.entries(JSON.parse(readFileSync(join(root, 'memory/works/chef/pantry/seasonal.json'), 'utf8')).items || {}).map(([k, v]) => [k, v.months]));
const out = `/* 自動產生：node tools/realism/kitchen-data.mjs（來源 memory/works/chef/），不要手改 */\nwindow.KITCHEN_DATA = ${JSON.stringify({ recipes, seasonal })};\n`;
writeFileSync(join(root, 'dashboard/realism/kitchen-data.js'), out);
console.log(`菜譜 ${recipes.length} 道、當季食材 ${Object.keys(seasonal).length} 樣 → dashboard/realism/kitchen-data.js`);
