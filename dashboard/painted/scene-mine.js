/* 回聲礦坑：原圖 v3/17 的動態——留聲機喇叭發出的聲波往礦坑擴散、大水晶呼吸、光塵上飄、山谷霧流、小屋煙囪冒煙 */
(window.SCENES = window.SCENES || {}).mine = window.SCENE = {
  name: '回聲礦坑', dir: 'mine/', vfov: 46, zn: 5, zf: 1500, move: { x: .25, y: .08, back: .1, fwd: .7 },
  sprites(api) {
    const F = PFX;
    return F.all([
      F.waves(api, [[190, 535], [258, 540], [318, 565], [375, 590], [430, 605], [480, 640]], [1, .12], { per: 2, a: .22, dist: 300, size: [40, 170], period: 4.2 }),
      F.glowAt(api, 1190, 640, 620, { color: 0xffc98a, a: .22, sp: 1.1 }),
      F.glowAt(api, 1455, 418, 120, { color: 0xffb060, a: .3, sp: 2.4 }),
      F.glowAt(api, 390, 785, 150, { color: 0xffb060, a: .28, sp: 3.1 }),
      F.motes(api, [1040, 430, 1380, 800], { color: 0xffdcae, a: .55 }),
      F.motes(api, [1330, 200, 1480, 700], { n: 14, color: 0xfff0d0, a: .35, rise: 8 }),
      F.mist(api, { y: [80, 130], color: 0xf0e4ee, a: [.06, .11], n: 8 }),
      F.mist(api, { n: 4, y: [0, 12], w: [40, 70], color: 0x9a8a88, a: [.18, .26], sp: [2, 4] }),
      F.halos(api, { minY: 150, max: 18, a: .1 })
    ]);
  }
};
