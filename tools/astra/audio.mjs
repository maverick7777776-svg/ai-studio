import { chromium } from 'playwright-core';
import { writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const output = process.env.OFFICE_EVIDENCE || 'projects/astra63/evidence';
await mkdir(output, { recursive: true });
const base = process.env.OFFICE_ORIGIN || 'http://127.0.0.1:4321';
assert.match(base, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium' });
try {
  const p = await browser.newPage();
  await p.goto(base + '/yuyu-office/astra/books.json');
  const { rows, pcm, stress } = await p.evaluate(async () => {
    const { mixer, voices } = await import('/yuyu-office/astra/sound.js');
    const rows = [],
      pcm = [],
      rate = 16000;
    const make = (seconds) => {
      let seed = 63;
      const ctx = new OfflineAudioContext(2, Math.round(rate * seconds), rate),
        bus = mixer(ctx, () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
      return { ctx, bus };
    };
    async function probe(f, id, x = 0, wall = false, mode = '一般') {
      const { ctx, bus } = make(voices[id][1] + 0.3);
      bus.room(f);
      bus.configure({ mode });
      const cue = bus.play(id, x, 0, wall, 0.06),
        buf = await ctx.startRendering();
      const stats = [0, 1].map((k) => {
        const channel = buf.getChannelData(k);
        return {
          rms: Math.sqrt(channel.reduce((s, n) => s + n * n, 0) / channel.length),
          peak: channel.reduce((s, n) => Math.max(s, Math.abs(n)), 0)
        };
      });
      rows.push({ f, id, x, wall, mode, cue, stats });
      if (f === 3 && !x && !wall && mode === '一般')
        for (let i = 0; i < Math.min(buf.length, rate * 0.64); i++)
          pcm.push(Math.round(32767 * (buf.getChannelData(0)[i] + buf.getChannelData(1)[i]) * 0.5));
      return stats;
    }
    for (let i = 1; i <= 8; i++) {
      for (const id of Object.keys(voices)) await probe(i, id);
      for (const args of [
        [8, false],
        [-8, false],
        [0, true],
        [0, 0.72],
        [0, 0.48],
        [0, 0.8],
        [0, false, '放鬆'],
        [0, false, '專注'],
        [0, false, '靜音']
      ])
        await probe(i, 'page', ...args);
    }
    const { ctx, bus } = make(1);
    for (let i = 0; i < 40; i++) bus.play('metal');
    const before = bus.size(),
      priority = !!bus.play('finish');
    const buf = await ctx.startRendering(),
      peak = buf.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    return { rows, pcm, stress: { before, priority, peak } };
  });
  for (const r of rows) {
    const [l, t] = r.stats;
    if (r.mode === '靜音') {
      assert.equal(l.peak, 0);
      continue;
    }
    assert.ok(l.rms > 0 && l.peak < 0.9);
    if (r.x > 0) assert.ok(l.rms < t.rms);
    if (r.x < 0) assert.ok(t.rms < l.rms);
    if (r.wall || r.x) assert.ok(Math.max(t.rms, l.rms) < rows.find((a) => a.f === r.f && a.id === r.id).stats[0].rms);
  }
  assert.equal(stress.before, 12);
  assert.ok(stress.priority && stress.peak < 0.95);
  const wave = Buffer.alloc(44 + pcm.length * 2);
  wave.write('RIFF');
  wave.writeUInt32LE(wave.length - 8, 4);
  wave.write('WAVEfmt ', 8);
  wave.writeUInt32LE(16, 16);
  wave.writeUInt16LE(1, 20);
  wave.writeUInt16LE(1, 22);
  wave.writeUInt32LE(16000, 24);
  wave.writeUInt32LE(32000, 28);
  wave.writeUInt16LE(2, 32);
  wave.writeUInt16LE(16, 34);
  wave.write('data', 36);
  wave.writeUInt32LE(wave.length - 44, 40);
  pcm.forEach((n, i) => wave.writeInt16LE(n, 44 + i * 2));
  console.log(rows.length, stress);
  await writeFile(output + '/audio.json', JSON.stringify({ rows, stress }, null, 2) + '\n');
  await writeFile(output + '/review.wav', wave);
} finally {
  await browser.close();
}
