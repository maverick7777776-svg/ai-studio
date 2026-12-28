#!/usr/bin/env node
// 檢查介面：手機和電腦各開一次，找出跑版、按不到、看不清、沒標籤、壞掉的字、壞掉或空白的圖表、版面跳動，並各拍一張圖。
//   node ui.mjs --root dashboard --path /office3d.html [--ready "window.__ready===true"] [--settle 3000] [--shots 資料夾] [--json 現在.json] [--compare 之前.json]
//   node ui.mjs --url http://127.0.0.1:8788/      檢查已經跑起來的網站
//   --click "選擇器"   先點一下再檢查（看打開面板之後的樣子，可以重複給）
//   --big              多開一個 2560×1440 的大螢幕
//   --style            另外列出用了幾種字型、字級、顏色、圓角、陰影、動畫時間，一行最長幾個字，和每個表單欄位
// 門檻：文字對比 4.5（大字 3）、觸控至少 24px 是 WCAG 2.2 AA；觸控建議 40px 是工作室自己的標準。
// 機器只找得出「壞掉」，找不出「不好用」：順不順、看不看得懂、擺得好不好看，要看截圖、照任務實際走一遍。
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, serve } from './browser.mjs';

const VIEWS = {
  手機: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'zh-TW', timezoneId: 'Asia/Taipei' },
  電腦: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: 'zh-TW', timezoneId: 'Asia/Taipei' },
  大螢幕: { viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 1, locale: 'zh-TW', timezoneId: 'Asia/Taipei' },
};
const USUAL = ['手機', '電腦']; // 大螢幕要另外指定，平常的數字才能和以前的比

/* 在頁面裡跑，回傳 [{sev, rule, el, note}] */
function inspect({ touch, width: W }) { // 寬度用設定的：手機遇到太寬的內容會自己縮小，innerWidth 跟著變大，反而看不出跑版
  const H = innerHeight, out = [], seen = new Set();
  const add = (sev, rule, el, note) => { const at = name(el), k = rule + at + note; if (!seen.has(k)) { seen.add(k); out.push({ sev, rule, el: at, note }); } };
  function name(el) {
    if (!el) return '整頁'; if (el.id) return '#' + el.id;
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(c => '.' + c).join('') : '', up = el.parentElement?.closest('[id]');
    return (up ? '#' + up.id + ' ' : '') + el.tagName.toLowerCase() + cls;
  }
  const words = el => (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim();
  const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const scrolls = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) return true; return false; };
  // 給讀螢幕軟體聽的字（1×1 或剪掉），眼睛本來就看不到，不算
  const hiddenText = el => { for (let p = el; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if ((p.offsetWidth <= 1 && p.offsetHeight <= 1 && s.overflow !== 'visible') || /inset\((50%|100%)/.test(s.clipPath)) return true; } return false; };
  // 這個點有沒有被外層的捲動框裁掉（要捲一下才看得到，不算被蓋住）
  const clippedAt = (el, x, y) => { for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (p !== document.body && /(auto|scroll|hidden|clip)/.test(s.overflowX + s.overflowY)) { const r = p.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) return true; } if (s.position === 'fixed') break; } return false; };
  const rgba = s => { const m = s.match(/^rgba?\(([^)]+)\)$/); if (!m) return null; const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; };
  const mix = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const light = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  // 往上找底色，回傳可能的幾種（漸層就是每個色標各一種，之後取最難讀的）；有圖片、半透明的整塊，或浮在畫布上就回 null，不用猜的
  function grounds(el) {
    const stack = []; let base = null;
    for (let p = el; p && !base; p = p.parentElement) {
      const s = getComputedStyle(p), c = rgba(s.backgroundColor); if (Number(s.opacity) < 1 || !c) return null;
      if (s.backgroundImage !== 'none') {
        if (/url\(|image-set|element\(/.test(s.backgroundImage)) return null;
        const stops = (s.backgroundImage.match(/rgba?\([^)]+\)/g) ?? []).map(rgba); if (!stops.length || /\b(color|oklch|oklab|lab|lch)\(/.test(s.backgroundImage)) return null;
        stack.push(stops); if (stops.every(x => x[3] === 1)) { base = true; break; }
      }
      if (c[3] > 0) stack.push([c]); if (c[3] === 1) base = true;
      if (!base && /fixed|absolute/.test(s.position) && document.querySelector('canvas,video')) return null;
    }
    let under = [[255, 255, 255, 1]];
    for (const tops of stack.reverse()) { const next = new Map(); for (const u of under) for (const x of tops) { const m = mix(x, u); next.set(m.map(Math.round).join(), m); } under = [...next.values()].slice(0, 64); }
    return under;
  }

  if (document.documentElement.scrollWidth > W + 1) add('嚴重', '整頁左右會滑動', null, `內容寬 ${document.documentElement.scrollWidth}，畫面寬 ${W}`);
  const all = [...document.body.querySelectorAll('*')].filter(el => !el.closest('script,style,noscript,template') && visible(el));
  let unknown = 0; const texts = [];
  for (const el of all) {
    const r = el.getBoundingClientRect(), own = [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()), s = getComputedStyle(el);
    if (el.tagName !== 'CANVAS' && (r.right > W + 2 || r.left < -2) && r.left < W && r.right > 0 && (own || el.matches('button,a,input,select')) && !scrolls(el)) add('中', '超出畫面左右', el, `${Math.round(r.left)}～${Math.round(r.right)}`);
    if (!own || el.closest('svg') || hiddenText(el)) continue;
    const text = words(el), size = parseFloat(s.fontSize);
    for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { const g = document.createRange(); g.selectNodeContents(n); for (const b of g.getClientRects()) if (b.width > 4 && b.height > 4 && b.bottom > 0 && b.top < H && b.right > 0 && b.left < W && !clippedAt(el, b.left + b.width / 2, b.top + b.height / 2)) texts.push({ el, b, t: n.nodeValue.trim().slice(0, 12) }); }
    if (/\b(undefined|NaN)\b|\[object Object\]|Invalid Date/.test([...el.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join(' '))) add('嚴重', '畫面上有壞掉的字', el, text.slice(0, 40));
    if (size < 12) add('輕', '字太小（小於 12px）', el, `${size}px「${text.slice(0, 12)}」`);
    if (/(hidden|clip)/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && !el.title && !el.closest('[title]')) add('輕', '文字被切掉、看不到全文', el, text.slice(0, 30));
    if (el.closest(':disabled,[aria-disabled=true]')) continue;
    const fg = rgba(s.color), bgs = grounds(el);
    if (!fg || !bgs) { unknown++; continue; }
    const ratio = Math.min(...bgs.map(bg => { const a = light(mix(fg, bg)), b = light(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); })), need = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5;
    if (ratio < need) add(ratio < need * 0.6 ? '中' : '輕', '文字和底色太接近', el, `對比 ${ratio.toFixed(1)}，要 ${need}「${text.slice(0, 12)}」`);
  }
  // 兩段字疊在一起：各自看都正常，疊了就都讀不到（浮動面板壓到選單最常見）。底下那段完全被不透明的東西遮住、上面是打開的面板，也會列出來，要看截圖判斷
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const p = texts[i], q = texts[j]; if (p.el === q.el || p.el.contains(q.el) || q.el.contains(p.el)) continue;
    const w = Math.min(p.b.right, q.b.right) - Math.max(p.b.left, q.b.left), h = Math.min(p.b.bottom, q.b.bottom) - Math.max(p.b.top, q.b.top);
    if (w > 6 && h > 6 && w * h > 0.2 * Math.min(p.b.width * p.b.height, q.b.width * q.b.height)) add('中', '兩段字疊在一起', q.el, `「${q.t}」和「${p.t}」`);
  }
  const controls = all.filter(el => el.matches('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=switch],[onclick]') && !el.disabled && !hiddenText(el));
  for (const el of controls) {
    const r = el.getBoundingClientRect(), lab = el.matches('input') && el.closest('label')?.getBoundingClientRect(), box = lab ? { width: Math.max(r.width, lab.width), height: Math.max(r.height, lab.height) } : r, small = Math.min(box.width, box.height);
    const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline'; // 句子中間的連結不算
    if (touch && !inline && small < 40) add(small < 24 ? '中' : '輕', small < 24 ? '太小，手指按不準（小於 24px）' : '偏小（小於 40px）', el, `${Math.round(box.width)}×${Math.round(box.height)}`);
    const label = words(el) || el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.textContent) || el.title || el.querySelector('img[alt]:not([alt=""]),svg title') || el.labels?.length || (el.matches('input[type=submit],input[type=button]') && el.value);
    if (!label) add('中', '沒有名稱，看不出也讀不出是什麼', el, el.placeholder ? `只有提示字「${el.placeholder}」` : '');
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x > 0 && x < W && y > 0 && y < H && !clippedAt(el, x, y)) { const hit = document.elementFromPoint(x, y); if (hit && !el.contains(hit) && !hit.contains(el) && !(el.labels && [...el.labels].some(l => l.contains(hit)))) add('嚴重', '被別的東西蓋住，按不到', el, `上面是 ${name(hit)}`); }
  }
  for (const img of all.filter(e => e.tagName === 'IMG')) { if (!img.hasAttribute('alt')) add('輕', '圖片沒有說明', img, (img.currentSrc || '').split('/').pop().slice(0, 40)); if (img.complete && !img.naturalWidth) add('嚴重', '圖片壞掉', img, (img.src || '').split('/').pop().slice(0, 40)); }
  // 圖表：座標算壞、整張空白
  for (const e of document.querySelectorAll('svg path[d],svg polyline[points],svg polygon[points],svg rect,svg circle,svg line,svg text,svg g[transform]')) if ([...e.attributes].some(a => /^(d|points|x|y|x1|x2|y1|y2|cx|cy|r|width|height|transform)$/.test(a.name) && /NaN|undefined|Infinity/.test(a.value))) add('嚴重', '圖表的座標算壞了', e.closest('svg'), e.tagName);
  for (const c of all.filter(e => e.tagName === 'CANVAS' && e.width > 40 && e.height > 40)) { let g = null; try { g = c.getContext('2d'); } catch { /* 不能讀就跳過 */ } if (!g) continue; try { const d = g.getImageData(0, 0, c.width, c.height).data; let same = true; for (let i = 4; same && i < d.length; i += 4) same = d[i] === d[0] && d[i + 1] === d[1] && d[i + 2] === d[2] && d[i + 3] === d[3]; if (same) add('中', '圖表是空白的', c, `${c.width}×${c.height}；沒資料的話要寫出來`); } catch { /* 有別站的圖就讀不到 */ } }
  // 載入或更新時版面自己跳動，手指會按錯（0.1 以上就明顯）
  if (window.__uiShift > 0.1) add(window.__uiShift > 0.25 ? '中' : '輕', '版面會自己跳動', null, `累計 ${window.__uiShift.toFixed(2)}，要在 0.1 以下`);
  // 有大畫布（3D、圖）時，量浮在上面的介面蓋住多少
  const canvas = all.find(e => e.tagName === 'CANVAS' && e.clientWidth * e.clientHeight > W * H * 0.5); let cover = null;
  if (canvas) {
    let hit = 0; const N = 24;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const p = document.elementsFromPoint((i + 0.5) * W / N, (j + 0.5) * H / N), up = p.slice(0, Math.max(0, p.indexOf(canvas)));
      if (up.some(e => { const s = getComputedStyle(e); return (rgba(s.backgroundColor)?.[3] ?? 0) > 0.15 || s.backgroundImage !== 'none' || e.tagName === 'IMG' || [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()); })) hit++;
    }
    cover = Math.round(hit / N / N * 100);
  }
  return { issues: out, controls: controls.length, unknown, cover };
}

/* 在頁面裡跑：盤點樣式。種類太多就是各寫各的，沒有一套固定的字級和配色。只列出來，不算問題 */
function stylebook(W) {
  const tally = {}, put = (k, v) => { if (v) { tally[k] ??= {}; tally[k][v] = (tally[k][v] ?? 0) + 1; } };
  const shown = el => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const clear = c => /^rgba\(.*[, ]0\)$|^transparent$/.test(c); let longest = { 字數: 0 }, left = W, right = 0;
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('script,style,noscript,template') || !shown(el)) continue;
    const s = getComputedStyle(el), own = [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim());
    if (own) {
      put('字型', s.fontFamily.split(',')[0].replace(/["']/g, '').trim()); put('字級', s.fontSize); put('字重', s.fontWeight); put('文字顏色', s.color);
      for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) {
        const g = document.createRange(); g.selectNodeContents(n);
        for (const b of g.getClientRects()) { const k = Math.round(b.width / parseFloat(s.fontSize)); left = Math.min(left, b.left); right = Math.max(right, b.right); if (k > longest.字數) longest = { 字數: k, 內容: n.nodeValue.trim().slice(0, 16) }; }
      }
    }
    if (!clear(s.backgroundColor)) put('底色', s.backgroundColor);
    if (s.borderTopLeftRadius !== '0px') put('圓角', s.borderTopLeftRadius);
    if (s.boxShadow !== 'none') put('陰影', s.boxShadow);
    if (s.transitionProperty !== 'none') for (const d of s.transitionDuration.split(',')) if (parseFloat(d) > 0) put('動畫時間', d.trim());
  }
  const fields = [...document.querySelectorAll('input:not([type=hidden],[type=submit],[type=button]),select,textarea')].filter(shown).map(el => ({
    欄位: el.id ? '#' + el.id : el.name || el.tagName.toLowerCase(), 種類: el.type, 有標籤: Boolean(el.labels?.length || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')),
    字級: getComputedStyle(el).fontSize, 手機鍵盤: el.inputMode || '', 必填: el.required, 自動填入: el.autocomplete || '',
  }));
  return { ...tally, 最長一行: longest, 文字佔畫面寬: right > left ? Math.round((Math.min(right, W) - Math.max(left, 0)) / W * 100) : 0, 表單: fields };
}

// 用鍵盤 Tab 走一遍：看得出現在停在哪裡嗎
async function keyboard(page, max = 12) {
  const bad = []; let last = null;
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const look = () => { const s = getComputedStyle(el); return [s.outlineStyle === 'none' || parseFloat(s.outlineWidth) === 0 ? '' : s.outlineWidth + s.outlineColor, s.boxShadow, s.borderColor, s.backgroundColor, s.color, s.textDecorationLine].join('|'); };
      const on = look(), at = el.id ? '#' + el.id : el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : '');
      el.blur(); const off = look(); el.focus({ preventScroll: true, focusVisible: true }); return { at, same: on === off };
    });
    if (!r || r.at === last) break; last = r.at; if (r.same) bad.push({ sev: '輕', rule: '用鍵盤走到時看不出停在哪', el: r.at, note: '' });
  }
  return bad;
}

export async function check({ url, ready, settle = 3000, clicks = [], shots, views = USUAL, style = false }) {
  const browser = await launch(), result = {};
  try {
    const run = async v => {
      const page = await (await browser.newContext(v === '大螢幕' ? { ...VIEWS[v], viewport: VIEWS.電腦.viewport } : VIEWS[v])).newPage(), errors = new Set();
      page.on('pageerror', e => errors.add(String(e).slice(0, 160)));
      await page.addInitScript(() => { window.__uiShift = 0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__uiShift += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch { /* 不支援就不量 */ } });
      await page.goto(url, { waitUntil: 'load', timeout: 180000 });
      if (ready) await page.waitForFunction(ready, null, { timeout: 180000 });
      await page.waitForTimeout(settle);
      for (const c of clicks) { await page.locator(c).first().click({ timeout: 15000 }); await page.waitForTimeout(600); }
      if (v === '大螢幕') { // 用平常大小載入，停住動畫再放大，只補畫兩格：沒有顯示卡的機器一直畫 2560×1440 會拍不完
        await page.evaluate(() => { const wait = []; window.requestAnimationFrame = f => wait.push(f); window.__step = () => { for (const f of wait.splice(0)) f(performance.now()); }; });
        await page.setViewportSize(VIEWS[v].viewport); await page.waitForTimeout(500);
        await page.evaluate(() => { window.__step(); window.__step(); });
      }
      // 會自動浮出、自動收起的介面，只量一次可能剛好碰到收起來的時候：拍圖前後各量一次，合在一起
      const look = () => page.evaluate(inspect, { touch: v === '手機', width: VIEWS[v].viewport.width }), r = await look();
      if (shots) { await mkdir(shots, { recursive: true }); await page.screenshot({ path: join(shots, v + '.png'), timeout: 120000 }); } else await page.waitForTimeout(1500);
      const again = await look(), key = i => i.rule + i.el, known = new Set(r.issues.map(key));
      r.issues.push(...again.issues.filter(i => !known.has(key(i)))); for (const k of ['controls', 'unknown', 'cover']) if (again[k] !== null) r[k] = Math.max(r[k] ?? 0, again[k]);
      if (style) r.style = await page.evaluate(stylebook, VIEWS[v].viewport.width);
      if (v === '電腦') r.issues.push(...await keyboard(page));
      for (const e of errors) r.issues.push({ sev: '嚴重', rule: '程式錯誤', el: '整頁', note: e });
      result[v] = r;
    };
    await Promise.all(views.filter(v => v !== '大螢幕').map(run)); if (views.includes('大螢幕')) await run('大螢幕'); // 大螢幕的 3D 很吃電腦，等別的做完再開
  } finally { await browser.close(); }
  return result;
}
export const count = r => { const n = { 嚴重: 0, 中: 0, 輕: 0 }; for (const v of Object.values(r)) for (const i of v.issues) n[i.sev]++; return n; };

async function main() {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; }, clicks = args.flatMap((a, i) => a === '--click' ? [args[i + 1]] : []);
  const site = opt('url') ? null : await serve(resolve(opt('root', '.'))), url = opt('url') ?? `http://127.0.0.1:${site.address().port}${opt('path', '/')}`;
  let r; try { r = await check({ url, ready: opt('ready'), settle: Number(opt('settle', 3000)), clicks, shots: opt('shots'), views: args.includes('--big') ? Object.keys(VIEWS) : USUAL, style: args.includes('--style') }); } finally { site?.close(); }
  const n = count(r), old = opt('compare') ? JSON.parse(await readFile(opt('compare'), 'utf8')).count : null;
  console.log(`${opt('path', url)}：` + Object.entries(n).map(([k, v]) => `${k} ${old ? `${old[k]} → ` : ''}${v}`).join('、'));
  for (const [v, x] of Object.entries(r)) {
    console.log(`\n${v}（${x.controls} 個可以按的東西${x.cover == null ? '' : `，介面蓋住畫面 ${x.cover}%`}${x.unknown ? `，${x.unknown} 段文字的底是圖、畫布或半透明，對比要看截圖` : ''}）`);
    const by = new Map(); for (const i of x.issues) { const k = i.sev + '｜' + i.rule; by.set(k, [...(by.get(k) ?? []), i]); }
    for (const [k, list] of [...by].sort((a, b) => '嚴中輕'.indexOf(a[0][0]) - '嚴中輕'.indexOf(b[0][0]))) { console.log(`  ${k}（${list.length}）`); for (const i of list.slice(0, 4)) console.log(`     ${i.el}　${i.note}`); }
    if (x.style) {
      const { 最長一行, 文字佔畫面寬, 表單, ...kinds } = x.style; console.log(`  樣式：最長一行 ${最長一行.字數} 個字寬${最長一行.內容 ? `「${最長一行.內容}」` : ''}，文字佔畫面寬 ${文字佔畫面寬}%`);
      for (const [k, m] of Object.entries(kinds)) { const top = Object.entries(m).sort((a, b) => b[1] - a[1]); console.log(`     ${k} ${top.length} 種：${top.slice(0, 6).map(([a, b]) => `${a.slice(0, 28)}×${b}`).join('、')}`); }
      for (const f of 表單) console.log(`     欄位 ${f.欄位}（${f.種類}）${f.有標籤 ? '' : '沒有標籤 '}字級 ${f.字級}${v === '手機' && parseFloat(f.字級) < 16 ? '，小於 16px，蘋果手機點了會自動放大' : ''}${f.手機鍵盤 ? `，鍵盤 ${f.手機鍵盤}` : ''}`);
    }
  }
  if (opt('json')) await writeFile(opt('json'), JSON.stringify({ url: opt('path', url), count: n, views: r }, null, 1));
  if (args.includes('--strict') && n.嚴重) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
