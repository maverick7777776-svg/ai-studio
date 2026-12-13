import { residents } from './residents.js';
import { plans, spawn, aliases } from './floors.js';
import { bossReference } from './boss-reference.js';

export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
// Allow for a turning avatar including headwear and arm swing. The remaining
// margin inside each reserved equipment bay is measured in tests/office-bays.
import { bayPadding, clearance, segment, walkPadding, peerSpacing } from './passage.js';
export { bayPadding };
export function blocked(items, x, z, r = walkPadding) {
  return clearance(items, { x, z }, { x, z }, r) < -1e-9;
}
export function slide(actor, dx, dz, items, others = []) {
  const can = (x, z) =>
    clearance(items, actor, { x, z }) >= -1e-9 &&
    others.every((b) => b === actor || segment(actor, { x, z }, b) + 1e-9 >= Math.min(peerSpacing, distance(actor, b)));
  const x = actor.x,
    z = actor.z;
  if (can(x + dx, z)) actor.x += dx;
  if (can(actor.x, z + dz)) actor.z += dz;
  const step = Math.hypot(actor.x - x, actor.z - z);
  if (step > 0.0001) {
    const turn = Math.atan2(actor.x - x, actor.z - z) - actor.yaw;
    actor.turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    actor.yaw += actor.turn * Math.min(1, 0.26 + step * 2);
    actor.walk += step;
  }
  return step;
}
// Cache only the immutable floor plans. The initial fractional edge, peers
// and transient obstacles still require a fresh sweep on every query.
const graph = new Map(plans.map((f) => [f, new Map()]));
function openEdge(items, source, dest, from, to, first) {
  const cache = first ? undefined : graph.get(items);
  const key = source * 4096 + dest;
  if (cache?.has(key)) return cache.get(key);
  const open = clearance(items, from, to, walkPadding + 0.004) > 0;
  cache?.set(key, open);
  return open;
}
// Four-way flood fill, no diagonal corner cutting. Reject blocked targets.
export function route(items, start, end, peers = []) {
  const point = (k) => ({ x: ((k % 57) - 28) * 0.5, z: (Math.floor(k / 57) - 18) * 0.5 });
  const key = (p) => (Math.round(p.z * 2) + 18) * 57 + Math.round(p.x * 2) + 28;
  const a = key(start),
    b = key(end),
    q = [a],
    parent = new Map([[a, null]]);
  for (let i = 0; i < q.length; i++) {
    const current = q[i];
    if (current === b) {
      const path = [];
      for (let k = b; k !== a; k = parent.get(k)) path.push(point(k));
      if (a === b && distance(start, end) > 0.005 && !blocked(items, end.x, end.z)) return [end];
      return path.reverse();
    }
    for (const k of [current + 1, current - 1, current + 57, current - 57]) {
      if (parent.has(k)) continue;
      const p = point(k);
      const from = current === a ? start : point(current);
      if (
        openEdge(items, current, k, from, p, current === a) &&
        peers.every((peer) => peer === start || segment(from, p, peer) >= peerSpacing)
      ) {
        q.push(k);
        parent.set(k, current);
      }
    }
  }
  return [];
}
export function approach(o) {
  return { x: Math.round(o.x * 2) / 2, z: Math.ceil((o.z + o.d / 2 + 0.55) * 2) / 2 || 0 };
}
export function createCrew() {
  return residents.map(([id, name, title, floor, k, personality, line, specialty], index) => {
    const places = plans[floor - 1].slice(2);
    const seat = places[floor === 6 ? k : id === 'boss' ? 1 : floor === 8 ? k + 2 : k % places.length];
    const home = { x: Math.round((seat.x + (k >= places.length ? 0.85 : -0.65)) * 2) / 2, z: approach(seat).z };
    const appearance =
      id === 'boss'
        ? bossReference
        : {
            suit: 'hsl(' + ((index * 137 + 24) % 360) + ',42%,' + (35 + (k % 4) * 8) + '%)',
            skin: ['#f4c19b', '#ad7154', '#ffe0be', '#cf9474'][index % 4],
            hair: ['#35252b', '#62352c', '#262837', '#84543b', '#57516a'][index % 5],
            style: index % 5,
            accessory: Math.floor(index / 4) % 4,
            head: 0.91 + (index % 3) * 0.055,
            height: 0.91 + (index % 6) * 0.033
          };
    return {
      id,
      name,
      title,
      floor,
      k,
      personality,
      line,
      specialty,
      index,
      seat,
      home,
      appearance,
      ...home,
      yaw: 0,
      walk: 0,
      visiting: false,
      mode: '工作',
      path: [],
      wait: 0,
      sit: 0,
      buddy:
        residents.find(
          (r) => r[3] === floor && r[4] === (k + 1) % residents.filter((row) => row[3] === floor).length
        )?.[1] || residents.find((r) => r[3] === floor && r[0] !== id)[1],
      expression: 0,
      gesture: '思考',
      focus: 75,
      energy: 80,
      speed: 0,
      meeting: null,
      reserve: null,
      turn: 0,
      shift: 8 + (index % 4),
      task: '巡查「' + seat.name + '」並向' + name + '回報',
      workplace: floor + 'F · ' + seat.name + ' ' + (k + 1)
    };
  });
}
export function advance(people, player, items, t, dt, talking, hour = 10) {
  const assembling = people.some((a) => a.meeting && a.sit < 1);
  for (const a of people) {
    a.moving = false;
    const cycle = (t + a.index * 7) % 54;
    const near = distance(a, player) < 2;
    if (a.visiting) continue;
    if (a.id === talking || (near && a.mode === '交談')) {
      a.mode = '交談';
      a.yaw = Math.atan2(player.x - a.x, player.z - a.z);
      continue;
    }
    if (a.reserve && !a.path.length) {
      a.sit = 0;
      a.mode = '讓路';
      if (distance(a, a.reserve) < 0.06) continue;
      a.path = route(items, a, a.reserve);
      if (!a.path.length) continue;
    }
    if (a.meeting) {
      if (distance(a, a.meeting) < 0.007) {
        a.path = [];
        a.sit = Math.min(1, a.sit + dt * 1.6);
        a.yaw = a.meeting.yaw;
        a.mode = '會議';
        a.gesture = a.meeting.speaker ? '舉手' : '點頭';
        continue;
      }
      if (!a.path.length) {
        if (a.nextPlan > t && a.nextPlan - t < 0.3) {
          a.mode = '排隊';
          continue;
        }
        a.path = route(items, a, a.meeting, [...people, player]);
        a.nextPlan = a.path.length ? 0 : t + 0.24;
        if (!a.path.length && distance(a, a.meeting) < 0.38) a.path = [a.meeting];
      }
      if (!a.path.length) {
        a.mode = '排隊';
        continue;
      }
    }
    if (!a.path.length) {
      a.speed = 0;
      const away = distance(a, a.home) > 0.1;
      if ((!assembling && cycle >= 36 && cycle < 45 && !away) || (cycle >= 45 && away) || (cycle < 20 && away)) {
        const target = away
          ? a.home
          : a.index % 4 === 0
            ? { ...approach(items[0]), x: approach(items[0]).x + 1.5 * ((a.index % 3) - 1) }
            : { x: Math.sign(a.x || 1) * 8, z: 2 };
        a.path = route(items, a, target);
        a.mode = away ? '回工位' : a.index % 4 === 0 ? '排隊' : '走動';
      } else if (away) a.mode = '休息';
      else {
        const work =
          { terminal: '操作電腦', meeting: '會議', reading: '閱讀', shelf: '閱讀', machine: '健身' }[a.seat.kind] ||
          '工作';
        a.mode =
          (hour < a.shift || hour >= a.shift + 9) && cycle < 16
            ? '休息'
            : cycle < 6
              ? '工作'
              : cycle < 8
                ? '坐下'
                : cycle < 27
                  ? work
                  : cycle < 29
                    ? '起身'
                    : cycle < 36
                      ? '交談'
                      : '休息';
        a.sit = ['terminal', 'reading', 'desk', 'meeting', 'executive'].includes(a.seat.kind)
          ? Math.max(0, Math.min(1, (cycle - 6) / 2, (29 - cycle) / 2))
          : 0;
        a.yaw = a.sit ? Math.PI : Math.sin(t * 0.65 + a.index) * 0.42;
      }
      continue;
    }
    a.sit = Math.max(0, a.sit - dt * 2);
    if (a.sit > 0) continue;
    a.speed = Math.min(1.55, (a.speed || 0) + dt * 4, Math.sqrt(6 * distance(a, a.path.at(-1))));
    const p = a.path[0],
      d = distance(a, p),
      speed = Math.min(a.speed * dt, d) / (d || 1);
    const step = slide(a, (p.x - a.x) * speed, (p.z - a.z) * speed, items, [...people, player]);
    a.moving = step > 0.001;
    if (distance(a, p) < (a.meeting ? 0.005 : 0.025)) {
      a.path.shift();
      a.wait = 0;
    } else if (!a.moving) {
      a.wait += dt;
      a.speed = 0;
      a.mode = '讓路';
      if (a.wait > (a.meeting ? 0.18 : 1) + (a.index % 3) * 0.17) {
        a.path = route(items, a, a.path.at(-1), [...people, player]);
        a.wait = 0;
      }
    }
  }
}
export function initial(raw = {}) {
  const floor = Number(Object.hasOwn(aliases, raw.room) ? aliases[raw.room] : raw.floor);
  return {
    room: undefined,
    sound: false,
    holo: false,
    reduced: undefined,
    readOnly: false,
    visited: [],
    done: [],
    notes: '',
    watch: [],
    board: {},
    meetings: {},
    delegated: [],
    bossSuit: 0,
    audio: { mode: '一般', volume: 0.5, reverb: 0.22 },
    adjust: {},
    history: [],
    stats: { 力量: 0, 耐力: 0, 活動度: 0, 精力: 50, 專注: 50, 經驗: 0 },
    fatigue: {},
    bonusUntil: 0,
    course: null,
    quality: '標準',
    light: '自動',
    ...raw,
    ...{ floor: plans[floor - 1] ? floor : 1, version: 1 }
  };
}
export function restore(storage, key) {
  try {
    const data = JSON.parse(storage.getItem(key) || '{}');
    if (
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data) ||
      data.version > 1 ||
      ['stats', 'board', 'adjust', 'fatigue', 'audio', 'meetings'].some(
        (k) => k in data && (!data[k] || typeof data[k] !== 'object' || Array.isArray(data[k]))
      ) ||
      ('notes' in data && typeof data.notes !== 'string') ||
      ['visited', 'done', 'watch', 'history', 'delegated'].some((k) => k in data && !Array.isArray(data[k]))
    )
      throw Error();
    if (data.bossSuit != null && ![0, 1, 2].includes(data.bossSuit)) throw Error();
    for (const [n, v] of Object.entries(data.meetings || {})) {
      if (
        !plans[+n - 1]?.some((o) => o.kind === 'meeting' && o.id === v.table) ||
        !Array.isArray(v.members) ||
        v.members.some((id) => !residents.some((a) => a[0] === id && a[3] === +n)) ||
        !v.pages?.[v.page] ||
        !Array.isArray(v.decisions) ||
        !Array.isArray(v.pages) ||
        v.pages.some((p) => !['chart', 'cards', 'ink'].every((k) => Array.isArray(p[k])))
      )
        throw Error();
    }
    const state = initial(data);
    state.stats = { ...initial().stats, ...data.stats };
    return state;
  } catch {
    return { ...initial(), readOnly: true };
  }
}
export const avatar = () => ({
  ...spawn,
  id: 'player',
  yaw: Math.PI,
  walk: 0,
  moving: false,
  sit: 0,
  mode: '走動',
  appearance: { height: 1, head: 1, suit: '#eb9b37', skin: '#fac59b', hair: '#472b28', style: 2, accessory: 2 }
});

export function behavior(a, t, hour, season, state) {
  const on = hour >= a.shift && hour < a.shift + 9;
  a.energy = Math.round(93 - Math.max(0, hour - a.shift) * 2.5 - (a.index % 11) - (season === 1 ? 5 : 0));
  a.focus = Math.min(100, Math.round(a.energy * 0.63 + (on ? 27 : 9) + (state.bonusUntil > Date.now() ? 5 : 0)));
  a.progress = state.done.includes(a.id) ? 100 : state.visited.includes(a.seat.id) ? 60 : 0;
  if (a.meeting && a.sit) return;
  const acts = ['喝水', '伸展', '看手機', '思考', '整理', '點頭'];
  a.gesture = a.moving
    ? '步行'
    : a.energy < 61
      ? '呵欠'
      : a.mode === '健身'
        ? '暖身'
        : a.mode === '閱讀'
          ? '翻書'
          : a.mode === '操作電腦'
            ? '鍵盤'
            : a.mode === '會議'
              ? '舉手'
              : acts[(Math.floor(t / 5 + a.index * 0.71) + a.progress + season) % acts.length];
}
