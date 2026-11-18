(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, world = JY.world, kit = world.kit, I = 1, grp = world.biomes[I];
grp.add(kit.buildTerrain(I)); kit.buildTrack(I);
const w = JY.makeWater(2400, 2400, { deep: JY.PAL[I].deep, ripple: JY.PAL[I].ripple, puddle: true }); w.position.set(800, world.WATER[I], 0); grp.add(w); grp.userData.water = w;
})();
