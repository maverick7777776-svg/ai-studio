import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
const path = process.env.OFFICE_EVIDENCE || 'projects/astra63/evidence';
const url = process.env.OFFICE_ORIGIN || 'http://127.0.0.1:4321';
assert.match(url, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
await mkdir(path, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader']
});
const p = await browser.newPage({ viewport: { width: 1440, height: 948 }, locale: 'zh-TW' });
const errors = [];
p.setDefaultTimeout(12000);
p.on('pageerror', (e) => {
  console.log(e);
  errors.push(e.message);
});
p.on('console', (m) => {
  if (m.type() === 'error') {
    console.log(m.text());
    errors.push(m.text());
  }
});
const click = (id) => p.click('#' + id),
  set = (id, i) => p.selectOption('#' + id, { index: i });
const wait = (ms) => p.waitForTimeout(ms);
const shot = async (name) => {
  await wait(330);
  await p.screenshot({ path: path + '/' + name + '.jpg', quality: 90, type: 'jpeg' });
  console.log(name);
};
const lens = async (n) => {
  await set('lens', n);
  await click('goLens');
};
try {
  await p.goto(url + '/yuyu-office/astra/index.html?metrics');
  await p.waitForFunction(() => !!window.officeMetrics);
  const saved = () => p.evaluate(() => localStorage.getItem('quantdesk.office.v1'));
  const initial = await saved();
  await click('hud');
  await set('speed', 0);
  await set('level', 7);
  for (let i = 0; i < 3; i++) {
    await set('look', i);
    await lens(4);
    await shot('look-' + i);
    await click('right');
    await shot('side-' + i);
    await click('right');
    await shot('back-' + i);
    await set('face', i === 1 ? 2 : 1);
    await lens(4);
    await shot('expression-' + i);
    await set('face', 0);
  }
  await set('look', 0);
  for (let i of [1, 3, 6, 8]) {
    await set('level', i - 1);
    await lens(3);
    await shot('rounds-' + i);
  }
  await set('level', 0);
  for (let i = 0; i < 4; i++) {
    await set('season', i);
    await p.locator('#hour').fill(String([6, 12, 18, 23][i]));
    await shot('weather-' + i);
  }
  await set('level', 2);
  await set('actor', 31);
  await click('holo');
  await lens(3);
  await shot('status');
  await lens(2);
  await shot('first-person');
  await set('level', 3);
  await click('callMeeting');
  await click('call');
  await click('speaker');
  await click('chart');
  await click('action');
  await p.fill('#resolution', '下週複核研究假設');
  await click('decide');
  await p.locator('#board').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const board = await p.locator('#board').boundingBox();
  await p.mouse.move(board.x + 20, board.y + 105);
  await p.mouse.down();
  for (let i = 0; i < 32; i++)
    await p.mouse.move(board.x + 24 + i * 6, board.y + 110 - i * 1.35 - 10 * Math.sin(i * 0.6));
  await p.mouse.up();
  await click('nextpage');
  await click('resetpage');
  await click('prev');
  assert.ok(
    await p.locator('#board').evaluate((el) => {
      const g = el.getContext('2d');
      const data = g.getImageData(20, 100, 300, 199).data;
      let bright = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] === 148 && data[i + 1] === 255) bright++;
      return bright > 50;
    })
  );
  await shot('whiteboard');
  await click('hall');
  await wait(16900);
  await shot('meeting');
  await click('right');
  await shot('meeting-side');
  await click('callMeeting');
  await click('dismiss');
  await click('hide');
  assert.equal(await saved(), initial);
  await p.getByRole('button', { name: '電梯與地圖' }).click();
  await p.locator('#levels button').nth(3).click();
  await p.getByRole('button', { name: '召集會議' }).click();
  await click('call');
  await click('action');
  await p.fill('#agenda', '保存測試');
  await click('hall');
  await p.reload();
  await p.getByRole('button', { name: '召集會議' }).click();
  assert.equal(await p.inputValue('#agenda'), '保存測試');
  assert.equal(await p.isDisabled('#call'), true);
  await click('dismiss');
  await click('hud');
  await click('reset');
  const stats = [];
  for (let i = 0; i < 16; i++) {
    await set('level', i % 8);
    await set('season', Math.floor(i / 2) % 4);
    await wait(125);
    stats.push(await p.evaluate(() => ({ ...window.officeMetrics(), heap: performance.memory?.usedJSHeapSize })));
  }
  const download = p.waitForEvent('download');
  await click('snap');
  assert.equal((await download).suggestedFilename(), 'studio-scene.png');
  const json = p.waitForEvent('download');
  await click('json');
  assert.equal((await json).suggestedFilename(), 'studio-qa.json');
  assert.deepEqual(errors, []);
  await writeFile(path + '/lifecycle.json', JSON.stringify({ errors, stats }, null, 2) + '\n');
} finally {
  await browser.close();
}
