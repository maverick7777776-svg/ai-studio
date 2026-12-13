// Start node tools/astra/preview.mjs first. Only use the isolated demo with a fresh browser context.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { moves } from '../../dashboard/yuyu-office/astra/exercises.js';
const base = process.env.OFFICE_ORIGIN || 'http://127.0.0.1:4321',
  out = process.env.OFFICE_EVIDENCE || 'projects/astra63/evidence';
assert.match(base, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader']
});
const p = await browser.newPage({ viewport: { width: 1280, height: 840 }, locale: 'zh-TW' });
const errors = [];
p.on('pageerror', (e) => {
  console.error(e);
  errors.push(e.message);
});
p.on('console', (m) => {
  if (m.type() === 'error') {
    console.error(m.text());
    errors.push(m.text());
  }
});
const click = (selector) => p.locator(selector).first().click({ timeout: 15000 });
const button = (text) => p.getByRole('button', { name: text, exact: true }).first().click({ timeout: 15000 });
const shot = async (name) => {
  await p.screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 84 });
  console.log(name);
};
async function expose(id) {
  const canvas = p.locator(id);
  const result = await canvas.evaluate(async (el) => {
    const d = el.closest('dialog');
    d.scrollTop += el.getBoundingClientRect().top - d.getBoundingClientRect().top - 96;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const { top, left, right, bottom } = el.getBoundingClientRect();
    return [top + 14, bottom - 14].every((y) =>
      [left + 14, right - 14].every((x) => document.elementFromPoint(x, y) === el)
    );
  });
  assert.ok(result, 'canvas occluded ' + id);
}
async function floor(n) {
  await click('#map');
  await p
    .locator('#levels button')
    .nth(n - 1)
    .click();
  await p.waitForFunction((n) => document.querySelector('#number').textContent === n + 'F', n);
}
const wait = (ms) => p.waitForTimeout(ms);
const visible = (id) => p.locator(id).waitFor({ state: 'visible', timeout: 10000 });
try {
  await mkdir(out, { recursive: true });
  const response = await p.request.get(base + '/api/astra/session');
  assert.equal((await response.json()).mode, 'demo');
  await p.goto(base + '/yuyu-office/astra/index.html?metrics');
  await p.waitForFunction(() => !!window.officeMetrics, {}, { timeout: 12000 });
  const first = await p.evaluate(() => ({ load: performance.now(), ...window.officeMetrics() }));
  const environment = await p.evaluate(() => {
    const gl = document.querySelector('#world').getContext('webgl2'),
      ext = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      ua: navigator.userAgent,
      renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      width: gl.drawingBufferWidth,
      height: gl.drawingBufferHeight,
      dpr: devicePixelRatio
    };
  });
  assert.equal(first.residents, 100);
  if (process.argv.includes('--rig')) {
    const report = [];
    await floor(6);
    await click('#all');
    for (const [i, m] of moves.entries()) {
      if (i) await button('器材一覽');
      await click('[data-id="' + m.id + '"]');
      if (m.id === 'swing') await p.selectOption('#experience', { index: 1 });
      await click('#begin');
      await click('[data-frame="0"]');
      await p.selectOption('#load', { index: 2 });
      await click('#three');
      await visible('#rig');
      for (const role of ['coach', 'player']) {
        if (role === 'player') {
          await click('#practice');
          await click('[data-frame="0"]');
          await click('#spin');
        }
        for (let j = 0; j < 4; j++) {
          await click('[data-frame="' + j + '"]');
          const name = (role === 'coach' ? 'rig-' : 'player-') + String(i + 1).padStart(2, '0') + '-' + j;
          await expose('#rig');
          const data = await p.locator('#rig').evaluate((el) => ({ ...el.dataset }));
          assert.equal(data.role, role);
          assert.equal(data.phase, String(j));
          assert.equal(data.hits, '0', m.name);
          assert.ok(Number(data.pairs) > 50);
          report.push({ id: m.id, name: m.name, stage: m.phases[j], load: 3, ...data, image: name + '.jpg' });
          await p.locator('#rig').screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 90 });
        }
        if (!i) await shot(role === 'coach' ? 'volume' : 'rotated');
      }
      console.log(m.name, report.at(-1).pairs);
      await click('#leave');
    }
    await writeFile(out + '/keyframes.json', JSON.stringify(report, null, 2) + '\n');
  } else if (process.argv.includes('--zones')) {
    await floor(6);
    await click('#skip');
    for (let i = 1; i <= moves.length + 5; i++) {
      await click('#map');
      await p.selectOption('#inspect', { index: i });
      await wait(260);
      await shot('zone-' + i);
    }
  } else if (process.argv.includes('--frames')) {
    await floor(6);
    await shot('coach');
    await click('#all');
    await shot('equipment');
    for (const [i, m] of moves.entries()) {
      if (i) await button('器材一覽');
      await click('[data-id="' + m.id + '"]');
      if (m.id === 'swing') await p.selectOption('#experience', { index: 1 });
      await click('#begin');
      for (let j = 0; j < 4; j++) {
        await click('[data-frame="' + j + '"]');
        const name = 'gym-' + String(i + 1).padStart(2, '0') + '-' + j;
        await expose('#lesson');
        if (!i && !j) await shot('demo');
        await p.locator('#lesson').screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 91 });
      }
      console.log(m.name);
      await click('#leave');
    }
  } else {
    await shot('floor-1');
    await click('#map');
    await shot('map');
    await click('#close');
    await click('#roster');
    assert.equal(await p.locator('[data-id]').count(), 100);
    await shot('roster');
    await button('全員合照');
    await shot('all-100');
    const group = await p.evaluate(async () => {
      const start = performance.now(),
        a = window.officeMetrics();
      await new Promise((resolve) => setTimeout(resolve, 2500));
      return {
        drawn: a.drawn,
        fps: +(((window.officeMetrics().frame - a.frame) * 1000) / (performance.now() - start)).toFixed(2)
      };
    });
    assert.equal(group.drawn, 100);
    await click('#close');
    const stats = [];
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      if (n !== 1) await floor(n);
      if (n === 6) await click('#skip');
      await wait(300);
      if (n !== 1) await shot('floor-' + n);
      stats.push(
        await p.evaluate(async (n) => {
          const t = performance.now(),
            start = window.officeMetrics().frame;
          await new Promise((resolve) => setTimeout(resolve, n === 2 ? 5000 : 1550));
          const data = window.officeMetrics();
          return { floor: n, ...data, fps: +(((data.frame - start) * 1000) / (performance.now() - t)).toFixed(2) };
        }, n)
      );
      await click('#map');
      await p.selectOption('#inspect', { index: [0, 2, 1, 3, 4, 1, 3, 1, 2][n] });
      await wait(350);
      await shot('close-' + n);
      stats.at(-1).close = await p.evaluate(async () => {
        const start = performance.now(),
          a = window.officeMetrics();
        await new Promise((resolve) => setTimeout(resolve, 2300));
        const data = window.officeMetrics();
        return {
          fps: +(((data.actorFrames - a.actorFrames) * 1000) / (performance.now() - start)).toFixed(2),
          cameraUpdates: data.roomFrames - a.roomFrames,
          calls: data.calls,
          triangles: data.triangles,
          materials: data.materials,
          textures: data.textures,
          staticCalls: data.staticCalls,
          staticTriangles: data.staticTriangles
        };
      });
      assert.equal(stats.at(-1).close.cameraUpdates, 0, 'fixed camera should reuse depth');
      assert.ok(stats.at(-1).close.fps > 0);
      if (n === 2 || n === 6) {
        await click('#view');
        await click('#view');
        await wait(550);
        await p.keyboard.down('a');
        try {
          stats.at(-1).walking = await p.evaluate(async () => {
            const t = performance.now(),
              a = window.officeMetrics();
            await new Promise((resolve) => setTimeout(resolve, 1550));
            const data = window.officeMetrics();
            return {
              fps: +(((data.actorFrames - a.actorFrames) * 1000) / (performance.now() - t)).toFixed(2),
              cameraUpdates: data.roomFrames - a.roomFrames,
              tracking: a.cameraX - data.cameraX,
              calls: data.calls,
              triangles: data.triangles,
              from: a.player,
              to: data.player
            };
          });
        } finally {
          await p.keyboard.up('a');
        }
        const walk = stats.at(-1).walking;
        // The cached plate can pan without rebuilding the static room.
        assert.ok(walk.tracking > 1 && walk.from.x - walk.to.x > 1, JSON.stringify(walk));
        assert.equal(await p.locator('dialog').isVisible(), false);
        await shot('walking-' + n);
        if (n === 6) {
          await p.keyboard.down('a');
          try {
            await visible('#skip');
          } finally {
            await p.keyboard.up('a');
          }
          assert.match(await p.innerText('#body'), /這裡可以練側伸活動度/);
          await shot('approach');
          await click('#skip');
        }
      }
      if (n === 3) {
        await click('#map');
        await p.selectOption('#inspect', { index: 4 });
        await wait(350);
        await shot('reading');
        await click('#map');
        await p.selectOption('#inspect', { index: 7 });
        await wait(350);
        await shot('terminal');
      }
      if (n === 8) {
        await button('與老闆交談');
        await shot('conversation');
        await button('看近照');
        await wait(400);
        await shot('boss');
        await click('#right');
        await wait(450);
        await shot('boss-side');
      }
    }
    console.log(stats);
    await writeFile(out + '/measurements.json', JSON.stringify({ environment, first, stats, group }, null, 2) + '\n');
    await floor(3);
    await button('查書');
    await p.fill('[aria-label="查書"]', '深蹲');
    await click('[data-book]');
    await shot('library');
    await button('引用至筆記');
    await click('[data-watch]');
    await p.fill('form input', '2330 AI 伺服器 研究');
    await button('提問');
    await p.waitForSelector('#chat[data-complete]');
    assert.match(await p.innerText('#chat'), /TW-SYN/);
    assert.match(await p.innerText('#chat'), /MOCK 模型/);
    await shot('financial-stream');
    await p.fill('textarea', '策略複核練習 2330');
    await shot('notes');
    await p.locator('#panel').evaluate((d) => {
      d.scrollTop = 0;
    });
    await shot('research');
    await click('#close');
    await floor(6);
    await visible('#begin');
    await click('#begin');
    await click('#practice');
    await p.waitForFunction(() => !document.querySelector('#beat').textContent.includes('準備'), null, {
      timeout: 10000
    });
    await click('#practice');
    await shot('correction');
    await p.waitForFunction(() => document.querySelector('#reps')?.textContent.includes('1 / 2'), null, {
      timeout: 17000
    });
    await click('#leave');
    await button('教練課程');
    await click('#resume');
    await p.waitForFunction(() => document.querySelector('#beat')?.textContent.includes('頂峰'), null, {
      timeout: 18000
    });
    await p.keyboard.press('Space');
    await shot('follow');
    await p.waitForFunction(() => document.querySelector('#heading')?.textContent.includes('課程完成'), null, {
      timeout: 16000
    });
    await shot('summary');
    await p.reload();
    await visible('#skip');
    await click('#skip');
    await button('訓練紀錄');
    assert.match(await p.innerText('#body'), /經驗 8/);
    await shot('reload');
    await click('#close');
    await floor(3);
    await button('金融 AI 工作台');
    assert.equal(await p.inputValue('textarea'), '策略複核練習 2330');
    await click('#close');
    await p.setViewportSize({ width: 390, height: 844 });
    await wait(550);
    await shot('mobile');
    await floor(6);
    await click('#begin');
    await shot('mobile-lesson');
    assert.equal(await p.locator('dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1), true);
  }
  assert.deepEqual(errors, []);
  console.log('No page or console errors');
} finally {
  await browser.close();
}
