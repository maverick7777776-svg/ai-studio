from pathlib import Path
import csv,html,json,os,collections as co,base64,statistics as st,math
root=Path(__file__).resolve().parent.parent
ev=root/'evidence';D=root/'docs'
J=lambda p:json.loads(p.read_text())
def read(k):return J(ev/(k+'.json'))
R=J(root/'assets/rooms.json');N=J(root/'assets/nodes.json')
esc=lambda s:html.escape(str(s))
def page(title,body):
 return """<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>"""+esc(title)+"""</title><style>
 :root{--d:#103442;--teal:#0a7367;--light:#f7f6ee;--gold:#ffcd75}*{box-sizing:border-box}
 body{background:#e9efeb;margin:0;color:var(--d);font:16px/1.7 system-ui,"Microsoft JhengHei",sans-serif;letter-spacing:.01em}header{background:var(--d);color:#fafff9;border-bottom:6px solid #189681}header div,main{width:min(1220px,94%);margin:auto}header div{padding:42px 0 38px}
 h1,h2,h3,p{margin:0}h1{font-size:clamp(31px,5vw,56px);line-height:1.25;letter-spacing:.04em;margin:8px 0 14px}h2{font-size:clamp(23px,3vw,32px);margin:28px 0 14px}h3{font-size:20px;margin:14px 0 6px}p{margin:5px 0 12px}small{font-size:14px;font-weight:600;line-height:1.55;color:#42616a}
 header b{letter-spacing:.18em;color:var(--gold)}header p{max-width:875px}main{padding:20px 0 100px}
 section,details{background:white;border:1px solid #c8dad3;box-shadow:0 6px 19px #173a3010;border-radius:19px;padding:clamp(15px,2vw,28px);margin:14px 0;scroll-margin-top:90px}
 section h2{margin-top:0}strong{color:var(--teal)}article{border-radius:14px;background:#fff0ce;border-left:6px solid #db872c;padding:17px;margin-top:14px}
 figure{margin:0}img{max-width:100%;height:auto;border-radius:10px;display:block;width:100%}a{text-decoration:none;color:#035d5e}figcaption{font-size:14px;color:#3c5862;margin:4px 0 10px}
 .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.trip{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.pair{display:grid;grid-template-columns:3.09fr 1fr;gap:8px;align-items:start}
 .numbers{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.numbers div{padding:18px;background:#fff;border-radius:15px;font-weight:650}.numbers b{display:block;font-size:30px;color:var(--teal)}
 .scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;font-size:15px}td,th{border-bottom:1px solid #d2dfd6;padding:10px;text-align:left;vertical-align:top}th{background:#164551;color:white;white-space:nowrap}tr:nth-child(even){background:#f2f8f3}
 button,select,input,.tag{font:inherit;min-height:44px;border:1px solid #b3cbc3;border-radius:11px;padding:7px 11px;background:white;color:var(--d);max-width:100%}
 select,button,summary{cursor:pointer}summary{font-weight:750;color:var(--teal)}nav{position:sticky;top:0;z-index:2;padding:10px;background:#e9efebee;display:flex;flex-wrap:wrap;gap:7px;align-items:center}.tag{display:inline-block;background:var(--teal);color:white;font-weight:700;border:none}b.pill{color:#996026;background:#feebc1;border-radius:8px;font-size:14px;padding:5px 10px}
 @media(max-width:710px){.grid{grid-template-columns:1fr}.trip,.numbers{grid-template-columns:1fr 1fr}.pair{grid-template-columns:2fr 1fr}nav{position:static}.numbers div{padding:13px}.numbers b{font-size:24px}th,td{padding:8px}section,details{padding:13px}h2{line-height:1.4}header div{padding:24px 0 18px}}
 @media print{nav{display:none}body{background:white;font-size:11pt}section{box-shadow:none;border:none}figure,tr{break-inside:avoid}}
 </style></head><body><header><div><b>SUNBAY　／　R02　　3D　　•　　2026.12.22</b><h1>"""+esc(title)+'</h1>'+body+'</main></body></html>'
def table(head,rows):
 return '<div class="scroll"><table><thead><tr>'+''.join('<th>'+esc(x)+'</th>'for x in head)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+esc(t)+'</td>'for t in row)+'</tr>'for row in rows)+'</tbody></table></div>'
def roll(items):return '<div class="numbers">'+''.join('<div><b>'+str(v)+'</b>'+t+'</div>'for v,t in items)+'</div>'
def photo(path,title,embed=False):
 f=ev/path
 if not f.exists():return ''
 src='data:image/jpeg;base64,'+base64.b64encode(f.read_bytes()).decode() if embed else 'evidence/'+path
 img='<img loading="lazy" src="'+src+'" alt="'+esc(title)+'">'
 return '<figure>'+(img if embed else '<a href="'+src+'" target="_blank">'+img+'</a>')+'<figcaption>'+esc(title)+'</figcaption></figure>'
def duo(k,title):
 return '<div class="pair">'+''.join(photo(dev+'/'+k+'.jpg',title+v)for dev,v in [('desk',' • 桌機'),('phone',' • 直式觸控模擬')])+'</div>'
def gallery():
 m='<p>選擇區號，放大照片核對工位。每區含 1200 × 840 桌機、390 × 844 手機尺寸與七姿態。畫面來自本機瀏覽器。手機為視窗與觸控模擬。</p></div></header><main>'
 m+='<nav><select id="jump" aria-label="到區域" onchange="location.hash=this.value"><option>選擇區域</option>'+''.join('<option value="z'+r['no']+'">'+r['no']+'　'+r['name']+'</option>' for r in R)+'</select><a class="tag" href="#actors">角色</a><a class="tag" href="#ui">操作</a><a class="tag" href="#door">大廳門</a><a class="tag" href="Sunbay-Test.html">實測</a><a class="tag" href="Sunbay-World.html">進入遊戲</a></nav>'
 m+=roll([(26,'分館'),(208,'室內雙尺寸畫面'),(57,'同骨架角色'),(645,'逐站交件')])
 m+='<section><h2>全區索引</h2><div class="trip">'+''.join('<a class="tag" href="#z'+r['no']+'">'+r['no']+'　'+r['name']+'　S'+str(r['s'])+'</a>'for r in R)+'</div></section>'
 for r in R:
  k=r['no'];i=r['id'];m+='<section id="z'+k+'"><small>SEASON '+str(r['s'])+'　／　'+r['spot']+'　 •　'+r['shape']+'</small><h2>'+k+'　'+r['name']+'</h2>'
  if i:m+='<p>'+r['purpose']+'。'+str(sum(n['area']==i for n in N))+' 個節點　／　'+str(len(r['items']))+' 個定位碼</p><p><strong>'+' → '.join(t['n'] for t in r['items'][:5])+'</strong></p>'
  m+=duo(k+'-view','全室'if i else'戶外')+'<details><summary>鳥瞰、剖面、近景、姿態與測試截圖</summary>'+duo(k+'-bird','鳥瞰')
  if i:m+=duo(k+'-cut','剖面')+duo(k+'-close','出生位置近景')+photo('poses/Room-'+k+'.jpg','同一角色逐姿態展示。固定時間與鏡頭，僅切換骨架姿態。')+duoPerf(k)
  if i>=15:m+='<div class="grid">'+photo('process/'+k+'-route.jpg','進出料與流程實走後的物流參考線')+photo('process/'+k+'-out.jpg','批次交件與上游單據')+'</div>'
  m+='</details><a href="#top" onclick="window.scrollTo(0,0)">回索引 ↑</a></section>'
 m+='<section id="actors"><h2>57 位角色 × 七姿態</h2><p>使用遊戲模型逐一隔離渲染。此頁用來檢查骨架比例，因此不顯示工位家具。實際坐席與工作場景請看各區原圖。</p>'+''.join(photo('poses/Q-%02d.jpg'%i,'角色編號 '+str(i)+' 至 '+str(min(i+7,56)))for i in range(0,57,8))+photo('seated.jpg','02 主聆聽椅 • 入座後')+'</section>'
 m+='<section id="ui"><h2>互動與設定</h2>'
 for k,title in [('chat','交談資訊'),('node','研究節點'),('bars','OHLC 與量'),('music','曲目與播放控制'),('books','搜尋書目'),('shelf','書架定位'),('MEP','機電投影'),('contrast','放大與高對比'),('night','夜間降雨')]:
  m+='<div class="pair">'+''.join(photo(k+'-'+d+'.jpg',title+' • '+d)for d in ['desk','phone'])+'</div>'
 m+='</section><section id="door"><h2>01 南門 → 00 廣場</h2><div class="grid">'+''.join(photo('gate-%02d.jpg'%i,'步進第 '+str(1+i*8)+' 幀')for i in range(7))+'</div></section>'
 m+='<section><h2>WebGL 補測</h2><div class="grid">'+''.join(photo('gpu-%02d.jpg'%k,'SwiftShader • '+R[k]['name'])for k in [1,4,15,21])+'</div></section>'
 (root/'Gallery.html').write_text(page('逐區驗收圖集',m))
def duoPerf(k):return '<div class="pair">'+''.join(photo('perf/'+v+'-'+k+'.jpg','效能取樣實景 • '+v)for v in ['desk','phone'])+'</div>'

def report():
 p=[read('perf-'+d) for d in ('desk','phone')]
 a,b=p;stats=[v['summary']for v in p]
 walk=read('walk');qa=read('poses');e1=read('production')
 F=lambda q:round(q,2)
 tests=[
 ['01　Q 版人物','逐人量站姿包圍盒、每人七姿態及逐區玩家七姿態。目標約 1.84 頭身。','57/57 地面站姿 1.844–1.850。399 個角色姿態、182 個區域姿態。坐下與工作保留頭部、改變腿與骨盆。','通過模型及姿態檢查','poses.json、poses/、seated.jpg'],
 ['02　六廠','核對 15–20 殼線、進出料與工序。從西側走至五個操作點、復歸、交批、走到東側。每廠須全到達。','6/6 廠，30 站，1,888 次導航步進。六廠各有全室、俯視、剖面、路線與放行帳。全園 26 區同流程也通過。','通過','production.json、process/、R02-Shell.csv'],
 ['03　真日 K','原網頁重取 8 檔各 20 日，原字串、交易日期、OHLC 與量均須相符。兩種尺寸驗 5／10／20 日及游標。','160/160 原列相符，320/320 畫面讀值相符。聚財網二手快照，原表量值。首取至 12/21，12/22 複核。未取得交易所完整原檔。','通過公開快照範圍','source-1222.json、market-*.json、Market-160.csv'],
 ['04　圖書','原組別名冊與筆數須相符，搜尋、篩選、架面、借還、收藏、重開、拒絕缺欄與重複、暫存匯入。','原記憶 0/167、原館藏 0/8046。另有 338 筆真實工作室目錄，入架 338，缺摘要 3。桌機、手機功能通過。','未達 167＋8046、待老闆提供原檔','library-*.json、Catalog-338.csv、Sources.md'],
 ['05　音樂','逐首使用者啟播，Web Audio 必須 running、時間前進、分析器 RMS 大於零。全曲數位緩衝抽樣指紋不得重複。','19/19 本機合成曲 × 2 種尺寸。逐首啟播取樣，非聽完整曲。每端另測暫停、續播、上下首、音量、拖曳、循環及隨機狀態。','替代音源播放通過，舊曲單待核','audio-*.json、controls-*.json、Music-19.csv'],
 ['06　避障','每區 900 秒模擬，20 Hz。室內 6 位巡行、室外 4 位。連續 3 秒有路未動或門邊逗留即計失敗。','2,880,000 人次步進，18,218 次抵達。有效格外、卡住、門口逾時、重算各 0。168 條線逐點走完，15 處植栽中心拒入。','通過固定障礙及門測試','walk.json、walk-before.json、door.json、portals.json、gate-*.jpg'],
 ['07　效能','均衡畫質、5 人同場、保留工位。26 區各 25 幀，另每端留區約 60 秒。觀察 30 FPS 及跨區中位數 1 秒。','桌機／直式平均 '+str(stats[0]['avg_fps'])+'／'+str(stats[1]['avg_fps'])+' FPS。最低 '+str(stats[0]['min_fps'])+'／'+str(stats[1]['min_fps'])+'。有短暫掉幀。','已量測，流暢度與實機保留','perf-desk.json、perf-phone.json、perf/']
 ]
 def export(name,h,rows):
  with (D/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows([h]+rows)
 headers=['驗收項目','方法與條件','結果','判定','證據']
 export('Seven',headers,tests)
 m='<p>兩季共用遊戲、同一份本機進度。依核准圖紙轉製，執行結果及原始資料缺口分列。測試環境為 Chromium 143 無頭瀏覽器，離線本機檔案。</p></div></header><main>'
 m+=roll([('26 + 1','分館與戶外'),('1,614','可查定位碼'),('645 / 645','逐節點交件'),('57','Q 版角色')])
 m+='<article><b>核准前保留</b>　未達 167＋8046、待老闆提供原檔。19 首為原創替代器樂。手機是觸控模擬，未用實體手機。此版供逐區審看，沒有遠端變更。</article>'
 m+='<section><div class="pair">'+photo('desk/01-view.jpg','01　中央主樓 • 桌機',True)+photo('phone/01-view.jpg','01　直式模擬',True)+'</div>'
 m+='<h2>七項驗收</h2>'+table(headers,tests)+'</section>'
 m+='<section><h2>對圖與遊戲進度</h2><p>R02 表 06 與成品逐區比對 26 組外殼、52 翼、104 門軸、76 窗、195 梁及 183 個柱與隔間條目，位置與表值相符。表 02、13 核對平面中心、尺寸與編號，739 落地、459 頂掛、416 附著。1,614 筆開卡和 739 個操作面路徑可達，124 個共享工位以互鎖阻擋檢修衝突。</p>'
 m+='<p>第一季 30 鏈 235 節點，第二季 61 鏈 410 節點。每筆實際從對應工位開啟，先送空指標確認阻擋，再選正確欄位，檢查前置產物、產出及重載。645 筆全通過。課程序季跟場景季別分開統計。此結果表示遊戲交件可運作，來源可信度仍按每列證據等級。新開遊戲從零進度開始。</p>'
 m+='<p>26 區各 5 個主工序，130 次核對，26 次故障與復歸，重載保留 26 張批次。另有桌機與直式各 16 項操作檢查、15 項專屬活動檢查。畫面、互動和幾何檢查分開執行，沒有把圖紙落位當作獨立功能實測。</p>'+photo('poses/Room-15.jpg','15　晶片封裝廠 • 同一骨架的七姿態，使用測試介面固定相位',True)+'</section>'
 m+='<section><h2>真實幀時與記憶體</h2>'
 pr=[]
 for k,v in enumerate(p):
  s=v['summary'];g=v['long']
  pr.append(['桌機'if not k else'手機尺寸',str(v['size'][0])+' × '+str(v['size'][1]),round(v['cold_ms']),s['avg_fps'],s['min_fps'],s['median_switch_ms'],s['median_cross_ms'],max(r['switch_ms']for r in v['rows']),s['max_heap'],v['heap_after_gc_MiB'],s['long_fps'],sum(r['over100']for r in g)])
 m+=table(['範圍','CSS px','啟動 ms','均 FPS','低 FPS','切區中位 ms','跨季中位 ms','最慢 ms','JS峰值 MiB','回收後 MiB','久留 FPS','久留逾100ms幀'],pr)
 m+='<p>兩端均為 CPU 軟體三角面繪圖。啟動測檔案導航至首次繪製後的回呼，排除開瀏覽器。切區含建模至下一個繪圖回呼。每區另過兩幀再收 25 個幀間隔，平均以總幀數除以總秒數，最低取最長單幀的倒數。逐區切換包含場景季別，與節點解鎖另測。每區留存同輪實景。</p><p>各端在 20 總裝廠持續移動 6 × 10 秒。記憶體為 CDP Runtime.getHeapUsage 的 JavaScript 堆抽樣峰值，未含 GPU、Canvas 外部緩衝及系統總用量。長測不保證數小時無洩漏。30 FPS 與切區中位數 1 秒為本次觀察基準，未把模擬結果換算為真機。WebGL 另在 SwiftShader 抽測 01、04、15、21，讀回畫面像素與錯誤碼，不列入 CPU 計時。</p>'
 if (ev/'continuous.json').exists():
  follow=read('continuous')
  if len(follow)==4:
   m+='<h3>走動複測</h3><p>另對封裝廠與物流中心走動各 30 秒，與其他驗收程序共享資源，獨立列出。</p>'+table(['寬度','場景','觀察秒數','平均 FPS','位置越界'],[[q['width'],R[q['i']]['name'],round(q['ms']/1000,1),round(q['fps'],2),q['wall']]for q in follow])
  m+='</section>'
 second=[read('cpu/perf-'+v)for v in ['desk','phone']]
 m+='<section><h2>同程式的第二種軟體環境</h2><p>上表啟用 SwiftShader 作瀏覽器合成，遊戲自選 CPU 路徑。下表另啟 Chromium，停用 GPU、加速 2D 畫布、GPU 合成與瀏覽器內建軟體 3D。兩邊使用同一份 HTML、相同均衡設定、同一套模型與人物。測試在共享執行環境進行，部分時段其他驗收程序同時運行，不能將全部差異歸因到單一設定。未測實體硬體加速的速度。</p>'
 m+=table(['尺寸','啟動 ms','均 FPS','低 FPS','切區中位 ms','跨季中位 ms','JS峰值 MiB','回收後 MiB','久留 FPS'],[[str(v['size'][0])+' × '+str(v['size'][1]),round(v['cold_ms']),v['summary']['avg_fps'],v['summary']['min_fps'],v['summary']['median_switch_ms'],v['summary']['median_cross_ms'],v['summary']['max_heap'],v['heap_after_gc_MiB'],v['summary']['long_fps']]for v in second])
 m+='<p>每區皆有數據，不將兩種結果混成一次分數。首輪桌機最低幀率所在區為 '+min(a['rows'][:26],key=lambda q:q['minfps'])['name']+'。低於觀察基準視為保留事項。兩種環境的最長幀、每一幀間隔及工作集參考值分見 evidence/perf-*.json 與 evidence/cpu/perf-*.json。</p>'
 alternate=[[dev,q['id'],q['name'],q['actors'],q['load_ms'],q['switch_ms'],q['fps'],q['minfps'],q['heap_MiB']] for dev,v in zip(['桌機','觸控'],second)for q in v['rows']]
 export('Benchmark-CPU',['環境','區','名稱','人數','建置ms','切換ms','均FPS','最低FPS','JS堆MiB'],alternate)
 m+='</section><section><h2>兩季逐區數值</h2><small>季別表示房間，節點數按所在地加總。幀率依序為平均與最低，延遲單位 ms。</small>'
 lines=[]
 for t in R[1:]+[R[0]]:
  i=t['id'];ds=[next(v for v in s['rows']if v['id']==i)for s in p];mtr=[v for v1 in ds for v in (v1['fps'],v1['minfps'],v1['switch_ms'],v1['heap_MiB'])]
  lines.append([t['no'],t['name'],'S'+str(t['s'])if i else'共用',len(t['items']),sum(q['area']==i for q in N),walk[i]['arrivals'],*mtr])
 h=['區','名稱','季','定位碼','節點','抵達','桌均','桌低','切區','JS MiB','機均','機低','切區','JS MiB']
 export('Benchmark-27',h,lines);m+=table(h,lines)+'</section>'
 m+='<section><h2>資料來源與剩餘範圍</h2><p>查找範圍包含工作區 Library、Personal Context、相關歷史對話與 14 個取回的候選檔。舊介面直接顯示 167 與 8046，另有 12 筆示範書目，未當真實原檔使用。三版工作室目錄為 306、328、338，按原 ID 合併仍為 338。各筆含書名、責任者、分類及索書號，缺 3 筆摘要。完整範圍及來源見 ZIP 的 docs/Sources.md。</p>'
 m+='<h3>歷史行情查核</h3><p>公開二手歷史資料涵蓋 2026-11-24 至 12-21，次日再核。點選代號可開啟來源網站，網站可能隨日期滾動。原始列見 assets/market.json 與 evidence/source-1222.json。</p>'+''.join('<a class="tag" href="'+esc(x['url'])+'">'+k+'</a> 'for k,x in J(root/'assets/market.json').items())
 m+='<h3>讀取證據的方式</h3><p>圖集取自遊戲畫面，攝影時固定時鐘及視角，依視角簡化標籤。角色接觸表用相同程式模型定姿並移開背景；實際入座、門扇及場景另附。障礙壓測在瀏覽器呼叫實際路徑更新器加速模擬，不是 27 段 15 分鐘實時影片。門口逾時以距門 0.66 m 內連續 3 秒計，未對所有人物間隙逐幀進行物理檢定。第一輪 563 次重算，改用逐格斜線檢查和較細網格後歸零。</p><p>首次繪圖優化曾造成部分畫面留白，已移除該畫布選項，重測並補同輪截圖。最終效能只採上述數字。幾何對位不等於實體結構認證，通用操作批次、工位登記、材質近似與戶外轉場詳見 ZIP 內 docs/Architecture.md 和 R02-A-K.csv。</p></section>'
 (root/'Sunbay-Test.html').write_text(page('兩季實測與驗收紀錄',m))
if __name__=='__main__':gallery();report()

