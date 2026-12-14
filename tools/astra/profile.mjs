import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base = process.env.OFFICE_ORIGIN || 'http://127.0.0.1:4321';
assert.match(base, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
const output = process.env.OFFICE_EVIDENCE || 'projects/astra63/evidence';
await mkdir(output, { recursive: true });
const tag = process.argv[2] || 'final';
assert.match(tag, /^[a-zA-Z0-9_-]+$/);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader']
});
const page = await browser.newPage({ viewport: { width: 1280, height: 840 }, locale: 'zh-TW' });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
try {
  await page.goto(base + '/yuyu-office/astra/index.html?metrics');
  await page.waitForFunction(() => !!window.officeMetrics);
  const env = await page.evaluate(() => {
    const gl = document.querySelector('#world').getContext('webgl2'),
      ex = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      load: performance.now(),
      renderer: gl.getParameter(ex ? ex.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
      ua: navigator.userAgent,
      viewport: [innerWidth, innerHeight],
      resolution: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      dpr: devicePixelRatio
    };
  });
  const results = [];
  const click = (q) => page.locator(q).first().click();
  for (const [n, k, name] of [
    [6, 23, 'coach'],
    [3, 7, 'library'],
    [8, 2, 'boss'],
    [2, 1, 'markets'],
    [4, 4, 'meeting'],
    [4, 3, 'board'],
    [6, 1, 'training'],
    [8, 0, 'portrait'],
    ...[0, 1, 2, 3].map((i) => [3, 7, 'weather' + i])
  ]) {
    await click('#map');
    await page
      .locator('#levels button')
      .nth(n - 1)
      .click();
    if (n === 6) await click('#skip');
    const extra = ['meeting', 'board', 'training', 'portrait'].includes(name) || name.startsWith('weather');
    if (name.startsWith('weather')) {
      await click('#hud');
      await page.selectOption('#season', { index: Number(name.at(-1)) });
      await page.selectOption('#speed', { index: 0 });
      await page.locator('#hour').fill(String([6, 12, 18, 23][Number(name.at(-1))]));
      // Exclude the debug layout from measurement without reverting the selected climate.
      await page.addStyleTag({ content: 'body.debug{padding:0!important}#architect{visibility:hidden}' });
      await page.evaluate(() => dispatchEvent(new Event('resize')));
    }
    if (name === 'meeting' || name === 'board') {
      await page.getByRole('button', { name: '召集會議' }).click();
      if (name === 'meeting') await click('#call');
      await click('#chart');
      await click('#action');
      await click('#hall');
      if (name === 'meeting') await page.waitForTimeout(15500);
    }
    if (name === 'portrait') {
      await click('#hud');
      await page.selectOption('#lens', { index: 4 });
      await click('#goLens');
      await page.addStyleTag({ content: 'body.debug{padding:0!important}#architect{visibility:hidden}' });
      await page.evaluate(() => dispatchEvent(new Event('resize')));
    } else if (name === 'training') {
      await page.getByRole('button', { name: '教練課程', exact: true }).click();
      await click('#begin');
      await click('#three');
    } else {
      await click('#map');
      await page.selectOption('#inspect', { index: k });
    }
    for (const moving of extra ? [false] : [false, true]) {
      if (moving) {
        await click('#view');
        await click('#view');
      }
      await page.waitForTimeout(800);
      if (moving) await page.keyboard.down('d');
      if (name === 'board') {
        await page.getByRole('button', { name: '決策白板', exact: true }).click();
        await page.locator('#board').evaluate((el) => el.scrollIntoView({ block: 'center' }));
        const b = await page.locator('#board').boundingBox();
        await page.mouse.move(b.x + 10, b.y + 60);
        await page.mouse.down();
      }
      const data = await page.evaluate(
        async ({ moving, name }) => {
          const board = document.querySelector('#board');
          const read = () => {
            const m = window.officeMetrics();
            if (name === 'board') return { ...m, actorFrames: 0, calls: 0, triangles: 0 };
            const r = document.querySelector('#rig');
            return r
              ? { ...m, actorFrames: +r.dataset.frames, calls: +r.dataset.calls, triangles: +r.dataset.triangles }
              : m;
          };
          let n = 0;

          const frame = () => new Promise((r) => requestAnimationFrame(() => r(performance.now())));
          const start = await frame(),
            a = read(),
            d = [];
          let prev = start;
          while (prev - start < (moving ? 2000 : 3000)) {
            if (board) {
              const box = board.getBoundingClientRect();
              board.dispatchEvent(
                new PointerEvent('pointermove', {
                  pointerId: 1,
                  clientX: box.x + 10 + (n % 250),
                  clientY: box.y + 83 + 17 * Math.sin(n / 10)
                })
              );
              n++;
            }
            const now = await frame();
            d.push(now - prev);
            prev = now;
          }
          if (board) {
            const pixels = board.getContext('2d').getImageData(0, 0, 684, 312).data;
            let drawn = 0;
            for (let i = 0; i < pixels.length; i += 4) if (pixels[i] === 148 && pixels[i + 1] === 255) drawn++;
            if (drawn < 8) throw Error('no board ink');
          }
          const b = read(),
            sorted = [...d].sort((x, y) => x - y),
            pct = (p) => sorted[Math.ceil(p * sorted.length) - 1];
          return {
            quality: b.quality, pixels: b.pixels, shadows: b.shadows,
            fps: ((board ? n : b.actorFrames - a.actorFrames) * 1000) / (prev - start),
            mean: (prev - start) / d.length,
            mainThreadMs:
              b.costs.samples > a.costs.samples
                ? Object.fromEntries(
                    ['simulation', 'webgl', 'overlay'].map((k) => [
                      k,
                      (b.costs[k] - a.costs[k]) / (b.costs.samples - a.costs.samples)
                    ])
                  )
                : null,
            p95: pct(0.95),
            p99: pct(0.99),
            frames: board ? n : b.actorFrames - a.actorFrames,
            rebuilds: b.roomFrames - a.roomFrames,
            clippedInstances: b.culled,
            calls: b.calls,
            staticCalls: b.staticCalls,
            triangles: b.triangles,
            staticTriangles: b.staticTriangles,
            materials: b.materials,
            textures: b.textures,
            geometries: b.geometries,
            heap: performance.memory?.usedJSHeapSize,
            from: a.player,
            to: b.player,
            samples: d.map((x) => +x.toFixed(2))
          };
        },
        { moving, name }
      );
      if (moving) await page.keyboard.up('d');
      if (name === 'board') await page.mouse.up();
      assert.ok(data.frames > 0 && (!moving || data.to.x - data.from.x > 1));
      await page.screenshot({
        path: output + '/' + tag + '-' + name + (moving ? '-travel' : '') + '.jpg',
        type: 'jpeg',
        quality: 88
      });
      results.push({ n, name, moving, ...data });
      console.log(n, moving, data.fps.toFixed(1), data.p95.toFixed(1), data.rebuilds);
    }
    if (name === 'training' || name === 'board') await click('#close');
    if (name.startsWith('weather') || name === 'portrait') await page.reload();
  }
  assert.deepEqual(errors, []);
  await writeFile(output + '/' + tag + '.json', JSON.stringify({ env, results }, null, 2) + '\n');
} finally {
  await browser.close();
}
