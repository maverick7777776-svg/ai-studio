// Local coordinates are metres. The plan is shared by the meshes, navigation and map.
import { moves } from './exercises.js';
export const floors = [
  [
    '接待大廳',
    'LOBBY',
    '#187566',
    '#e3caa8',
    'board:任務牆 desk:接待中心 board:訪客公告 sofa:訪客洽談 plant:中庭導覽 art:量序之環 plant:公司沿革 sofa:等候區 counter:訪客登記 plant:入口花園 guide:樓層地圖'
  ],
  [
    '金融交易',
    'MARKETS',
    '#176185',
    '#97acb8',
    'screen:行情牆 terminal:QuantDesk terminal:交易台 terminal:研究一組 terminal:風險控管 terminal:策略回測 terminal:盤中追蹤 terminal:數據研究 meeting:投研會議 terminal:候選關卡 terminal:市場新聞 terminal:交易計畫 sofa:會議角'
  ],
  [
    '圖書館與金融 AI',
    'LIBRARY',
    '#925137',
    '#d5a574',
    'shelf:金融研究 shelf:運動科學 shelf:產業索引 reading:閱讀桌 terminal:金融終端 shelf:規則手冊 terminal:金融 AI 助理 reading:引用查核 reading:文獻閱覽 terminal:觀察清單 reading:研究筆記 terminal:策略與回測 plant:靜讀庭'
  ],
  [
    '策略會議',
    'STRATEGY',
    '#855076',
    '#c7b4ab',
    'board:專案牆 screen:季度簡報 board:決策白板 meeting:第一會議室 meeting:策略圓桌 meeting:決策桌 meeting:小會議室 sofa:會前交流 pod:專注艙 A pod:專注艙 B desk:會議紀錄 plant:休息角'
  ],
  [
    'AI 員工與開發',
    'STUDIO',
    '#51528e',
    '#a0afba',
    'rack:運算機房 screen:監控牆 board:任務看板 terminal:代理工位 terminal:前端開發 terminal:資料工程 terminal:產品設計 terminal:驗收測試 meeting:跨組協作 desk:視覺設計 terminal:模型開發 rack:備援機櫃 sofa:交流角'
  ],
  ['體能訓練', 'TRAINING', '#186d71', '#6c8589', ''],
  [
    '生活與社交',
    'COMMONS',
    '#a84d32',
    '#edc9a0',
    'counter:手沖咖啡 art:作品展示 board:本週活動 sofa:談天區 plant:植栽工坊 meeting:交流長桌 counter:茶席 sofa:閱讀沙發 art:展覽台 plant:溫室 sofa:午休區'
  ],
  [
    '老闆與指揮中心',
    'EXECUTIVE',
    '#324661',
    '#b08162',
    'shelf:收藏書牆 executive:老闆專席 screen:整棟總覽 sofa:貴賓接待 plant:觀景窗 meeting:決策桌 art:港灣模型 desk:秘書工作站 plant:景觀花園 sofa:會談區'
  ]
].map(([name, en, color, floor, plan], i) => ({ n: i + 1, name, en, color, floor, plan }));
export const aliases = {
  'main-hall': 1,
  lobby: 1,
  client: 1,
  parking: 1,
  logistics: 1,
  dock: 1,
  fin: 2,
  intel: 2,
  archive: 3,
  'library-original': 3,
  'library-research': 3,
  classroom: 3,
  meet: 4,
  meet2: 4,
  project: 4,
  rnd: 5,
  lab: 5,
  quality: 5,
  design: 5,
  workshop: 5,
  edit: 5,
  paint: 5,
  record: 5,
  cowork: 5,
  arena: 5,
  gym: 6,
  pantry: 7,
  lounge6: 7,
  canteen: 7,
  garden: 7,
  gallery: 7,
  boss: 8,
  myroom: 8
};
export const spawn = { x: 0, z: 7.5 };
// Each list follows the stable facility order above. Moving a seat never changes
// its interaction key. Keep a through route from the entrance to both exits.
const layout = {
  // Lobby: two reception wings around the sculpture, clear central approach.
  1: [
    [-5.6, -6],
    [0, -5.5],
    [5.6, -6],
    [-11, -1.5],
    [-5, -0.5],
    [0, -0.5],
    [5, -0.5],
    [11, -1.5],
    [-9.5, 4],
    [-4, 4],
    [8, 4]
  ],
  // Reading desks under the stacks, terminals in the east wing.
  3: [
    [-6, -6],
    [0, -6],
    [6, -6],
    [-6, -1.5],
    [6, -1.5],
    [-11, -2.5],
    [11, -2.5],
    [0, -1.5],
    [-6, 3.5],
    [6, 4],
    [-11, 3.5],
    [11, 3.5],
    [0, 4.5]
  ],
  // Two glass suites on each side of the presentation aisle.
  4: [
    [-6, -6],
    [0, -6],
    [6, -6],
    [-11, -2],
    [-5.5, -1],
    [5.5, -1],
    [11, -2],
    [0, 3.5],
    [-11, 4],
    [-5.5, 4],
    [5.5, 4],
    [11, 4]
  ],
  // Studio work islands, the stand-up table between design and engineering.
  5: [
    [-6, -6],
    [0, -6],
    [6, -6],
    [-11, -2],
    [-5.5, -1.5],
    [5.5, -1.5],
    [11, -2],
    [0, -1],
    [-11, 3],
    [-5.5, 3],
    [5.5, 3],
    [11, 3],
    [0, 4.5]
  ],
  // Café: gallery axis, café and tea stalls on opposite sides.
  7: [
    [-6, -6],
    [0, -6],
    [6, -6],
    [-11, -2],
    [-5, -0.5],
    [0, 0],
    [10, -2],
    [5, 0],
    [-9, 4],
    [-3, 5],
    [8, 5]
  ],
  // Executive suite: leave space in front of the principal desk.
  8: [
    [-6, -6],
    [0, -5.5],
    [6, -6],
    [-10, -1],
    [10, -2],
    [-4.5, 0],
    [5, -0.5],
    [10, 3.5],
    [-10, 4],
    [-3, 5]
  ]
};
export function plan(n) {
  const station = (kind, name, x, z, w, d, id = kind) => ({ kind, name, x, z, w, d, id });
  const items = [station('lift', '電梯', -11, -7.8, 3.6, 1.9), station('stairs', '樓梯', 11, -7.8, 3.6, 1.9)];
  if (n === 6) {
    const gym = [
      ...moves.map((m) => ['machine', m.name, m.id]),
      ['mat', '暖身活動度', 'warm'],
      ['locker', '更衣置物', 'locker'],
      ['counter', '營養補給', 'fuel'],
      ['desk', '教練站', 'coach'],
      ['desk', '入口評估', 'assess']
    ];
    gym.forEach(([type, name, id], i) =>
      items.push(station(type, name, ((i % 6) - 2.5) * 4.45, -4.57 + Math.floor(i / 6) * 3.48, 3.25, 1.72, id))
    );
  } else {
    floors[n - 1].plan.split(/ (?=[a-z]+:)/).forEach((p, i) => {
      const [type, name] = p.split(':');
      // The trading floor alone uses straight rows under the quote boards.
      const [x, z] = layout[n]?.[i] ?? [i < 3 ? (i - 1) * 5.6 : (((i - 3) % 5) - 2) * 5.4, i < 3 ? -6 : i < 8 ? -1 : 4];
      items.push(station(type, name, x, z, type === 'plant' ? 2.1 : 3.95, 2.25, 'f' + n + '-' + i));
    });
  }
  return items;
}
export const plans = floors.map((f) => plan(f.n));
