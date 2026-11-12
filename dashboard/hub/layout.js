/* 全園區座標表（所有升級模組只讀這一份；單位公尺，原點＝主樓中心，+x 東、+z 南、y 向上）
 * 主樓的樓層與房間仍以 office3d.js 的 FLOORS 為準，這裡在執行時把它讀進來，再補上：
 *   1. 核心筒、出入口、動線的座標
 *   2. 每個房間的「功能卡」：用途、分類、怎麼用、輸入輸出、聯動部門、連接狀態
 *   3. 園區預定地（還沒蓋的樓只有位置與尺寸，外觀等設計圖核准）
 *   4. 電影導覽的鏡頭表
 * 隨機一律用 SEED，重新打開長得一樣。
 */
(function () {
'use strict';

const SEED = 20261110;
function rng(seed = SEED) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* 連接狀態：畫面上所有「能不能用」都用這五種加兩種空間狀態，不另外發明說法 */
const STATUS = {
  live:  { n: '已完成且測試通過', c: '#9fd36b' },
  setup: { n: '已實作待設定', c: '#e8c36a' },
  wait:  { n: '待外部串接', c: '#9fb0d8' },
  block: { n: '受阻', c: '#ff6b7d' },
  demo:  { n: '示範資料', c: '#a98be6' },
  scene: { n: '展示空間（有場景與角色，還沒有操作功能）', c: '#7fb6e6' },
  build: { n: '施工中', c: '#f0a060' },
};

const MAIN = {
  id: 'main', name: '餘裕之境 主樓', w: 34, d: 22, storey: 5,
  rows: { back: { z0: -10.4, z1: -1.8 }, front: { z0: 1.8, z1: 10.4 }, corridor: { z0: -1.8, z1: 1.8 } },
  roomsX: { x0: -16.5, x1: 13.5 },
  core: { elevator: { x: 15.2, z: -2.9, cars: 3, note: '三部電梯，東側電梯廳' }, stair: { x: 15.2, z: 3.2, note: '預定：電梯廳南側樓梯間（第 4 批）' } },
  entrances: [{ id: 'gate', name: '南面正門', x: 0, z: 11, floor: '1F' }, { id: 'east', name: '東側車道入口', x: 17, z: 0, floor: 'B1' }],
  flow: '正門 → 1F 接待大廳 → 中央走廊 → 東側電梯廳 → 各層走廊 → 房間',
};

/* 園區預定地：主樓四周。位置先定下來，讓之後的程式都讀同一份；外觀要等設計圖給 Quan 看過才蓋 */
const CAMPUS = [
  { id: 'brand', name: '品牌設計樓', x: -46, z: 2, w: 18, d: 14, floors: 4, link: '2F 空橋接主樓西側', use: '品牌十項工作台、公司入場動畫起點、一樓櫥窗展示當月 Logo', batch: 3, status: 'build' },
  { id: 'gallery', name: '展覽館', x: 46, z: 4, w: 20, d: 14, floors: 2, link: '東側有頂連廊', use: '每季策展、年底代表作；牆上掛作品庫裡的真作品', batch: 4, status: 'build' },
  { id: 'canteen', name: '食堂館（世界料理中心）', x: -44, z: -30, w: 20, d: 14, floors: 2, link: '西北連廊', use: '頂級廚房、員工餐廳、露台、拍料理影片的廚房棚', batch: 2, status: 'build' },
  { id: 'life', name: '員工生活館', x: 44, z: -30, w: 20, d: 14, floors: 3, link: '東北連廊', use: '宿舍、遊戲室、健身、興趣社團；角色下班的去處', batch: 4, status: 'build' },
  { id: 'plaza', name: '中央廣場', x: 0, z: 34, w: 40, d: 18, floors: 0, link: '正門南側', use: '節日市集、戶外活動、入場動畫終點', batch: 4, status: 'build' },
];

/* 功能卡：key＝房間 id。cat＝功能分類；use＝用途；how＝怎麼用；quick＝快速開始；in／out＝輸入與輸出；
 * depts＝聯動部門；st＝連接狀態；kw＝搜尋用的說法；href＝有獨立頁面時的連結；batch＝第幾批會升級 */
const Z = {
  tanks:    { cat: '機電', use: '大樓水箱與供水', how: '點進來看設備', st: 'scene', kw: '水箱 供水 機房' },
  pumps:    { cat: '機電', use: '加壓機房', how: '點進來看設備', st: 'scene', kw: '加壓 機房 幫浦' },
  elec:     { cat: '機電', use: '電氣室；之後放「能力伺服器櫃」，每個工具一顆燈顯示連接狀態', how: '第 4 批完成後，點機櫃看每個工具是否可用', st: 'build', batch: 4, kw: '電氣 伺服器 能力目錄 工具狀態 服務狀態 skill 技能' },
  parking:  { cat: '後勤', use: '停車場', how: '點進來看', st: 'scene', kw: '停車 車位' },
  logistics:{ cat: '後勤', use: '物流備品；之後改成食材倉與冷藏庫，採購角色來這裡點貨', how: '第 2 批完成後，庫存數字跟每日菜單連動', st: 'build', batch: 2, kw: '備品 庫存 食材 倉庫 採買 冰箱' },
  mailroom: { cat: '後勤', use: '收發室；之後放「提案信箱」，角色與你的點子都投這裡', how: '現在可以在「指南 → 任務 → 提案」看真實提案', st: 'live', kw: '收發 信箱 提案 點子 建議' },
  contest:  { cat: '活動', use: '活動舞台：創意大賽、發表、慶祝', how: '點進來看舞台；創意大賽結果在編年史', st: 'scene', depts: ['全公司'], kw: '舞台 比賽 創意大賽 活動 慶祝 發表' },
  client:   { cat: '洽談', use: '訪客洽談的靜音包廂，臨時的會也在這裡', how: '角色會自己來這裡開臨時會', st: 'scene', kw: '訪客 洽談 包廂 客戶 開會' },
  gallery1: { cat: '作品', use: '作品展示牆：每個角色做過的方案、作品、想法', how: '打開「指南 → 作品」看 memory/works 裡登記的真作品', quick: '指南 → 作品', out: '作品清單（作者、日期、類別、說明）', st: 'live', depts: ['全公司'], kw: '作品 展示 作品集 作品庫 成果 展覽 收藏' },
  lobby:    { cat: '接待', use: '接待大廳；總管服務台預定設在這裡', how: '從正門進來的第一站。現在可以從「指南」開始', quick: '按右上角「指南」', st: 'live', kw: '大廳 接待 總管 入口 開始 新手 導覽 今天' },
  classroom:{ cat: '學習', use: 'AI 學習教室', how: '點進來看；「學習」情境模式第 4 批加入', st: 'scene', batch: 4, kw: '學習 教室 上課 課程' },
  meet:     { cat: '會議', use: '會議室：每天自動排預約，時間到相關的人會進來開會', how: '點會議室門口的牌子看今天預約', st: 'live', depts: ['全公司'], kw: '會議 開會 預約 行程' },
  workshop: { cat: '學習', use: 'AI 實作教室', how: '點進來看', st: 'scene', kw: '實作 教室 練習' },
  meet2:    { cat: '會議', use: '小會議室：同樣走預約；簡報演練與模擬問答之後在這裡', how: '點門口的牌子看預約', st: 'live', kw: '小會議室 預約 演練 模擬問答' },
  archive:  { cat: '研究', use: '投資研究圖書館：每日台股復盤、研究筆記的歸檔處', how: '復盤檔在 finance/股市複盤/；只研究，不給買賣建議', st: 'scene', depts: ['金融辦公室', '分析區'], kw: '圖書館 研究 復盤 台股 股市 筆記 資料' },
  intel:    { cat: '研究', use: '分析區：資料分析、研究、財務分析', how: '點角色看他們手上的工作', st: 'scene', depts: ['金融辦公室'], kw: '分析 資料 統計 研究員 財務' },
  fin:      { cat: '金融', use: '金融辦公室（漂價廳）：看盤研究、證交所資料。只研究，不給買賣建議，不自動下單', how: '打開操盤研究室頁面', quick: '開啟操盤研究室', href: 'trading-room.html', in: '證交所公開資料', out: '研究筆記與圖表', st: 'live', depts: ['分析區', '圖書館'], kw: '金融 股票 看盤 操盤 漂價廳 台股 行情 均線' },
  rnd:      { cat: '開發', use: 'AI 開發區：架構、前端、後端', how: '點角色看他們手上的工作', st: 'scene', depts: ['驗證品管區'], kw: '開發 工程師 程式 前端 後端 架構' },
  lab:      { cat: '開發', use: '測試實驗室', how: '點進來看', st: 'scene', kw: '測試 實驗 驗證' },
  quality:  { cat: '品管', use: '驗證品管區：盤點、核驗、測試、審查、守門、法遵', how: '點角色看最近的工作紀錄；真實紀錄在「指南 → 任務 → 工作室紀錄」', st: 'live', depts: ['AI 開發區'], kw: '品管 驗證 審查 盤點 核驗 守門 法遵 合約' },
  design:   { cat: '創作', use: '內容創作工作室（綠幕）', how: '點角色看他們手上的工作', st: 'scene', depts: ['繪畫室', '後製剪輯室'], kw: '創作 內容 綠幕 拍攝 設計 文案 行銷' },
  edit:     { cat: '創作', use: '後製剪輯室；料理教學影片的分鏡之後在這裡', how: '第 2 批完成後可看每日料理的分鏡與字幕', st: 'build', batch: 2, kw: '剪輯 後製 影片 分鏡 字幕' },
  paint:    { cat: '創作', use: '繪畫室：畫師有靈感就出圖，你點頭才生產成辦公室裡的角色或物品', how: '我想製作角色：告訴畫師主題，圖先給你看', quick: '在對話裡說「請畫師畫…」', in: '主題或靈感', out: '圖稿（等你核准）→ 角色或物品', st: 'setup', depts: ['內容創作工作室'], kw: '畫 繪畫 角色 製作角色 新角色 畫師 出圖 插畫 小雲' },
  record:   { cat: '音樂', use: '錄音室：公司配樂（22 首原創，依時段與季節選曲）；音量控台第 2 批搬進來', how: '現在用右上角 ♪ 調音量、點 ♪ 靜音', quick: '右上角 ♪', st: 'live', batch: 2, kw: '音樂 錄音 音量 配樂 歌 靜音 聲音' },
  project:  { cat: '專案', use: '共享工作區：專案管理、產品、提案、客服', how: '點角色看手上的專案；任務看板在「指南 → 任務」', quick: '指南 → 任務', st: 'live', depts: ['全公司'], kw: '專案 任務 看板 進度 派工 待辦 經理' },
  cowork:   { cat: '共享', use: '開放座位', how: '點進來看', st: 'scene', kw: '開放 座位 共享' },
  pantry:   { cat: '生活', use: '咖啡吧：角色休息、閒聊的地方', how: '點進來看大家在聊什麼', st: 'scene', kw: '咖啡 茶水間 休息 聊天 點心' },
  lounge6:  { cat: '生活', use: '交誼區', how: '點進來看', st: 'scene', kw: '交誼 休息 沙發' },
  spirit:   { cat: '管理', use: '點靈室：工作室管理、角色的覺醒與考核', how: '點點墨師看資料', st: 'scene', kw: '點靈 考核 管理 覺醒 人事' },
  flex:     { cat: '簡報', use: '彈性辦公區；預定改成簡報樓層的內容設計區（架構、講稿、教授審查、模擬問答）', how: '第 3 批完成後從這裡開始做簡報', st: 'build', batch: 3, kw: '簡報 投影片 講稿 報告 上台 作業 課堂' },
  flex2:    { cat: '簡報', use: '擴充預留區；預定改成素材工坊（動態背景、Icon、簡報元件）', how: '第 3 批完成後可產生並下載素材', st: 'build', batch: 3, kw: '素材 動態背景 icon 圖示 簡報元件 圖表 下載' },
  boss:     { cat: '管理', use: '老闆辦公室', how: '點大掌錨看資料', st: 'scene', kw: '老闆 決策 大掌錨' },
  myroom:   { cat: '個人', use: '你的個人靜修書房', how: '點進來看', st: 'scene', kw: '書房 靜修 個人 我的房間' },
  dining:   { cat: '生活', use: '家庭餐飲（你的私人空間）。全公司員工餐會另外設在世界料理中心', how: '每日菜單第 2 批完成後可在「指南」搜尋「今天菜單」', st: 'build', batch: 2, kw: '餐 吃飯 廚房 菜單 料理 今天菜單 食譜 員工餐 煮' },
  rest:     { cat: '生活', use: '休憩區', how: '點進來看', st: 'scene', kw: '休息 休憩 放鬆' },
  solar:    { cat: '機電', use: '太陽能板', how: '點進來看', st: 'scene', kw: '太陽能 屋頂' },
  mech:     { cat: '機電', use: '機電設備', how: '點進來看', st: 'scene', kw: '機電 設備 空調' },
  garden:   { cat: '生活', use: '屋頂花園；之後當活動空間（慶生、節日、看夜景）', how: '點進來看；晚上有夜景', st: 'scene', batch: 4, kw: '花園 屋頂 夜景 活動 慶生 節日' },
};

/* 不是房間的功能（搜尋也找得到） */
const FEATURES = [
  { id: 'tour', name: '電影導覽', use: '用 9 顆鏡頭帶你看完整棟樓，從小東西的特寫拉到全景', kw: '導覽 參觀 介紹 帶我看 電影 鏡頭 開場', st: 'live', act: 'tour' },
  { id: 'map', name: '功能地圖', use: '每層樓每個房間做什麼、怎麼用、能不能用', kw: '地圖 樓層 功能 在哪 哪一層 用途', st: 'live', act: 'tab:map' },
  { id: 'tasks', name: '任務看板', use: '建立任務、拆成小步驟、派給角色、看進度與成果', kw: '任務 派工 待辦 進度 交辦 幫我做 工作', st: 'live', act: 'tab:tasks' },
  { id: 'roles', name: '角色卡', use: '每個角色的個性、專長、價值觀、目標與記憶；記憶可以改、可以刪', kw: '角色 員工 同事 個性 記憶 誰 人物', st: 'live', act: 'tab:roles' },
  { id: 'works', name: '作品庫', use: '所有角色登記過的方案、作品、想法', kw: '作品 成果 作品集 收藏', st: 'live', act: 'tab:works' },
  { id: 'backup', name: '備份與還原', use: '把你的任務、記憶、設定匯出成一個檔案，換裝置時匯入', kw: '備份 匯出 匯入 還原 搬家 換手機 換電腦', st: 'live', act: 'tab:settings' },
  { id: 'clock', name: '世界時鐘', use: '暫停、×1、×10、×60，看一天怎麼過；任務與排程一律用真實台灣時間，不受它影響', kw: '時間 時鐘 快轉 暫停 日夜 晚上 白天', st: 'live', act: 'none' },
  { id: 'menu', name: '每日菜單', use: '每天依台灣時間從全球菜系抽一道菜，附完整食譜與員工餐流程', kw: '今天菜單 今日菜單 菜單 吃什麼 食譜 料理 煮菜 員工餐', st: 'build', batch: 2, act: 'room:dining' },
  { id: 'volume', name: '互動音量滑桿', use: '大樓剖面主題的音量滑桿，音樂、環境音、語音、影片四軌分開調', kw: '音量 滑桿 聲音 大小聲 靜音', st: 'build', batch: 2, act: 'room:record' },
  { id: 'brand', name: '品牌設計樓', use: '品牌套件、網站首頁、社群套件等十項工作台', kw: '品牌 logo 標誌 配色 網站 社群 作品集 提案 資訊圖表 商店 計算器', st: 'build', batch: 3, act: 'none' },
  { id: 'slides', name: '簡報樓層', use: '簡報內容流程與素材工坊三套生成器', kw: '簡報 投影片 動態背景 icon 元件 報告', st: 'build', batch: 3, act: 'room:flex' },
  { id: 'ai-chat', name: '角色即時 AI 對話', use: '讓角色真的用 AI 思考與回話', kw: 'ai 對話 聊天 問角色 語音', st: 'wait', act: 'none', note: '需要 Claude API 金鑰與一個小後端，金鑰不能放在網頁裡' },
];

/* 電影導覽鏡頭表：每顆鏡頭從一個小東西的特寫開始，慢慢拉遠。fi＝樓層標籤、room＝房間 id、
 * from／to＝{ zoom 倍率（相對整層視角）、az 方位角、pol 俯角、dx/dz 相對房間中心的偏移 }、sec＝秒數 */
const TOUR = [
  { fi: '1F', room: 'lobby', title: '接待大廳', line: '從正門進來，這裡是餘裕之境的第一站。', from: { zoom: 4.2, az: 0.35, pol: 1.15, dx: 2 }, to: { zoom: 1.5, az: 0.75, pol: 0.95 }, sec: 7 },
  { fi: '1F', room: 'gallery1', title: '作品展示牆', line: '每個角色做過的方案、作品、想法，都登記在這面牆。', from: { zoom: 4.6, az: 1.2, pol: 1.2 }, to: { zoom: 1.7, az: 0.6, pol: 0.9 }, sec: 6 },
  { fi: '3F', room: 'fin', title: '金融辦公室', line: '只研究、不給買賣建議。每天的台股復盤從這裡出來。', from: { zoom: 4.4, az: -0.3, pol: 1.2, dx: -4 }, to: { zoom: 1.4, az: 0.5, pol: 0.95 }, sec: 7 },
  { fi: '4F', room: 'rnd', title: 'AI 開發區', line: '架構、前端、後端。做完要先過樓下品管那一關。', from: { zoom: 4.5, az: 1.0, pol: 1.25 }, to: { zoom: 1.5, az: 0.4, pol: 0.9 }, sec: 6 },
  { fi: '5F', room: 'paint', title: '繪畫室', line: '畫師有靈感就動筆，圖先給你看，你點頭才變成這裡真正的角色。', from: { zoom: 4.8, az: -0.5, pol: 1.2 }, to: { zoom: 1.7, az: 0.3, pol: 0.95 }, sec: 7 },
  { fi: '6F', room: 'pantry', title: '咖啡吧', line: '大家休息、閒聊的地方。很多點子其實是在這裡聊出來的。', from: { zoom: 5, az: 0.9, pol: 1.25, dx: 1 }, to: { zoom: 1.6, az: 0.2, pol: 0.9 }, sec: 6 },
  { fi: '8F', room: 'myroom', title: '你的靜修書房', line: '這一間是留給你的。', from: { zoom: 4.4, az: -0.2, pol: 1.15 }, to: { zoom: 1.6, az: 0.6, pol: 0.95 }, sec: 5 },
  { fi: 'RF', room: 'garden', title: '屋頂花園', line: '忙完一天，上來吹吹風。', from: { zoom: 4.2, az: 1.4, pol: 1.3 }, to: { zoom: 1.2, az: 0.8, pol: 1.0 }, sec: 6 },
  { fi: null, title: '餘裕之境', line: '十一層樓、三十多位同事。想去哪裡，打開「指南」找就可以。', from: { zoom: 2.4, az: -0.6, pol: 1.25 }, to: { zoom: 1, az: Math.PI / 4, pol: 0.95 }, sec: 9 },
];

window.HUB_LAYOUT = { SEED, rng, STATUS, MAIN, CAMPUS, ZONES: Z, FEATURES, TOUR };
})();
