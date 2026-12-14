import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const base = process.env.OFFICE_ORIGIN || 'http://127.0.0.1:4321';
assert.match(base, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader']
});
const p = await browser.newPage({ viewport: { width: 1160, height: 780 }, reducedMotion: 'reduce' });
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
const shot = (name) =>
  p.screenshot({
    path: (process.env.OFFICE_EVIDENCE || 'projects/astra63/evidence') + '/' + name + '.jpg',
    quality: 84,
    type: 'jpeg'
  });
const button = (name) => p.getByRole('button', { name, exact: true }).first().click();
const floor = async (n) => {
  await p.click('#map');
  await p
    .locator('#levels button')
    .nth(n - 1)
    .click();
};
try {
  assert.equal((await (await p.request.get(base + '/api/astra/session')).json()).mode, 'demo');
  await p.goto(base);
  await p.locator('a[href="yuyu-office/astra/index.html"]').click();
  await p.waitForSelector('#shortcuts button');
  await p.goto(base + '/yuyu-office/astra/index.html?metrics');
  await p.waitForFunction(() => !!window.officeMetrics);
  const start = await p.evaluate(() => window.officeMetrics().player.x);
  await p.keyboard.down('a');
  await p.waitForTimeout(550);
  await p.keyboard.up('a');
  assert.ok((await p.evaluate(() => window.officeMetrics().player.x)) < start - 0.3);
  await p.keyboard.press('m');
  await p.click('#up');
  assert.match(await p.innerText('#number'), /2F/);
  await floor(3);
  // An offline response is the app's supported demo scenario, not a transport failure.
  let offline = true;
  await p.route('**/api/astra/market', async (r) => {
    if (offline) await r.fulfill({ json: { error: 'offline' } });
    else await r.continue();
  });
  await button('金融 AI 工作台');
  await p.waitForSelector('#market button');
  await shot('offline');
  offline = false;
  await button('重試');
  await p.waitForSelector('[data-watch]');
  assert.match(await p.innerText('#market'), /MOCK/);
  await p.click('#close');
  await button('查書');
  await p.fill('[aria-label="查書"]', '齉龘');
  await p
    .getByText(/沒有符合的館藏/)
    .first()
    .waitFor();
  await shot('empty');
  await p.click('#close');
  await floor(7);
  await button('展覽');
  await p.waitForSelector('#exhibit');
  await p.locator('#exhibit').evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  await p.waitForTimeout(500);
  await shot('gallery');
  await p.click('#close');
  await floor(6);
  await p.selectOption('#ready', { index: 2 });
  assert.ok(await p.isDisabled('#begin'));
  await p.click('#skip');
  await button('器材一覽');
  await p.click('[data-id="swing"]');
  assert.ok(await p.isDisabled('#begin'));
  await p.selectOption('#experience', { index: 1 });
  assert.equal(await p.isDisabled('#begin'), false);
  await shot('advanced');
  await p.click('#skip');
  await floor(8);
  await button('與老闆交談');
  await button('巡樓同行');
  await p.waitForFunction(() => window.officeMetrics().drawn === 9);
  await shot('patrol');
  await floor(1);
  await button('任務牆');
  await p.locator('#body .grid button').first().click();
  await button('前往工位');
  await p.getByRole('heading', { name: /任務看板/ }).waitFor({ timeout: 12000 });
  await p.locator('#body .grid button').first().click();
  await button('回報完成');
  assert.match(await p.innerText('#body'), /本次巡查已結案/);
  await shot('task');
  await p.click('#close');
  await p.reload();
  await button('任務牆');
  assert.match(await p.innerText('#heading'), /1 \/ 100/);
  await p.click('#close');
  await floor(3);
  await button('金融 AI 工作台');
  await p.waitForSelector('a[href$="#plans/backtest"]');
  assert.match(
    await p.locator('a[data-route="#plans/backtest"]').getAttribute('href'),
    /^http:\/\/127\.0\.0\.1:\d+\/#plans\/backtest$/
  );
  assert.deepEqual(errors, []);
  console.log(
    'Demo entry, keyboard, stairs, offline + retry, empty search, gallery, readiness, advanced lock, patrol and task routing passed'
  );
} finally {
  await browser.close();
}
