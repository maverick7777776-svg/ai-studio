"""Static alignment against R02 tables plus joins to the browser evidence."""
from pathlib import Path
import csv,collections as co,json,hashlib,math
root=Path(__file__).resolve().parent.parent
ev=root/'evidence';docs=root/'docs'
def data(t):return json.loads((root/(t+'.json')).read_text())
def result(t):return data('evidence/'+t)
def table(k):return list(csv.reader(next((docs/'R02').glob(('%02d-'%k)+'*')).open(encoding='utf-8-sig')))
def export(filename,fields,rows):
 with (docs/(filename+'.csv')).open('w',encoding='utf-8-sig',newline='') as h:
  w=csv.writer(h);w.writerow(fields);w.writerows(rows)
def near(a,b):return len(a)==len(b)and all(math.dist(x,y)<.001 for x,y in zip(a,b))
R,N,C,market=[data('assets/'+q)for q in ['rooms','nodes','catalog','market']]
ref=table(9);nidx={x['id']:x for x in N};e={t[0]:t for t in result('nodes')};mat=[]
assert len(nidx)==len(e)==len(ref)-1==645 and result('nodeReload')['retained']==645 and set(nidx)==set(e)
assert len(set(t['code']for t in N))==91 and [sum(t['season']==s for t in N)for s in (1,2)]==[235,410]
for r in ref[1:]:
 i=r[0];n=nidx[i];m=e[i];z=R[n['area']];t=next(x for x in z['items'] if x['k']==n['spot'])
 assert r[1]==str(m[1])==str(n['season']) and r[8]==m[2]==z['no']+'-'+t['k'] and r[9]==t['n']and r[10]==n['role'] and r[14]==n['metric'] and r[15]==m[4] and r[16]==m[5] and m[6]>0,(i,m,r)
 assert n['prev']==m[3] and (not n['prev'] or n['prev']in e)
 mat.append(r[:24]+['✓','✓','✓','✓',m[6],'done.'+i,'lots.'+i,'evidence/nodes.json'])
export('645-Nodes',ref[0][:20]+['R02原存檔鍵']+ref[0][21:24]+['開工位','空指標拒交','正確指標產出','批次重載','路徑折點','成品進度','成品產出','紀錄'],mat)
v={r[0]:r for r in result('objects')};f={r[0]:r for r in table(2)[1:]};h={r[0]:r for r in table(13)[1:]}
assert len(v)==len(f)+len(h)==1614 and set(v)==set(f)|set(h)
w=result('walk');p=result('production');assert len(p)==26
controls=[];anchors=[];align=[];over=0
for z in R[1:]:
 i=z['id'];k=z['no'];st=next(x for x in p if x['id']==i);q=w[i]
 assert len(st['stages'])==5 and st['faultReset'] and st['off']==0
 geo={r[2]:json.loads(r[3]) for r in table(6)[1:]if r[0]==k}
 assert near(geo['R02 殼體淨邊'],z['outline']) and all(near(geo['W'+str(j+1)],a)for j,a in enumerate(z['ext'])) and len(z['ext'])==2
 doors=[]
 for j in range(1,5):
  a,b=geo['D'+str(j)];doors.append([(x+y)/2 for x,y in zip(a,b)])
 assert near(doors,z['doors']),(k,doors,z['doors'])
 assert all(near(geo['開窗 '+str(j+1)],a)for j,a in enumerate(z['windows']))
 assert all(near(geo['梁線 '+str(j+1)],a)for j,a in enumerate(z['beams']))
 for x,y,u,b,c in z['parts']:assert any(near([[x,y],[x+u,y+b]],g) for n,g in geo.items()if n.startswith('C')or n.startswith('隔斷')),(k,x,y)
 ps=[r for r in table(7)[1:]if r[0]==k];assert len(ps)==len(z['paths'])
 for j,line in enumerate(ps):assert near(json.loads(line[9]),z['paths'][j][1])
 counts=co.Counter();err=[]
 for t in z['items']:
  code=k+'-'+t['k'];kind='floor' if 'op'in t else t['type'];counts[kind]+=1
  if t.get('over'):over+=1
  if code in f:
   r=f[code];a,b,u,g=map(float,r[7:11]);xx=a+u/2;yy=b+g/2
   assert t['power']==int(r[15]) and r[14]==t['circ'],(code,t,r)
  else:
   r=h[code];xx,yy,u,g=map(float,r[6:10]);assert k+'-'+t['parent']==r[3]
  dev=max([abs(t['x']-xx),abs(t['y']-yy),abs(t['w']-u),abs(t['d']-g)])
  if dev>.001:err.append([code,dev])
  assert r[2]==t['n']==v[code][1] and all(v[code][2:4])
  anchors.append([code,t['n'],kind,t['type'],t['x'],t['y'],t['w'],t['d'],round(dev,6),v[code][-1],'✓','✓'if t.get('op')else'宿主或吊掛',t['field'],t['act']])
 assert not err,err[:3]
 assert not result('zones')[i-1][1]
 assert not any(q[a]for a in ('off','blocked','stuck','doorStall'))and not sum(m['miss']for m in q['routes'])
 for name,x in [('外殼',z['outline']),('門軸',doors),('翼部',z['ext']),('窗',z['windows']),('梁',z['beams']),('柱及間隔',z['parts'])]:
  controls.append([k,z['name'],name,json.dumps(x,ensure_ascii=False),'✓'])
 add=sum(t['k'].startswith('N')for t in z['items'])
 assert [counts['floor'],counts['top'],counts['prop']]==list(map(int,table(15)[i][2:5]))
 assert [r[4]for r in table(3)[1:] if r[0]==k]==z['mat'],k
 for dev in ['desk','phone']:
  for mode in ['view','bird','cut','close']:
   assert (ev/dev/(k+'-'+mode+'.jpg')).stat().st_size>14000
 extra={1:'RF–B2 依職能跳到分館',2:'原曲單待核，19 首原創合成',3:'聚財網二手歷史快照；無成交股數換算或即時總經',4:'未達 167＋8046、待老闆提供原檔。338 筆寄存 B 架',5:'14 集研究摘要，未含未交付的影片及原文全文',6:'本機代理投票，沒有遠端連線',10:'光照畫布與亮度直方圖，無相機串接',12:'讀主機幀時，無現場熱感測'} .get(i,'本機教學情境，工位共用參數及覆核流程，無實機接口')
 align.append([k,z['name'],'S'+str(z['s']),z['spot'],table(1)[i][13],z['shape'],counts['floor'],len(z['paths']),'/'.join(z['mat'])+' '+str(z['light'])+'K',len(st['stages']),'/'.join(z['actors']),str(len(doors))+'門 '+str(len(z['windows']))+'窗 '+str(len(z['beams']))+'梁',add,counts['top'],counts['prop'],'390×844 全室／俯視／剖面／近景',len(z['ext']),sum(n['area']==i for n in N),st['batch']['lot'],'原圖對位；圖紙中的材質、立面及機電以遊戲模型表現',extra])
assert over==124
export('R02-A-K','區號 區名 季別 位置 圖紙頁 A輪廓 B落地 C動線 D色票與色溫 E批次站數 F職務 G結構開口 H新增 I頂掛 J痕跡 K手機 雙翼 節點 測試批次 共通差異 功能邊界'.split(),align)
export('R02-1614','定位碼 名稱 類型 模型 X Y 寬 深 最大座標尺寸差m 互鎖數 開卡 尋路 存檔原欄 操作描述'.split(),anchors)
export('R02-Shell','區號 名稱 類別 控制點 原表對位'.split(),controls)
assert result('source-1222')=={k:v['data'] for k,v in market.items()}
out=[]
for k,a in market.items():
 for i,(date,*values)in enumerate(a['data'][::-1]):
  ds=str(1911+int(date[:3]))+date[3:].replace('/','-')
  for dev in ['phone','desk']:
   v=result('market-'+dev)[k][i].split();assert v[0]==ds and [float(q.replace(',',''))for q in v[2::2]]==[float(q.replace(',',''))for q in values]
  out.append([k,ds,date,*values,a['url'],'2026-12-21','2026-12-22','✓','✓'])
export('Market-160','代號 交易日 原日期 開 高 低 收 量按原表 URL 快照 再取原表 桌機 手機'.split(),out)
out=[]
for a,b in zip(result('audio-desk'),result('audio-phone')):
 assert a['name']==b['name'] and a['signal']==b['signal'] and all(x['elapsed']>0 and x['rms']>0 and x['playing'] and x['state']=='running'for x in (a,b))
 out.append([a['index'],a['name'],a['source'],a['bpm'],a['seconds'],a['signal'],a['elapsed'],b['elapsed'],a['rms'],b['rms'],'✓'])
assert len(set(t[5]for t in out))==19
export('Music-19','編號 曲名 來源 BPM 秒 數位樣本指紋 桌機經過秒 手機經過秒 桌機RMS 手機RMS 啟播'.split(),out)
export('Catalog-338','識別碼 書名 作者 分類 索書號 原登錄號 有摘要 寄存架 面 層 格'.split(),[[x['id'],x['title'],x['author'],x['category'],x['call'],x['source'],'有' if x['intro']else'缺','B0'+str(i%6+1),'正'if i%12<6 else'反',i//12%5+1,i//60+1]for i,x in enumerate(C)])
Q=result('poses')
export('Cast-57','角色 姓名 職務 常駐區 頭高 站姿身高 頭身比 姿態'.split(),[[q['id'],q['name'],q['role'],q['home'],*[q['measure'][0][k]for k in ('head','full','ratio')],'／'.join(a['pose']for a in q['measure'])]for q in Q])
print('R02',len(align),len(anchors),len(mat),over,len(out),len(Q))
