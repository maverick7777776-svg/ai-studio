#!/usr/bin/env node
// 無障礙檢查（WCAG 2.2 AA）：用環境內建的 Playwright＋Chromium 開網頁，注入 axe-core 掃描。
// 用法：node tools/setup/a11y-check.mjs <網址或本機 html 路徑> [--json]
// axe-core 是函式庫、沒有指令，所以由這支腳本代跑；@axe-core/cli 會下載 chromedriver，被網路政策擋住。
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const target = process.argv[2];
if (!target) { console.error('用法：node tools/setup/a11y-check.mjs <網址或 html 路徑> [--json]'); process.exit(2); }
const url = /^[a-z]+:\/\//i.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const globalRoot = execSync('npm root -g', { encoding: 'utf8' }).trim();
const require = createRequire(path.join(globalRoot, 'noop.js'));
const axeFile = path.join(path.dirname(require.resolve('axe-core')), 'axe.min.js');
const { chromium } = require('playwright');

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.addScriptTag({ content: fs.readFileSync(axeFile, 'utf8') });
  const res = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
  if (process.argv.includes('--json')) { console.log(JSON.stringify(res.violations, null, 2)); }
  else {
    console.log(`${url}\n違規 ${res.violations.length} 類、通過 ${res.passes.length} 類`);
    for (const v of res.violations) console.log(`  ✗ [${v.impact}] ${v.id}：${v.help}（${v.nodes.length} 處）`);
  }
  process.exitCode = res.violations.length ? 1 : 0;
} finally { await browser.close(); }
