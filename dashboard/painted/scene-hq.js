/* 總部外觀：原圖 v3/20 的動態——遠山霧流、雲飄、鳥飛過、前景樹葉搖與飄落、燈光呼吸 */
(window.SCENES = window.SCENES || {}).hq = window.SCENE = {
  name: '總部', dir: 'hq/', vfov: 46, zn: 4, zf: 2500, move: { x: .35, y: .12, back: .1, fwd: 1.1 },
  sprites(api) {
    const F = PFX;
    return F.all([
      F.mist(api, { y: [140, 190], a: [.06, .1] }),
      F.birds(api, { y: 60, period: 70 }),
      F.leaves(api, { x: [40, 520], fall: 650, n: 5 }),
      F.halos(api, { minY: 300, max: 24, a: .1 })
    ]);
  }
};
