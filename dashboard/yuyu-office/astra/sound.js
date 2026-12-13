// Frequency, decay, noise mix, voice priority. All sources are generated in memory.
export const voices = {
  step: [115, 0.11, 0.58, 1],
  lift: [523, 0.44, 0.02, 4],
  door: [86, 0.46, 0.75, 2],
  key: [314, 0.07, 0.22, 2],
  page: [440, 0.23, 0.95, 2],
  type: [266, 0.06, 0.44, 1],
  metal: [538, 0.27, 0.14, 2],
  weight: [98, 0.32, 0.3, 2],
  cable: [195, 0.23, 0.52, 2],
  belt: [155, 0.21, 0.85, 1],
  beat: [352, 0.12, 0.01, 3],
  coach: [417, 0.35, 0.04, 4],
  finish: [587, 0.63, 0.02, 5],
  meeting: [294, 0.28, 0.06, 3],
  room: [82, 3, 0.43, 0],
  rain: [202, 3, 1, 0],
  snow: [124, 3, 0.96, 0],
  leaf: [198, 2, 0.84, 0],
  pollen: [175, 2, 0.58, 0]
};
export function mixer(ctx, random = Math.random) {
  const out = ctx.createGain(),
    echo = ctx.createDelay(),
    wet = ctx.createGain(),
    voicesInUse = new Set(),
    last = new Map();
  out.connect(ctx.destination);
  echo.connect(wet).connect(out);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate),
    samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = 2 * random() - 1;
  let floor = 1,
    pan = 0,
    start = ctx.currentTime;
  const config = { volume: 0.5, reverb: 0.22, mode: '一般' };
  function configure(opts = {}) {
    Object.assign(config, opts);
    out.gain.setTargetAtTime(config.mode === '靜音' ? 0 : config.volume * 0.48, ctx.currentTime, 0.02);
    wet.gain.setTargetAtTime(config.reverb * (floor === 3 ? 0.24 : 0.63), ctx.currentTime, 0.04);
  }
  function release(v) {
    voicesInUse.delete(v);
    for (const n of v.nodes) n.disconnect();
  }
  function room(n) {
    for (const v of voicesInUse) {
      for (const node of v.sources) node.stop();
      release(v);
    }
    last.clear();
    floor = n;
    echo.delayTime.value = [0, 0.124, 0.061, 0.05, 0.081, 0.047, 0.135, 0.08, 0.105][n];
    configure();
  }
  function play(id, dx = 0, dz = 0, blocked = /** @type {boolean|number} */ (false), when = ctx.currentTime) {
    if (config.mode === '靜音' || !voices[id]) return;
    const [hz, duration, texture, priority] = voices[id];
    if (voicesInUse.size >= 12) {
      const v = [...voicesInUse].sort((a, b) => a.priority - b.priority)[0];
      if (priority <= v.priority) return;
      v.sources.forEach((s) => s.stop());
      release(v);
    }
    const loss = typeof blocked === 'number' ? Math.max(0, Math.min(1, blocked)) : blocked ? 0.58 : 0;
    const d = Math.hypot(dx, dz),
      repeated = when - (last.get(id) ?? -3) < 0.42;
    last.set(id, when);
    const fatigue = Math.min(1, (when - start) / 1200);
    const level =
      ((priority ? 0.23 : 0.045) *
        (repeated ? 0.58 : 1) *
        (1 - loss) *
        (1 - 0.32 * fatigue) *
        (0.85 + random() * 0.15)) /
      (1 + d * 0.34);
    const osc = ctx.createOscillator(),
      air = ctx.createBufferSource(),
      gain = ctx.createGain(),
      filter = ctx.createBiquadFilter(),
      p = ctx.createStereoPanner();
    osc.type = texture > 0.2 ? 'triangle' : 'sine';
    const pitch = hz * (0.956 + random() * 0.088) * (id === 'room' ? 1 + floor * 0.042 : 1);
    osc.frequency.setValueAtTime(pitch, when);
    osc.frequency.exponentialRampToValueAtTime(
      pitch * (['lift', 'finish', 'coach'].includes(id) ? 1.5 : 0.85),
      when + duration * 0.7
    );
    air.buffer = noise;
    p.pan.value = Math.tanh((dx * Math.cos(pan) - dz * Math.sin(pan)) / 4);
    filter.frequency.value =
      (loss ? 1750 * Math.exp(-2.12 * loss) : floor === 3 ? 2100 : floor === 6 ? 3500 : 2850) *
      (1 - fatigue * 0.46) *
      (config.mode === '專注' ? 0.63 : config.mode === '放鬆' ? 0.45 : 1);
    const partial = ctx.createOscillator(),
      harmonic = ctx.createGain();
    const bright = ['metal', 'lift', 'finish', 'coach', 'cable'].includes(id);
    partial.frequency.setValueAtTime(pitch * (id === 'metal' ? 2.17 : 1.5), when);
    partial.frequency.exponentialRampToValueAtTime(pitch * (id === 'finish' ? 2 : 1.23), when + duration * 0.73);
    harmonic.gain.value = bright ? 0.23 : 0.018;
    partial.connect(harmonic).connect(filter);
    if (['leaf', 'rain', 'snow', 'pollen', 'page', 'door', 'belt'].includes(id)) {
      filter.type = 'bandpass';
      const band = { rain: 1250, snow: 285, pollen: 690, leaf: 885, page: 1760, door: 180, belt: 415 }[id];
      const limit = filter.frequency.value;
      filter.frequency.setValueAtTime(Math.min(limit, band * 0.6), when);
      filter.frequency.linearRampToValueAtTime(Math.min(limit, band * 1.4), when + duration * 0.5);
      filter.frequency.linearRampToValueAtTime(Math.min(limit, band * 0.68), when + duration);
    }
    const tone = ctx.createGain(),
      rustle = ctx.createGain();
    tone.gain.value = 1 - texture;
    rustle.gain.value = texture;
    osc.connect(tone).connect(filter);
    air.connect(rustle).connect(filter);
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(
      level,
      when + duration * (!priority ? 0.34 : id === 'page' ? 0.42 : id === 'door' ? 0.27 : id === 'belt' ? 0.26 : 0.067)
    );
    gain.gain.exponentialRampToValueAtTime(0.00001, when + duration);
    filter.connect(gain).connect(p);
    p.connect(out);
    p.connect(echo);
    const v = {
      priority,
      sources: [osc, air, partial],
      nodes: [partial, harmonic, osc, air, tone, rustle, filter, gain, p]
    };
    voicesInUse.add(v);
    osc.onended = () => release(v);
    partial.start(when);
    partial.stop(when + duration);
    osc.start(when);
    air.start(when);
    osc.stop(when + duration);
    air.stop(when + duration);
    return { level, hz: pitch, cutoff: filter.frequency.value, pan: p.pan.value };
  }
  room(1);
  return {
    room,
    play,
    configure,
    rotate: (angle) => {
      pan = angle;
    },
    size: () => voicesInUse.size
  };
}
let bus, context;
export function unlock(state) {
  if (!state.sound) {
    bus?.configure({ mode: '靜音' });
    return;
  }
  if (!context) {
    context = new AudioContext();
    bus = mixer(context);
    bus.room(state.floor);
  }
  if (context.state === 'suspended')
    context.resume().catch(() => {
      state.sound = false;
    });
  bus.configure({ mode: '一般', ...state.audio });
}
export function sound(id, x = 0, z = 0, blocked = /** @type {boolean|number} */ (false)) {
  return bus?.play(id, x, z, blocked);
}
export function soundRoom(n) {
  bus?.room(n);
}
export function orient(a) {
  bus?.rotate(a);
}
