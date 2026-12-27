#!/usr/bin/env node
// 遊戲音效產生器（Bfxr／sfxr 同一套合成法）：一行指令就出 16-bit WAV，可重現（同一個 seed 每次一樣）。
// 引擎：vendor/jsfxr（sfxr 的 JavaScript 版，Unlicense 公有領域）。Bfxr 是 sfxr 的擴充版；
// 要手動微調就到 https://www.bfxr.net/ 或 https://sfxr.me/ 調好再匯出 WAV，或把 sfxr.me 的分享碼丟給這支。
//
// 用法：
//   node tools/gamedev/sfx.mjs <預設|分享碼|參數.json> <輸出.wav> [--seed 7] [--vol 0.5] [--variants 3]
//   預設：pickupCoin（撿金幣）laserShoot（射擊）explosion（爆炸）powerUp（升級）hitHurt（受傷）
//         jump（跳）blipSelect（選單）synth（合成音）tone（純音）click（點擊）random（隨機）
//   --variants N：同一預設出 N 個變化版（xxx-1.wav、xxx-2.wav…），挑最好聽的用。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { sfxr, SoundEffect } = require(path.join(ROOT, 'vendor', 'jsfxr', 'sfxr.js'));

export const PRESETS = {
  pickupCoin: '撿金幣／拾取', laserShoot: '射擊', explosion: '爆炸', powerUp: '升級／獲得能力', hitHurt: '受傷／被打',
  jump: '跳躍', blipSelect: '選單選擇', synth: '合成音', tone: '純音', click: '點擊', random: '隨機',
};

// 可重現的亂數（mulberry32）：sfxr 預設是用 Math.random 抽參數，這裡換成有 seed 的版本。
function seeded(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function withRandom(seed, fn) {
  const orig = Math.random; Math.random = seeded(seed);
  try { return fn(); } finally { Math.random = orig; }
}

function wav16(samples, rate) {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return buf;
}

/** 產生一個音效。spec：預設名、sfxr.me 分享碼（b58）、或 JSON 參數物件。回傳 { file, seconds, peak, clipped, params }。 */
export function makeSfx(spec, out, { seed = 1, vol = 0.5 } = {}) {
  const params = withRandom(seed, () => {
    if (typeof spec === 'object') return { ...spec };
    if (PRESETS[spec]) return sfxr.generate(spec, { sound_vol: vol, sample_rate: 44100, sample_size: 16 });
    if (fs.existsSync(spec)) return JSON.parse(fs.readFileSync(spec, 'utf8'));
    let d; try { d = sfxr.b58decode(spec); } catch { d = null; }
    if (!d || !(d.wave_type >= 0 && d.wave_type <= 3) || Object.values(d).some((v) => Number.isNaN(v))) throw new Error(`看不懂「${spec}」：要是預設名（${Object.keys(PRESETS).join('、')}）、sfxr.me 分享碼或參數 JSON 檔`);
    return d;
  });
  params.sample_rate = 44100; params.sample_size = 16; if (params.sound_vol == null) params.sound_vol = vol;
  const { normalized, clipped } = withRandom(seed ^ 0x5bd1e995, () => new SoundEffect(params).getRawBuffer());
  // 峰值調到 -1 dBFS，讓每個音效音量一致
  let peak = 0; for (const s of normalized) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.891 / peak : 1;
  const samples = Float32Array.from(normalized, (s) => s * gain);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, wav16(samples, 44100));
  return { file: out, seconds: +(samples.length / 44100).toFixed(2), peak: +peak.toFixed(3), clipped, params };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flags = {}, pos = [];
  for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (flags[args[i].slice(2)] = args[++i]) : pos.push(args[i]);
  const [spec, out] = pos;
  if (!spec || !out) {
    console.log('用法：node tools/gamedev/sfx.mjs <預設|分享碼|參數.json> <輸出.wav> [--seed 7] [--variants 3]\n預設：\n' + Object.entries(PRESETS).map(([k, v]) => `  ${k.padEnd(12)} ${v}`).join('\n'));
    process.exit(spec ? 1 : 0);
  }
  const n = Number(flags.variants || 1), seed = Number(flags.seed || 1);
  for (let i = 0; i < n; i++) {
    const file = n > 1 ? out.replace(/\.wav$/i, `-${i + 1}.wav`) : out;
    const r = makeSfx(spec, file, { seed: seed + i, vol: Number(flags.vol || 0.5) });
    fs.writeFileSync(file.replace(/\.wav$/i, '.sfxr.json'), JSON.stringify(r.params, null, 1));
    console.log(`${file}：${r.seconds} 秒（seed ${seed + i}；參數存在 ${path.basename(file.replace(/\.wav$/i, '.sfxr.json'))}，可貼回 sfxr.me 微調）`);
  }
}
