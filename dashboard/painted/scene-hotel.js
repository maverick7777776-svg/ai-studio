/* 飯店外觀：原圖 v3/26 的動態——雨後細雨、濕地面倒影晃動與漣漪、門口燈與窗燈呼吸、樹葉搖 */
(window.SCENES = window.SCENES || {}).hotel = window.SCENE = {
  name: '飯店', dir: 'hotel/', vfov: 46, zn: 3.2, zf: 1500, move: { x: .3, y: .1, back: .1, fwd: 1 },
  sprites(api) {
    const F = PFX;
    return F.all([
      F.rain(api, { a: .08, n: api.phone ? 40 : 80 }),
      F.ripples(api, [[400, 800, 1600, 930]], { a: .12, n: 14 }),
      F.halos(api, { minY: 250, max: 30, a: .12 }),
      F.glowAt(api, 291, 769, 120, { color: 0xffb060, a: .25, sp: 2.6 })
    ]);
  }
};
