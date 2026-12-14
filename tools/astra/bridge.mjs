// Exercise the actual studio server and an existing local TW-SYN snapshot.
// Deliberately refuse to send any prompt if the server has a model key.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const url = process.env.OFFICE_ORIGIN || 'http://127.0.0.1:4327';
assert.match(url, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
const path = process.env.OFFICE_EVIDENCE || 'projects/astra63/evidence';
await mkdir(path, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader']
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'zh-TW' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  const { mode, model } = await (await page.request.get(url + '/api/astra/session')).json();
  assert.equal(mode, 'studio');
  assert.equal(model, 'no_key');
  const data = await (await page.request.get(url + '/api/astra/market')).json();
  assert.ok(data.mock && data.stocks.length > 0 && /^TW-SYN-/.test(data.version));
  await page.route('**/api/astra/ask', (r) => {
    errors.push('unexpected provider request');
    return r.abort();
  });
  await page.goto(url + '/yuyu-office/astra/index.html');
  await page.click('#map');
  await page.locator('#levels button').nth(2).click();
  await page.getByRole('button', { name: '金融 AI 工作台', exact: true }).first().click();
  await page.waitForSelector('[data-watch]');
  await page.getByText(/僅供本機檢索/).waitFor();
  await page.locator('dialog form input[type=search]').fill(data.stocks[0].symbol);
  await page.getByRole('button', { name: '提問', exact: true }).click();
  await page.locator('#chat').getByText(/MOCK/).first().waitFor();
  for (const id of ['#market', '#chat']) {
    const body = await page.innerText(id);
    for (const v of [data.version, data.asOf, data.stocks[0].symbol, 'MOCK']) assert.ok(body.includes(v));
  }
  await page.screenshot({ path: path + '/finance-no-key.jpg', type: 'jpeg', quality: 88 });
  assert.deepEqual(errors, []);
  console.log('local-only • studio •', model, data.version, data.stocks.length);
} finally {
  await browser.close();
}
