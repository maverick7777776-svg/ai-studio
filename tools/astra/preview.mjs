// Isolated loopback test fixture. Production serve never imports the mock.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { studioApi } from './research.mjs';
export const example = async () => ({
  source: '工作室合成快照',
  version: 'TW-SYN-STUDIO',
  asOf: '2026-12-02 16:00 UTC+8',
  mock: true,
  stocks: [
    { symbol: '2330', name: '台積電', close: 950, change: 1.4, ratio: 1.22 },
    { symbol: '2317', name: '鴻海', close: 170, change: -0.7, ratio: 0.93 }
  ]
});
async function* fake(q, refs) {
  for (const r of refs.slice(0, 2)) {
    yield JSON.stringify({
      ref: r.id,
      text: r.id.startsWith('QD-')
        ? 'MOCK 示範，' + r.excerpt + '。合成收盤價不能推估當前報價。'
        : '研究卡提示，' + r.excerpt.split('。')[0] + '。'
    });
    await new Promise((r) => setTimeout(r, 100));
  }
}
const api = studioApi({ mock: true, generate: fake, getMarket: example });
const root = resolve('dashboard');
http
  .createServer(async (req, res) => {
    try {
      if (await api(req, res)) return;
      const url = new URL(req.url, 'http://localhost'),
        f = resolve(root, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
      if (!f.startsWith(root + sep)) throw Error();
      const data = await readFile(f);
      res.setHeader(
        'Content-Type',
        { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[extname(f)] ||
          'text/html; charset=utf-8'
      );
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  })
  .listen(4321, '127.0.0.1', () => console.log('Studio MOCK http://127.0.0.1:4321'));
