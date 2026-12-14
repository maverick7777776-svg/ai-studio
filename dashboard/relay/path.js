import { specs, sites, zones } from './model.js';
const names = {
  '1F': '迎帆人 · 秘書派工',
  '2F': '四方會議與白板',
  '3F': '量化證據桌',
  '5F': '互動視覺工坊',
  '6F': '治理監控與角色',
  '7F': '訓練計分',
  '8F': '覆核與備份',
  '9F': '配餐與回訪'
};
export const floors = ['B2', 'B1', '1F', 'E', '2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', 'RF'];
export const lift = { x: 5, y: 7 };
export function stations(z) {
  const list = [];
  if (names[z]) list.push({ zone: z, name: names[z] });
  if (z === '3F') list.push({ wall: true, name: '數據播報牆' });
  specs.forEach(([area, title], i) => {
    if (area === z) list.push({ ep: i + 1, name: String(i + 1).padStart(2, '0') + ' ' + title });
  });
  sites.forEach(([area, title], i) => {
    if (area === z) list.push({ site: i, name: title });
  });
  return list.map((v, i) => ({ ...v, x: 5 + [0, -3, 3, -3, 3][i], y: i < 3 ? 1 : 5, area: zones[z] }));
}
export const near = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
export function clear(list, x, y) {
  return (
    Number.isInteger(x) &&
    Number.isInteger(y) &&
    x >= 0 &&
    x <= 10 &&
    y >= 0 &&
    y <= 7 &&
    !list.some((p) => p.y === y && Math.abs(p.x - x) <= 1)
  );
}
export function path(list, a, b) {
  if (!clear(list, a.x, a.y) || !clear(list, b.x, b.y)) return null;
  const q = [{ ...a, steps: [] }],
    seen = new Set();
  for (const { x, y, steps } of q) {
    if (x === b.x && y === b.y) return steps;
    if (seen.has(x + ',' + y)) continue;
    seen.add(x + ',' + y);
    for (const [dx, dy] of [
      [0, -1],
      [1, 0],
      [-1, 0],
      [0, 1]
    ]) {
      const p = { x: x + dx, y: y + dy };
      if (clear(list, p.x, p.y)) q.push({ ...p, steps: steps.concat(p) });
    }
  }
  return null;
}
