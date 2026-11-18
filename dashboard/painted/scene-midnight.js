/* 十二點便利站：原圖 v3/16 的動態——夜雨、濕地面漣漪與倒影晃動、燈火與時鐘光暈呼吸、前景樹葉搖 */
(window.SCENES = window.SCENES || {}).midnight = window.SCENE = {
  name: '十二點便利站', dir: 'midnight/', vfov: 46, zn: 3.2, zf: 1200, move: { x: .3, y: .1, back: .1, fwd: 1 },
  sprites(api) {
    const F = PFX;
    return F.all([
      F.rain(api, { a: .16, slant: .05 }),
      F.ripples(api, [[0, 610, 1672, 790]], { a: .16 }),
      F.halos(api, { minY: 200, max: 30, a: .12 }),
      F.glowAt(api, 712, 336, 130, { color: 0xfff0c8, a: .2, sp: .8 })
    ]);
  }
};
