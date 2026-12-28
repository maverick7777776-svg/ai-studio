import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = 'skills/design/anim-3d-verify/';

test('清單 92 項都在，不重複、不漏號，每項都有檢查方法和通過標準', () => {
  const rows = readFileSync(root + 'SKILL.md', 'utf8').split('\n').filter(l => /^\| \d+ \|/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim()));
  assert.deepEqual(rows.map(r => +r[0]).sort((a, b) => a - b), Array.from({ length: 92 }, (_, i) => i + 1));
  for (const r of rows) { assert.equal(r.length, 5, r[0]); assert.ok(r.every(Boolean), `第 ${r[0]} 項有空格`); assert.match(r[2], /^[片景全]$/); }
});

const canRun = ['ffmpeg', 'ffprobe'].every(c => spawnSync(c, ['-version']).status === 0) && spawnSync('python3', ['-c', 'import numpy']).status === 0;
test('量測工具：快閃、紅閃、局部抖動抓得到，慢速明暗和正常畫面不誤報', { skip: !canRun && '這台沒有 ffmpeg 或 numpy' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'anim-'));
  try {
    const measure = (name, source) => {
      const file = join(dir, name + '.mp4'), out = join(dir, name + '.json');
      assert.equal(spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', source, '-pix_fmt', 'yuv420p', file]).status, 0);
      spawnSync('python3', ['-I', root + 'scripts/frames.py', file, '--json', out]);
      return JSON.parse(readFileSync(out, 'utf8'));
    };
    const gray = (expr, extra = '') => `color=gray:s=320x180:r=30:d=2,geq=lum='${expr}':cb=128:cr=128${extra}`;
    const fast = measure('fast', gray('if(lt(mod(N,6),3),30,220)'));
    assert.equal(fast['91 閃光安全'].過, false); assert.equal(fast['64 空白格'].過, false);
    assert.equal(measure('slow', gray('if(lt(mod(N,30),15),30,220)'))['91 閃光安全'].過, true);
    assert.ok(measure('red', "color=red:s=320x180:r=30:d=2,geq=r='if(lt(mod(N,6),3),255,0)':g=0:b=0")['91 閃光安全'].紅閃超標秒.length);
    const jitter = measure('jitter', gray('if(lt(X,60)*lt(Y,60),if(mod(N,2),90,110),X/2+40)'));
    assert.equal(jitter['63 閃爍'].過, false); assert.equal(jitter['91 閃光安全'].過, true);
    const fine = measure('fine', gray('128+70*sin((X+N*2)/25)+20*sin(Y/9)'));
    for (const k of ['63 閃爍', '91 閃光安全', '64 空白格', '4 鏡頭長度']) assert.equal(fine[k].過, true, k);
    assert.equal(measure('low', 'testsrc2=s=320x180:r=8:d=2')['91 閃光安全'].過, null, '格數不夠要寫沒量，不能寫過');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
