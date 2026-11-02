#!/usr/bin/env node
// 掃描 dashboard/audio/source/*.mp3，產生 dashboard/audio/playlist.js 給 3D 辦公大樓讀。
// 檔名格式：時段-季節-曲名.mp3（時段 morning/afternoon/evening/night；季節 spring/summer/autumn/winter/all）
import { readdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = join(dirname(fileURLToPath(import.meta.url)), '../../dashboard/audio');
const ok = /^(morning|afternoon|evening|night)-(spring|summer|autumn|winter|all)-.+\.mp3$/;
const files = readdirSync(join(dir, 'source')).filter(f => ok.test(f)).sort();
// 各曲響度（source/loudness.json，用 ffmpeg ebur128 量的 LUFS）→ 播放音量倍率，讓每首聽起來一樣大聲
const lpath = join(dir, 'source', 'loudness.json'), loud = existsSync(lpath) ? JSON.parse(readFileSync(lpath, 'utf8')) : {};
const TARGET = -21;
const list = files.map(f => ({ f, g: loud[f] ? +Math.min(1, 10 ** ((TARGET - loud[f].lufs) / 20)).toFixed(3) : 0.6 }));
writeFileSync(join(dir, 'playlist.js'), `// 由 tools/music/playlist.mjs 產生，不要手改\nwindow.OFFICE_PLAYLIST = ${JSON.stringify(list)};\n`);
console.log(`${files.length} 首寫入 dashboard/audio/playlist.js`);
