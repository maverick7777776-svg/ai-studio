// 由 tools/finance/qd-office-export.mjs 產生，請勿手改。金融角色操作量序的真實紀錄（給 3F 金融辦公室）。
window.QUANT_OPS = {
 "generated": "2026-12-14 16:43",
 "note": "真實紀錄：量序作業台在角色呼叫當下自動寫入；私人班只列次數。",
 "qd": "44701e6",
 "roster": [
  {
   "id": "analyst",
   "name": "數漂人",
   "post": "資料分析師",
   "reach": [
    "vp",
    "fund",
    "scan",
    "verify"
   ],
   "lens": "統計與驗證：用量序的量價口訣回測證據、財務體質篩、全面檢查的層級結果看樣本夠不夠、會不會是巧合"
  },
  {
   "id": "fin-chart",
   "name": "刻線師",
   "post": "圖表與關鍵價",
   "reach": [
    "levels",
    "structure",
    "patterns",
    "vp"
   ],
   "lens": "技術面：自己的關卡圖是主力，再用量序的結構型態、K 線型態、量價口訣交叉核對同一條線被幾個方法看到"
  },
  {
   "id": "fin-chief",
   "name": "觀漂令",
   "post": "漂價廳主任",
   "reach": [
    "scan",
    "rules",
    "version",
    "pack"
   ],
   "lens": "主席與總核：先看量序的全面檢查和規則手冊，再對照組員各自從量序拿的數字有沒有一致、有沒有出處與資料日期"
  },
  {
   "id": "fin-model",
   "name": "秤島匠",
   "post": "估值建模師",
   "reach": [
    "pack",
    "risk",
    "fund",
    "rules"
   ],
   "lens": "估值與模型：用量序資料包的估值與財報做三情境，用量序 calculateRisk 算每個情境的費後 R，模型和量序規則對不起來就查原因"
  },
  {
   "id": "fin-news",
   "name": "聽風使",
   "post": "重大訊息",
   "reach": [
    "pack",
    "rules"
   ],
   "lens": "消息面：先看量序資料包裡的官方公告與股利、除權息，再上網找新聞；量序沒有的事件才算自己找到的"
  },
  {
   "id": "fin-research",
   "name": "點島客",
   "post": "股票研究員",
   "reach": [
    "pack",
    "fund",
    "scan"
   ],
   "lens": "基本面：用量序資料包看月營收、財報、估值、公告，再用財務體質篩確認公司體質，不夠的才上網補"
  },
  {
   "id": "fin-watch",
   "name": "守漂哨",
   "post": "盤中異動監看",
   "reach": [
    "pack",
    "vp",
    "version"
   ],
   "lens": "籌碼與異動：用量序資料包的三大法人、融資券判斷是不是異動，用量價口訣看今天的量有沒有偏離平常"
  },
  {
   "id": "finance",
   "name": "秤契師",
   "post": "財務分析師",
   "reach": [
    "risk",
    "rules",
    "pack"
   ],
   "lens": "風控與成本：每個價位都丟量序 calculateRisk 看費後 R 和最大虧損，對照規則手冊的風控上限，超過就說不"
  },
  {
   "id": "legal",
   "name": "刻契人",
   "post": "合約與法遵",
   "reach": [
    "rules"
   ],
   "lens": "法遵：用量序 v7.1 規則手冊對照報告的用語與風控，確定沒有把研究寫成叫人買賣的指令"
  },
  {
   "id": "researcher",
   "name": "遠鏡客",
   "post": "研究員",
   "reach": [
    "pack",
    "scan"
   ],
   "lens": "產業與外部變化：用量序資料包看同業的營收與估值位置，用全面檢查的產業、總經、國際連動層找缺口再上網補"
  },
  {
   "id": "verifier",
   "name": "對跡師",
   "post": "核驗員",
   "reach": [
    "version",
    "verify",
    "pack"
   ],
   "lens": "核驗：先確認量序是最新版、量序自己的測試有沒有過，再拿別人引用的量序數字回頭重抓一次比對"
  }
 ],
 "schedule": [
  {
   "id": "0643-version",
   "time": "06:43",
   "days": "交易日",
   "title": "量序盤前版本核對＋輕巡檢",
   "lead": "verifier",
   "team": [
    "analyst"
   ]
  },
  {
   "id": "0705-us-check",
   "time": "07:05",
   "days": "交易日",
   "title": "美股收盤後檢查並調整計劃（含夜盤恐慌閘）",
   "lead": "fin-chief",
   "team": [
    "fin-news",
    "finance"
   ]
  },
  {
   "id": "0753-premarket",
   "time": "07:53",
   "days": "交易日",
   "title": "持倉盤前報告",
   "lead": "fin-chief",
   "team": [
    "fin-watch",
    "fin-chart",
    "fin-news"
   ]
  },
  {
   "id": "0831-dt-plan",
   "time": "08:31",
   "days": "交易日",
   "title": "盤前當沖計畫（當沖獨立分支，只演練）",
   "lead": "fin-watch",
   "team": [
    "fin-chart"
   ]
  },
  {
   "id": "0852-dt-paper",
   "time": "08:52",
   "days": "交易日",
   "title": "盤中即時紙上當沖（開盤前劇本＋收盤後檢討由角色寫）",
   "lead": "fin-watch",
   "team": [
    "fin-chart"
   ]
  },
  {
   "id": "0855-watch",
   "time": "08:55",
   "days": "交易日",
   "title": "持倉盤中監看（開盤前門檻＋收盤確認由角色定）",
   "lead": "fin-watch",
   "team": [
    "finance"
   ]
  },
  {
   "id": "1343-dt-replay",
   "time": "13:43",
   "days": "交易日",
   "title": "當沖收盤資料累積＋回放",
   "lead": "analyst",
   "team": [
    "finance"
   ]
  },
  {
   "id": "1613-dt-blind",
   "time": "16:13",
   "days": "交易日",
   "title": "當沖盲測演練＋檢討＋驗證",
   "lead": "fin-chart",
   "team": [
    "analyst"
   ]
  },
  {
   "id": "1817-review",
   "time": "18:17",
   "days": "交易日",
   "title": "收盤全面復盤＋修訂交易企劃（18:00～21:00）",
   "lead": "fin-chief",
   "team": [
    "fin-research",
    "fin-news",
    "fin-chart",
    "fin-watch",
    "fin-model",
    "finance"
   ]
  },
  {
   "id": "1907-six-price",
   "time": "19:07",
   "days": "交易日",
   "title": "收盤後全面量化＋兩帳戶六價表",
   "lead": "fin-chart",
   "team": [
    "fin-model",
    "finance",
    "fin-research"
   ]
  },
  {
   "id": "2137-inspect",
   "time": "21:37",
   "days": "交易日",
   "title": "量化平台每日巡檢精進優化",
   "lead": "verifier",
   "team": [
    "analyst"
   ]
  },
  {
   "id": "sat-weekly",
   "time": "週六 10:23",
   "days": "週六",
   "title": "量化平台每週深度巡檢＋Colab 回測準備",
   "lead": "analyst",
   "team": [
    "verifier"
   ]
  }
 ],
 "shifts": [
  {
   "date": "2026-12-13",
   "slot": "sat-weekly",
   "time": "週六 10:23",
   "title": "量化平台每週深度巡檢＋Colab 回測準備",
   "lead": "analyst",
   "team": [
    "verifier"
   ],
   "counts": {
    "verifier": 5
   },
   "allCalled": false
  },
  {
   "date": "2026-12-14",
   "slot": "office-2603",
   "time": "",
   "title": "大樓實測 2603（Claude 依各角色專長代操）",
   "lead": "fin-chief",
   "team": [],
   "counts": {
    "verifier": 2,
    "fin-chief": 1,
    "fin-watch": 2,
    "fin-research": 2,
    "fin-model": 2,
    "finance": 1,
    "legal": 1,
    "fin-news": 1,
    "analyst": 1,
    "fin-chart": 3,
    "researcher": 1
   },
   "allCalled": true
  },
  {
   "date": "2026-12-14",
   "slot": "1613-dt-blind",
   "time": "16:13",
   "title": "當沖盲測演練＋檢討＋驗證",
   "lead": "fin-chart",
   "team": [
    "analyst"
   ],
   "counts": {
    "analyst": 6,
    "fin-chart": 7
   },
   "allCalled": true
  }
 ],
 "calls": [
  {
   "date": "2026-12-13",
   "tw": "04:09",
   "role": "verifier",
   "name": "對跡師",
   "cmd": "version",
   "args": "",
   "qd": "0b190f0",
   "ok": true,
   "auto": false,
   "session": "2026-12-13-sat-weekly",
   "gist": "量序版本核對 2026-12-13 04:09（臺灣） - origin/main：0b190f0｜本機：0b190f0"
  },
  {
   "date": "2026-12-13",
   "tw": "04:09",
   "role": "verifier",
   "name": "對跡師",
   "cmd": "pack",
   "args": "2330",
   "qd": "0b190f0",
   "ok": true,
   "auto": false,
   "session": "2026-12-13-sat-weekly",
   "gist": "代號 : 2330 , 市場 : 上市 , 資料到 : 2026-12-11 , 最新日K : date : 2026-"
  },
  {
   "date": "2026-12-13",
   "tw": "04:09",
   "role": "verifier",
   "name": "對跡師",
   "cmd": "pack",
   "args": "2330",
   "qd": "0b190f0",
   "ok": true,
   "auto": false,
   "session": "2026-12-13-sat-weekly",
   "gist": "代號 : 2330 , 市場 : 上市 , 資料到 : 2026-12-11 , 最新日K : date : 2026-"
  },
  {
   "date": "2026-12-13",
   "tw": "04:09",
   "role": "verifier",
   "name": "對跡師",
   "cmd": "pack",
   "args": "2330",
   "qd": "0b190f0",
   "ok": true,
   "auto": false,
   "session": "2026-12-13-sat-weekly",
   "gist": "代號 : 2330 , 市場 : 上市 , 資料到 : 2026-12-11 , 最新日K : date : 2026-"
  },
  {
   "date": "2026-12-13",
   "tw": "04:09",
   "role": "verifier",
   "name": "對跡師",
   "cmd": "verify",
   "args": "",
   "qd": "0b190f0",
   "ok": true,
   "auto": false,
   "session": "2026-12-13-sat-weekly",
   "gist": "量序 提醒：量序官方要求 Node 24，目前 22.23.5 可跑但 SQLite 屬實驗功能。 量序 npm tes"
  },
  {
   "date": "2026-12-14",
   "tw": "00:09",
   "role": "verifier",
   "name": "對跡師",
   "cmd": "version",
   "args": "",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "量序 002197f，已是最新"
  },
  {
   "date": "2026-12-14",
   "tw": "00:09",
   "role": "fin-chief",
   "name": "觀漂令",
   "cmd": "version",
   "args": "",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "量序 002197f，已是最新"
  },
  {
   "date": "2026-12-14",
   "tw": "00:09",
   "role": "fin-watch",
   "name": "守漂哨",
   "cmd": "version",
   "args": "",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "量序 002197f，已是最新"
  },
  {
   "date": "2026-12-14",
   "tw": "00:09",
   "role": "fin-research",
   "name": "點島客",
   "cmd": "pack",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "資料到 12/11 收 251.5，2026/11 營收年增 +83.6%，本益比 6.85，外資 -2,616 張"
  },
  {
   "date": "2026-12-14",
   "tw": "00:09",
   "role": "fin-research",
   "name": "點島客",
   "cmd": "fund",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "財務體質篩跑完"
  },
  {
   "date": "2026-12-14",
   "tw": "00:09",
   "role": "fin-model",
   "name": "秤島匠",
   "cmd": "rules",
   "args": "",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "讀了 44 條規則（從 1.1 實盤帳別、配置與帳務 起）"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "fin-model",
   "name": "秤島匠",
   "cmd": "pack",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "資料到 12/11 收 251.5，2026/11 營收年增 +83.6%，本益比 6.85，外資 -2,616 張"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "finance",
   "name": "秤契師",
   "cmd": "rules",
   "args": "",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "讀了 44 條規則（從 1.1 實盤帳別、配置與帳務 起）"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "legal",
   "name": "刻契人",
   "cmd": "rules",
   "args": "",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "讀了 44 條規則（從 1.1 實盤帳別、配置與帳務 起）"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "fin-news",
   "name": "聽風使",
   "cmd": "pack",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "資料到 12/11 收 251.5，2026/11 營收年增 +83.6%，本益比 6.85，外資 -2,616 張"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "fin-watch",
   "name": "守漂哨",
   "cmd": "vp",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "12/11 量比 0.4、位階 0.683；沒有符合的量價口訣"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "analyst",
   "name": "數漂人",
   "cmd": "vp",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "12/11 量比 0.4、位階 0.683；沒有符合的量價口訣"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "levels",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "收 251.5（12/11），第一壓力 256.5–259.0，最後防守 231.5"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "structure",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "結構：12/08 水平阻力、12/10 水平支撐、12/10 上升趨勢線"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "patterns",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "最近型態：11/03 高檔長黑、11/05 高檔長黑"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "researcher",
   "name": "遠鏡客",
   "cmd": "pack",
   "args": "2603",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "資料到 12/11 收 251.5，2026/11 營收年增 +83.6%，本益比 6.85，外資 -2,616 張"
  },
  {
   "date": "2026-12-14",
   "tw": "00:10",
   "role": "verifier",
   "name": "對跡師",
   "cmd": "verify",
   "args": "",
   "qd": "002197f",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-office-2603",
   "gist": "量序自我檢查 3 項通過"
  },
  {
   "date": "2026-12-14",
   "tw": "16:33",
   "role": "analyst",
   "name": "數漂人",
   "cmd": "rules",
   "args": "短期",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "讀了 9 條規則（從 1.1 實盤帳別、配置與帳務 起）"
  },
  {
   "date": "2026-12-14",
   "tw": "16:33",
   "role": "analyst",
   "name": "數漂人",
   "cmd": "vp",
   "args": "3260",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "量價口訣不判定（日 K 少於 61 根，量價口訣不判定）"
  },
  {
   "date": "2026-12-14",
   "tw": "16:34",
   "role": "analyst",
   "name": "數漂人",
   "cmd": "vp",
   "args": "2887",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "12/14 量比 1.41、位階 0.049；沒有符合的量價口訣"
  },
  {
   "date": "2026-12-14",
   "tw": "16:34",
   "role": "analyst",
   "name": "數漂人",
   "cmd": "vp",
   "args": "3260",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "12/14 量比 0.79、位階 0.101；沒有符合的量價口訣"
  },
  {
   "date": "2026-12-14",
   "tw": "16:34",
   "role": "analyst",
   "name": "數漂人",
   "cmd": "vp",
   "args": "2887",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "12/14 量比 1.41、位階 0.049；沒有符合的量價口訣"
  },
  {
   "date": "2026-12-14",
   "tw": "16:35",
   "role": "analyst",
   "name": "數漂人",
   "cmd": "vp",
   "args": "6187",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "量價口訣不判定（日 K 少於 61 根，量價口訣不判定）"
  },
  {
   "date": "2026-12-14",
   "tw": "16:37",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "levels",
   "args": "3260",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "收 250.5（12/14），第一壓力 254.0，最後防守 204.0"
  },
  {
   "date": "2026-12-14",
   "tw": "16:37",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "levels",
   "args": "3260",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "收 250.5（12/14），第一壓力 254.0，最後防守 204.0"
  },
  {
   "date": "2026-12-14",
   "tw": "16:37",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "structure",
   "args": "3260",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "結構掃描沒有命中（至少 24 根已完成 K 線）"
  },
  {
   "date": "2026-12-14",
   "tw": "16:38",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "patterns",
   "args": "3260",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "近期沒有型態命中"
  },
  {
   "date": "2026-12-14",
   "tw": "16:39",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "levels",
   "args": "6187",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "收 683（12/14），第一壓力 695，最後防守 459.0"
  },
  {
   "date": "2026-12-14",
   "tw": "16:40",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "levels",
   "args": "2887",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "收 30.15（12/14），第一壓力 30.50，最後防守 27.35"
  },
  {
   "date": "2026-12-14",
   "tw": "16:40",
   "role": "fin-chart",
   "name": "刻線師",
   "cmd": "levels",
   "args": "6488",
   "qd": "44701e6",
   "ok": true,
   "auto": false,
   "session": "2026-12-14-1613-dt-blind",
   "gist": "收 491.0（12/14），第一壓力 508，最後防守 335.0"
  }
 ]
};
