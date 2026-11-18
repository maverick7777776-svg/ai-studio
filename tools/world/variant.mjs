// variant.mjs in.gltf out.glb suffix  — 只留名字以 suffix 結尾的節點（植物模型一個檔案裡排了好幾盆）
// 需要：npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions（裝在 scratch 資料夾即可）
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
const [inp, out, suf] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(inp);
for (const sc of doc.getRoot().listScenes()) for (const n of sc.listChildren()) if (!n.getName().endsWith(suf)) n.dispose(); else n.setTranslation([0, n.getTranslation()[1], 0]);
await doc.transform(prune());
await io.write(out, doc);
