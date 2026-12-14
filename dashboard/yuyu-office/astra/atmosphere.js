import { climate, env, daylight } from './environment.js';
import { distance } from './world.js';
import { obstructed } from './passage.js';
const pollen = Array.from({ length: 148 }, (_, i) => [(i * 0.618033) % 1, (i * 0.41532) % 1, 0.2 + (i % 11) / 12]);
export function overlay(canvas) {
  const g = canvas.getContext('2d');
  return (view, t, people, items, observer, n, mode) => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    // The translucent particle layer has no fine lettering unless holos are on.
    // Keep text, silhouettes, depth and geometry at the selected view resolution.
    const scale = env.holo || env.quality === '精細' ? 1 : 0.5;
    const px = Math.ceil(scale * w),
      py = Math.ceil(scale * h);
    if (canvas.width !== px || canvas.height !== py) {
      canvas.width = px;
      canvas.height = py;
      g.setTransform(px / w, 0, 0, py / h, 0, 0);
    }
    g.clearRect(0, 0, w, h);
    const weather = climate(),
      rain = weather === '雨',
      sun = daylight();
    if (env.effects) {
      const life = (performance.now() - env.burst) / 500;
      if (sun.twilight > 0) {
        g.fillStyle = 'rgba(255,148,70,' + 0.105 * sun.twilight + ')';
        g.fillRect(0, 0, w, h);
      }
      const et = env.reduced ? 0 : t;
      for (let i = 0; i < (env.reduced ? 0 : env.quality === '省電' ? 24 : w <= 860 ? 60 : 120); i++) {
        const [u, v, j] = pollen[i];
        if (i < 92 && weather !== '晴') {
          const p = view.screen(
            26 * (u - 0.5) + Math.sin(et + v * 8) * 0.43,
            0.18 + ((v + 15 - ((et * (rain ? 0.8 : 0.15) * j) % 1)) % 1) * 3.88,
            -8.72
          );
          if (!p.visible || p.y < 0 || p.y > h || p.x < 0 || p.x > w) continue;
          g.fillStyle = weather === '落葉' ? '#fc9d45ad' : weather === '花粉' ? '#ffcadeaa' : '#e1faffb0';
          g.fillRect(p.x, p.y, weather === '落葉' ? 4 : 2, rain ? 12 : 3);
        } else if (i >= 92 && i < 92 + env.dust * 27) {
          g.fillStyle = '#ffedc77c';
          g.fillRect(((u + et * 0.004 * j) % 1) * w, ((v + et * 0.013 * j) % 1) * h, 1.8, 1.8);
        }
        if (life < 1 && life > 0 && i < 27) {
          g.globalAlpha = 1 - life;
          g.fillStyle = '#ffcb69';
          g.fillRect(w / 2 + Math.sin(u * 7) * life * 210, h / 2 + Math.cos(u * 7) * life * 168, 4, 4);
          g.globalAlpha = 1;
        }
      }
    }
    if (!env.holo || mode === '肖像') return;
    const placed = [];
    for (const a of [...people].sort((a, b) => distance(a, observer) - distance(b, observer))) {
      const d = distance(a, observer);
      if (d > 9 || obstructed(items, observer, a) || !view.exposed(a)) continue;
      const p = view.screen(a.x, 2.4, a.z);
      if (
        !p.visible ||
        p.x < 106 ||
        p.x > w - 106 ||
        p.y < 148 ||
        p.y > h - 36 ||
        placed.some((q) => Math.abs(q.x - p.x) < 216 && Math.abs(q.y - p.y) < 83)
      )
        continue;
      if (
        people.some((b) => {
          const q = view.screen(b.x, 1.58, b.z);
          return Math.abs(q.x - p.x) < 115 && q.y < p.y + 12 && q.y > p.y - 88;
        })
      )
        continue;
      g.save();
      g.translate(p.x, p.y);
      g.globalAlpha = Math.min(0.96, (9 - d) / 2);
      g.fillStyle = '#072d3eed';
      g.beginPath();
      g.roundRect(-103, -73, 206, 70, 9);
      g.fill();
      g.strokeStyle = '#85ead1';
      g.stroke();
      g.font = 'bold 13px sans-serif';
      g.fillStyle = '#9ff7db';
      g.fillText(a.name + ' · ' + a.title, -94, -54, 186);
      g.font = '12px sans-serif';
      g.fillStyle = '#fff';
      g.fillText(a.task + ' ' + (a.progress || 0) + '%', -94, -34, 186);
      g.fillText(n + 'F ' + a.gesture + '　專注 ' + a.focus + ' 精力 ' + a.energy + '　點選', -94, -14, 186);
      g.restore();
      placed.push(p);
      if (placed.length >= 3) break;
    }
  };
}
