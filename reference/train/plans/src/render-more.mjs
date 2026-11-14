// 僅接受 JSON；不推測或重排任何物件座標。SVG／PNG 共用這份 scene。
import { createHash } from 'node:crypto';
const dark='#30373b',gray='#737d83',pale='#e9edef';
export function sceneMore(p,file){
 const exterior=file==='train-exterior',s=p.製圖.每公尺像素,left=exterior?128:160,top=350;
 const width=left*2+p.範圍.寬*s,height=exterior?1920:1640,ops=[],objectIds=[];let current=null;
 const push=o=>ops.push({...o,object:current});
 const line=(x1,y1,x2,y2,c=dark,w=2,dash=false)=>push({op:'line',x1,y1,x2,y2,c,w,dash});
 const rect=(x,y,w,h,fill=null,c=dark,lw=2,dash=false)=>push({op:'rect',x,y,w,h,fill,c,lw,dash});
 const text=(t,x,y,size=23,c=dark,align='left',bold=false)=>push({op:'text',t,x,y,size,c,align,bold});
 const circle=(x,y,r)=>push({op:'ellipse',x:x-r,y:y-r,w:r*2,h:r*2,fill:'#ffffff',c:gray,lw:2});
 const X=x=>left+x*s;
 const Y=(v,view='俯視')=>exterior&&view==='立面'?1290-v*s:top+(3-v)*s;
 function dim(x1,y1,x2,y2,t,vertical=false){line(x1,y1,x2,y2,gray,1.4);for(const [x,y] of [[x1,y1],[x2,y2]])line(x-6,y+6,x+6,y-6,gray,1.4);text(t,vertical?x1+12:(x1+x2)/2,vertical?(y1+y2)/2:y1-20,22,dark,vertical?'left':'center');}
 rect(0,0,width,height,'#ffffff',null,0);
 text(p.名稱,left,66,exterior?52:44,dark,'left',true);
 text('原創遊戲場景建模參考  /  '+(exterior?'雙視圖建築製圖':'俯視 2D 建築平面圖'),left,116,24,gray);
 text(`公尺座標 · 北向上 · 淡格線 0.5 公尺 · ${exterior?'立面垂直為 z 軸':'原點在圖框左下'}`,left,158,23,gray);
 text(p.製圖.說明,left,204,exterior?25:22);
 const nx=width-95;line(nx,156,nx,86,dark,3);line(nx,86,nx-9,102,dark,3);line(nx,86,nx+9,102,dark,3);text('北',nx,59,25,dark,'center',true);
 const views=exterior?['俯視','立面']:['俯視'];
 for(const view of views){
  const extent=view==='立面'?p.範圍.高:3,yt=Y(extent,view),yb=Y(0,view);
  for(let x=0;x<=p.範圍.寬;x+=0.5)line(X(x),yt,X(x),yb,pale,1);
  for(let v=0;v<=extent;v+=0.5)line(left,Y(v,view),width-left,Y(v,view),pale,1);
  rect(left,yt,p.範圍.寬*s,extent*s,null,'#b8c0c4',1);
  text(exterior?(view==='俯視'?'車頂俯視  /  x 向東、y 向北':'南側立面  /  x 向東、z 向上'):'',left,yt-76,28,dark,'left',true);
  text(view==='立面'?'(0, z=0)':'(0, 0)',left,yb+(exterior?110:80),20,gray);
  text(view==='立面'?`(188, z=${extent})`:`(${p.範圍.寬}, 3)`,width-left,yt-(exterior?120:20),20,gray,'right');
 }
 const order={車廂:0,車身:0,車頂:1,包廂:1,走道:2,觀察平台:2,牆:4,隔牆:4,護欄:4,窗:6,車門:6,連通門:6,內門:6,燈:12};
 for(const o of [...p.物件].sort((a,b)=>(order[a.類型]??8)-(order[b.類型]??8))){
  current=o.id;objectIds.push(o.id);
  const view=o.視圖??'俯視',v=view==='立面'?o.z:o.y,d=view==='立面'?o.高:o.深;
  const x=X(o.x),y=Y(v+d,view),w=o.寬*s,h=d*s,cx=x+w/2,cy=y+h/2,t=o.類型;
  const box=(fill=null,c=dark,lw=2,dash=false)=>rect(x,y,w,h,fill,c,lw,dash);
  const label=(t=o.id,size=18)=>text(t,cx,cy,size,dark,'center');
  if(['車廂','車身'].includes(t)){
   box(null,'#a4adb2',1);
   if(exterior){text(o.名稱,cx,(view==='立面'?915:290),28,dark,'center',true);dim(x,view==='立面'?1340:620,x+w,view==='立面'?1340:620,'20m');}
   else dim(x,top-65,x+w,top-65,'20 公尺');
  }else if(['走道','觀察平台','包廂'].includes(t)){
   box(t==='包廂'?'#f7f8f8':null,'#b2c2c7',1,true);
   if(t==='包廂')text(o.id,x+5,y+h-22,17,gray);
   if(t==='觀察平台')text('OBS',cx,cy-55,17,gray,'center');
  }else if(['牆','隔牆','護欄'].includes(t))line(x,Y(v,view),x+w,y,dark,t==='牆'?6:3);
  else if(['車門','連通門','內門'].includes(t)){
   if(view==='立面'){box('#ffffff',dark,2);line(x+6,y+h*0.5,x+w-6,y+h*0.5,gray,1);text('門 1m',cx,Y(0,view)+25,18,dark,'center');}
   else {line(x,Y(v),x+w,y,'#ffffff',8);line(x,Y(v),x+w,y,gray,1,true);if(w){line(x,y-6,x,y+6);line(x+w,y-6,x+w,y+6);text(exterior?'門 1m':`${o.id.replace(/^C\d+-/,'')} 1m`,cx,y+(o.側==='北'?-30:35),exterior?18:17,dark,'center');}else{line(x-6,y,x+6,y);line(x-6,y+h,x+6,y+h);if(!exterior)text('端門 1m',x+(o.側==='西'?-18:18),cy-38,17,dark,o.側==='西'?'right':'left');}}
  }else if(t==='窗'){
   if(view==='立面'){box('#f1f3f4',gray,2);line(x,y+h/2,x+w,y+h/2,gray,1);text(o.來源,cx,y+h+20,17,gray,'center');}
   else {const yy=Y(v);if(w){line(x,yy-3,x+w,yy-3,gray,2);line(x,yy+3,x+w,yy+3,gray,2);}else{line(x-3,yy,x-3,y,gray,2);line(x+3,yy,x+3,y,gray,2);}if(!exterior)text(o.id,w?cx:x+25,w?yy+(o.側==='北'?-27:65):cy,18,gray,w?'center':'left');}
  }else if(t==='燈'){circle(cx,cy,12);line(cx-7,cy,cx+7,cy,gray,1);line(cx,cy-7,cx,cy+7,gray,1);text(o.id,cx+19,cy+23,19,gray);}
  else if(t==='乘務員站位'){box(null,gray,1,true);circle(cx,cy,10);text(o.id,cx,cy+22,17,gray,'center');}
  else if(t==='暖氣'){box('#e3e7e9',gray,2);for(let i=1;i<4;i++)line(x+w*i/4,y,x+w*i/4,y+h,gray,1);label();}
  else if(t==='連結器'){box('#dce3e5',dark,2);label(o.來源,17);}
  else if(t==='車頂'){box('#f6f7f7',gray,1);}
  else if(t==='圓頂'){box('#f1f3f4',gray,2);for(let i=1;i<6;i++)line(x+w*i/6,y,x+w*i/6,y+h,gray,1);label('DOME 圓頂',22);}
  else if(['通風器','煙囪','集電器','車頭'].includes(t)){box('#e3e7e9',dark,2);if(t==='通風器')for(let j=1;j<4;j++)line(x+w*j/4,y,x+w*j/4,y+h,gray,1);if(t==='集電器'){line(x,y+h,x+w/2,y);line(x+w/2,y,x+w,y+h);}text(t,cx,y-20,20,dark,'center');}
  else {box('#f1f3f4',dark,2);if(t==='座位')line(x,y+h-4,x+w,y+h-4,gray,2);if(t==='床位')rect(x+5,y+5,s*0.5-10,h-10,'#ffffff',gray,1);label();}
 }
 current=null;
 if(!exterior){
  const a=p.物件.find(o=>o.id==='A01');
  dim(X(20)+25,Y(a.y),X(20)+25,Y(a.y+a.深),'淨寬 1m',true);dim(left-125,Y(0),left-125,Y(3),'3m',true);
  text(`總圖定位｜C${p.車序} 原點 (${p.總圖原點.x}, 0)；本圖 x + ${p.總圖原點.x} = 總圖 x。車門逐扇對應總圖 id。`,left,885,24,dark,'left',true);
  text(`${p.車序===6?'南側走道、包廂床前與端部轉接':'中央走道、上下車門支道'}淨寬皆 1m；淡虛線為通行區，滑門不占通路。`,left,930,23);
  text('圖例｜L01–L06 天花燈；H01–H02 暖氣；S01 乘務員；W 為固定窗；實線框為家具占地。',left,975,23,gray);
  const furniture=p.物件.filter(o=>!['車廂','走道','牆','隔牆','窗','車門','連通門','內門','燈','暖氣','乘務員站位','包廂'].includes(o.類型));
  // 每欄固定 6 行；不以長字串擠壓圖面中的實際矩形。
  furniture.forEach((o,i)=>{const col=Math.floor(i/6),row=i%6;const xx=left+col*850,yy=1055+row*49;text(`${o.id}  ${o.類型}${o.可預約?'（可預約）':''}  ${o.寬}×${o.深}m`,xx,yy,22);});
  if(p.車序===6)text('CP01–CP05 單床包廂；I-CP 為 1m 滑門；每間床前通道 2×1m，床位 B01–B05 可預約。',left,1405,23,gray);
  if(p.車序===9)text('後端觀察平台 OBS = x19…20、y0…3；包含在 20m 車長內；車尾護欄封閉。',left,1405,23,gray);
 }else{
  text('西 ← 車頭（1 號車）     車尾（守車） → 東',left,1470,29,dark,'left',true);
  text('九節各 20m；八段連結器／風擋各 1m；總長 188m。俯視與立面 x 完全對齊，車門由總圖投影。',left,1523,25);
  text('立面 z=0 為車內地板基準；檐高 3m、普通屋頂 3…3.5m；圓頂、煙囪與收起集電器最高 4.5m。',left,1575,25);
  text('屋頂設備｜C1 透明分肋圓頂；C2–C9 雙鰓通風器；C3 排煙帽；C8 折疊框式集電器。',left,1627,25);
  text('窗位由各節內部 JSON 投影；南側窗台 z=1m、高 1.5m；上下車門 z=0、高 2.5m。固定窗不可通行。',left,1679,25,gray);
  dim(left-100,Y(0,'立面'),left-100,Y(4.5,'立面'),'4.5m',true);
 }
 const by=height-95,scale=exterior?10:2;for(let i=0;i<scale;i++){rect(left+i*s,by,s,13,i%2===0?dark:'#ffffff',dark,1);text(String(i),left+i*s,by+34,20,gray,'center');}text(`${scale} 公尺`,left+scale*s,by+34,20,gray,'center');
 text('格線 0.5m  /  圖上尺寸為建模依據；符號線寬不等於實體厚度',left+scale*s+130,by+7,22,gray);
 return {width,height,font:p.製圖.字型,ops,objectIds,sourceHash:createHash('sha256').update(JSON.stringify(p)).digest('hex'),file};
}
