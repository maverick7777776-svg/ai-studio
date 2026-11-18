/* 真人角色：微軟 Rocketbox（MIT 授權）29 位成人，有臉、膚色、頭髮、衣服；動作是真人動作捕捉。
 * 動作檔是量化過的二進位（四元數 ×32767、位置 ×10 公分），這裡解回 three.js 的 AnimationClip。
 */
import * as THREE from 'three';
import { A, PACKED, loadBytes, loadModel } from './kit.js';

export const FEMALE = ['Female_Adult_01', 'Female_Adult_02', 'Female_Adult_03', 'Female_Adult_04', 'Female_Adult_05', 'Female_Adult_07', 'Female_Adult_08', 'Female_Adult_09', 'Female_Adult_11', 'Female_Adult_12', 'Female_Adult_13', 'Female_Adult_14', 'Female_Adult_15'];
export const MALE = ['Male_Adult_02', 'Male_Adult_03', 'Male_Adult_04', 'Male_Adult_05', 'Male_Adult_06', 'Male_Adult_07', 'Male_Adult_08', 'Male_Adult_09', 'Male_Adult_10', 'Male_Adult_11', 'Male_Adult_12', 'Male_Adult_13', 'Male_Adult_14', 'Male_Adult_16', 'Male_Adult_17', 'Male_Adult_20'];
/* 依立繪性別分配 */
export const WOMEN = new Set(['analyst', 'artist', 'copywriter', 'devops', 'fin-chart', 'fin-chief', 'fin-model', 'fin-news', 'gatekeeper', 'inventory', 'legal', 'manager', 'secretary', 'support', 'ux']);

export function assign(roster) {
  let f = 0, m = 0; const out = {};
  for (const r of roster) out[r.id] = WOMEN.has(r.id) ? { g: 'f', name: FEMALE[f++ % FEMALE.length] } : { g: 'm', name: MALE[m++ % MALE.length] };
  return out;
}

async function bytes(url) {
  if (PACKED) return loadBytes(url);
  const r = await fetch(url); if (!r.ok) throw new Error(url); return r.arrayBuffer();
}
const clipCache = {};
export function loadClips(g) {
  if (!clipCache[g]) clipCache[g] = (async () => {
    const base = A + 'models/people/clips_' + g;
    const [meta, buf] = await Promise.all([bytes(base + '.json').then(b => JSON.parse(new TextDecoder().decode(b))), bytes(base + '.bin')]);
    const all = new Int16Array(buf), fps = meta.fps, out = {};
    for (const [key, c] of Object.entries(meta.clips)) {
      const times = new Float32Array(c.n); for (let i = 0; i < c.n; i++) times[i] = Math.min(c.d, i / fps);
      const tracks = c.tr.map(([name, sz, off]) => {
        const pos = name.endsWith('.position'), q = pos ? 10 : 32767, v = new Float32Array(c.n * sz);
        for (let i = 0; i < v.length; i++) v[i] = all[off + i] / q;
        return pos ? new THREE.VectorKeyframeTrack(name, times, v) : new THREE.QuaternionKeyframeTrack(name, times, v);
      });
      out[key] = new THREE.AnimationClip(key, c.d, tracks);
    }
    return out;
  })();
  return clipCache[g];
}
export const loadAvatar = name => loadModel('people/' + name);
