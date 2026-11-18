(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, world = JY.world, kit = world.kit, I = 2, grp = world.biomes[I];
grp.add(kit.buildTerrain(I)); kit.buildTrack(I);

})();
