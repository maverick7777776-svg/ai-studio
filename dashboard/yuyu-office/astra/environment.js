// The four seasons share a 24-hour Taipei clock. Debug values stay in memory.
export const seasons = ['春', '夏', '秋', '冬'];
export const climates = ['花粉', '雨', '落葉', '雪'];
export const foliage = ['#94b874', '#408576', '#c68042', '#607c73'];
export const settings = () => ({
  burst: -1000,
  hour: (Date.now() / 3600000 + 8) % 24,
  speed: 1,
  season: Math.floor(((new Date().getUTCMonth() + 10) % 12) / 3),
  weather: '自動',
  key: 1,
  rim: 1,
  ao: 1,
  fog: 1,
  dust: 1,
  exposure: 1,
  shadows: true,
  ssao: true,
  reflection: true,
  effects: true,
  holo: false,
  pbr: true,
  quality: '標準',
  reduced: false
});
export const env = settings();
export function daylight(h = env.hour) {
  const t = ((h - 6) * Math.PI) / 12,
    alt = Math.sin(t),
    sun = Math.max(0, Math.min(1, (alt + 0.22) * 2.2));
  return { sun, angle: t, twilight: Math.max(0, 1 - Math.abs(alt) * 4), night: alt < -0.08, azimuth: Math.cos(t) };
}
export function advanceTime(dt) {
  env.hour = (env.hour + (dt * env.speed) / 3600) % 24;
  return Math.floor(env.hour);
}
export const climate = () => (env.weather === '自動' ? climates[env.season] : env.weather);
export const stamp = () => [Math.floor(env.hour * 4), env.season, climate()].join('/');
export const label = () =>
  seasons[env.season] +
  '季 ' +
  [Math.floor(env.hour), Math.floor(env.hour * 60) % 60].map((n) => String(n).padStart(2, '0')).join(':');
export function pulse(kind = 'finish') {
  if (env.reduced || !env.effects || typeof document === 'undefined') return;
  const target =
    document.querySelector('dialog[open] #volume:not([hidden]),dialog[open] #lesson:not([hidden])') ||
    document.querySelector('main');
  target?.animate(
    [
      { filter: 'brightness(1.05)', transform: 'scale(1.009) translateY(1px)' },
      { transform: 'scale(1.009) translateY(1px)', offset: 0.15 },
      { transform: 'scale(1)' }
    ],
    { duration: kind === 'beat' ? 160 : 290 }
  );
  env.burst = performance.now();
}
