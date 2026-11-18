/* 空白站：原圖 v3/18 的動態——鉛筆畫的雲慢慢飄、河面微波、孩子手上的燈呼吸、紙上的小鳥飛過 */
(window.SCENES = window.SCENES || {}).blank = window.SCENE = {
  name: '空白站', dir: 'blank/', vfov: 46, zn: 4.5, zf: 900, move: { x: .3, y: .1, back: .1, fwd: 1 }, skyAmt: .02,
  sprites(api) {
    const F = PFX;
    return F.all([
      F.glowAt(api, 1092, 628, 150, { color: 0xffc070, a: .3, sp: 2.2 }),
      F.birds(api, { n: 5, y: 120, color: 'rgba(80,80,84,.9)', period: 60 }),
      F.motes(api, [0, 300, 1672, 900], { n: api.phone ? 10 : 18, color: 0xffffff, a: .25, size: [2, 4], rise: 6 })
    ]);
  }
};
