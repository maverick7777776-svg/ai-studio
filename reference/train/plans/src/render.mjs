import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { newFiles } from './design-more.mjs';
import { sceneMore } from './render-more.mjs';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const files=['train-overview','car1-dome','platform-door','patrol-route',...newFiles,'car1-dome-v2'];
export const sha=s=>createHash('sha256').update(s).digest('hex');
const dark='#30373b', gray='#737d83', pale='#e9edef', route='#455e66';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export function sceneFor(p,file) {
  if(newFiles.includes(file))return sceneMore(p,file);
  const v2=file==='car1-dome-v2';
  const s=p.製圖.每公尺像素, wide=p.範圍.寬>100, platform=file==='platform-door';
  const left=wide?128:160, top=wide?340:350, W=p.範圍.寬*s, D=p.範圍.深*s;
  const width=Math.ceil(left*2+W), height=wide?(file==='patrol-route'?1550:1260):Math.ceil(top+D+(platform?610:690));
  const ops=[], objectIds=[]; let current=null;
  const push=o=>ops.push({...o,object:current});
  function line(x1,y1,x2,y2,c=dark,w=2,dash=false){push({op:'line',x1,y1,x2,y2,c,w,dash});}
  function rect(x,y,w,h,fill=null,c=dark,lw=2,dash=false){push({op:'rect',x,y,w,h,fill,c,lw,dash});}
  function text(t,x,y,size=23,c=dark,align='left',bold=false){push({op:'text',t,x,y,size,c,align,bold});}
  function circle(x,y,r,fill='#ffffff',c=dark,lw=2){push({op:'ellipse',x:x-r,y:y-r,w:r*2,h:r*2,fill,c,lw});}
  const X=x=>left+x*s, Y=y=>top+D-y*s;
  function box(o,fill=null,c=dark,lw=2,dash=false){rect(X(o.x),Y(o.y+o.深),o.寬*s,o.深*s,fill,c,lw,dash);}
  function label(o,t=o.id,size=wide?23:20,c=dark){text(t,X(o.x+o.寬/2),Y(o.y+o.深/2),size,c,'center');}
  function arrow(x1,y1,x2,y2,c=route,w=3){
    line(x1,y1,x2,y2,c,w); const a=Math.atan2(y2-y1,x2-x1), len=12;
    for(const b of [-0.45,0.45]) line(x2,y2,x2-len*Math.cos(a+b),y2-len*Math.sin(a+b),c,w);
  }
  function dim(x1,y1,x2,y2,t,vertical=false){
    line(x1,y1,x2,y2,gray,1.4);
    const tick=6; for(const [x,y] of [[x1,y1],[x2,y2]]) line(x-tick,y+tick,x+tick,y-tick,gray,1.4);
    text(t,vertical?x2+12:(x1+x2)/2,vertical?(y1+y2)/2:y1-17,22,dark,vertical?'left':'center');
  }
  rect(0,0,width,height,'#ffffff',null,0);
  text(p.名稱,left,66,wide?52:44,dark,'left',true);
  text('原創遊戲場景建模參考  /  俯視 2D 建築平面圖',left,116,24,gray);
  text(`公尺座標 · 原點在圖框左下 · 北向上 · 淡格線 ${p.格} 公尺`,left,158,23,gray);
  text(p.製圖.說明,left,204,wide?25:22);
  // 北針與比例尺位於圖框之外，不改變模型座標。
  const nx=width-95;
  arrow(nx,156,nx,86,dark,3); text('北',nx,59,25,dark,'center',true);
  const scale=wide?10:platform?5:2, bx=left, by=height-95;
  for(let i=0;i<scale;i++){rect(bx+i*s,by,s,13,i%2===0?dark:'#ffffff',dark,1);text(String(i),bx+i*s,by+34,20,gray,'center');}
  text(`${scale} 公尺`,bx+scale*s,by+34,20,gray,'center');
  text(`格線 ${p.格} 公尺  /  圖上尺寸為建模依據，螢幕顯示比例依縮放改變`,bx+scale*s+130,by+7,22,gray);
  // 較大區域先填底色，之後疊格線與實體，所有底色同樣由 JSON 物件產生。
  for(const o of p.物件.filter(o=>['月台','街道'].includes(o.類型))) {
    current=o.id; box(o,o.類型==='月台'?'#f7f8f8':'#edf0f1','#adb5b9',1);
  } current=null;
  for(let x=0;x<=p.範圍.寬;x+=p.格) line(X(x),Y(0),X(x),Y(p.範圍.深),pale,1);
  for(let y=0;y<=p.範圍.深;y+=p.格) line(X(0),Y(y),X(p.範圍.寬),Y(y),pale,1);
  rect(left,top,W,D,null,'#b8c0c4',1);
  text(`(0, 0)`,left-8,top+D+48,20,gray);
  text(`(${p.範圍.寬}, ${p.範圍.深})`,left+W,top-18,20,gray,'right');
  const order={車廂:0,月台:0,街道:0,圓頂投影:1,走道:2,風擋:2,坡道:2,踏板:3,上層平台:4,樓梯:4,牆:5,護欄:5,剖切線:5,安全線:6,月台邊緣:6,窗:7,車門:7,連通門:7,出口:7,路線:20,巡檢點:21};
  for(const o of [...p.物件].sort((a,b)=>(order[a.類型]??8)-(order[b.類型]??8))) {
    current=o.id; objectIds.push(o.id);
    const x=X(o.x),y=Y(o.y),cx=X(o.x+o.寬/2),cy=Y(o.y+o.深/2),t=o.類型;
    if(t==='車廂') {
      box(o,null,'#a4adb2',1);
      if(wide) {
        text(o.名稱,cx,top-106,29,dark,'center',true);
        dim(x,top-55,x+o.寬*s,top-55,`${o.寬} 公尺`);
        text(`${o.id}  /  ${o.寬} × ${o.深} 公尺`,cx,top+D+96,24,dark,'center');
        dim(x-17,top,x-17,top+D,`${o.深}m`,true);
      } else if(!platform) dim(x,top-70,x+o.寬*s,top-70,`${o.寬} 公尺`);
      else {text(o.名稱,cx,top+25,22,dark,'center',true);dim(x,top-60,x+o.寬*s,top-60,`局部 ${o.寬} 公尺`);dim(x+o.寬*s+25,top,x+o.寬*s+25,top+o.深*s,`${o.深}m`,true);}
    } else if(['月台','街道'].includes(t)) {
      text(t==='月台'?'燈籠渡口月台  /  標高 +0.5m':'渡口街道  /  標高 ±0.0m',X(1),Y(o.y+o.深/2),platform?25:23,dark,'left',true);
    } else if(['走道','風擋','坡道'].includes(t)) {
      box(o,t==='風擋'?'#dce3e5':null,'#b2c2c7',1,true);
      if(wide&&t==='走道'&&o.深===1&&o.寬===20&&file!=='patrol-route') text(`中央走道 ${o.淨寬}m`,cx,cy,22,gray,'center');
      if(t==='風擋') {line(cx,top+D+8,cx,top+D+39,gray,1);text(`${o.id}  1×1m`,cx,top+D+155,20,gray,'center');}
      if(t==='坡道') {arrow(cx,Y(o.y+o.深-0.5),cx,Y(o.y+0.5));text('坡道 1:12',X(o.x+o.寬)+38,cy-24,25);text(`${o.深} × ${o.寬}m`,X(o.x+o.寬)+38,cy+13,23);text('南端 ±0 → 北端 +0.5m',X(o.x+o.寬)+38,cy+52,21,gray);}
    } else if(t==='牆'||t==='護欄'||t==='月台邊緣'||t==='安全線'||t==='剖切線') {
      const dash=t==='安全線'||t==='剖切線';
      line(x,y,X(o.x+o.寬),Y(o.y+o.深),t==='安全線'?gray:dark,t==='牆'?6:t==='月台邊緣'?5:3,dash);
      if(platform&&t==='安全線') text('安全線｜距邊緣 1m',X(1),y+29,21,gray);
      if(platform&&t==='月台邊緣') text('月台邊緣',X(1),y-25,22);
    } else if(t==='圓頂投影') {box(o,null,'#b2b9bc',2,true);if(!v2)text('DOME 上層圓頂投影（虛線）',cx,top+D+88,20,gray,'center');}
    else if(t==='車門'||t==='連通門'||t==='出口') {
      const horiz=o.寬>0, size=horiz?o.寬*s:o.深*s;
      if(horiz) {line(x,y,x+size,y,'#ffffff',7);line(x,y-6,x,y+6,dark,2);line(x+size,y-6,x+size,y+6,dark,2);line(x,y,x+size,y,gray,1,true);}
      else {line(x,y,x,y-size,'#ffffff',7);line(x-6,y,x+6,y,dark,2);line(x-6,y-size,x+6,y-size,dark,2);line(x,y,x,y-size,gray,1,true);}
      if(horiz) {
        const north=o.側==='北', yy=wide?(north?top-22:top+D+25):(north?y-32:y+31);
        text(wide?(t==='出口'?'出口':'門'): `${o.id} ${o.淨寬}m`,platform?x-18:cx,yy,wide?19:18,dark,platform?'right':'center');
      } else if(!wide) text(`${o.id} ${o.淨寬}m`,x-18,cy,18,dark,'right');
    } else if(t==='窗') {
      line(x,y-3,x+o.寬*s,y-3,gray,2);line(x,y+3,x+o.寬*s,y+3,gray,2);
      text(o.id,cx,y+(o.側==='北'?-25:53),18,gray,'center');
    } else if(t==='座位'&&v2) {
      box(o,null,'#c5cbce',1,true);
      // 椅身符號以 JSON 椅軸旋轉，且完全包含於外接框；箭頭明示觀看方向。
      const a=o.朝向角*Math.PI/180,flip=o.朝向反轉?-1:1;
      const point=(u,v)=>[cx+s*(u*Math.cos(a)+v*Math.sin(a)),cy+s*(u*Math.sin(a)-v*Math.cos(a))];
      const corners=[[-0.12,-0.275],[0.12,-0.275],[0.12,0.275],[-0.12,0.275]].map(([u,v])=>point(u,v));
      for(let i=0;i<4;i++)line(...corners[i],...corners[(i+1)%4],dark,2);
      line(...point(-0.12,-flip*0.19),...point(0.12,-flip*0.19),gray,4);
      arrow(...point(0,-flip*0.08),...point(0,flip*0.25),'#455e66',2);
      text(o.id,cx,cy+(o.側==='南'?-48:48),18,dark,'center',true);
    } else if(t==='座位') {box(o,'#f8f9f9',dark,2);line(x,y-4,x+o.寬*s,y-4,gray,2);label(o,o.id,18);}
    else if(t==='圓几') {circle(cx,cy,o.寬*s/2,'#faf5e9','#8d744b',2);label(o,o.id,17,'#6c5534');}
    else if(t==='光帶') {
      const ceiling=o.位置==='頂棚邊';
      line(x,y,X(o.x+o.寬),Y(o.y+o.深),ceiling?'#e5c78b':'#a76d2c',ceiling?10:3,ceiling);
      text(`${o.id} ${o.位置}`,cx+(ceiling?190:-190),y+(o.側==='北'?-104:88),18,'#876130','center');
    }
    else if(t==='燈') {if(o.寬>0&&o.深>0)box(o,null,gray,1);circle(cx,cy,wide?10:12);line(cx-7,cy,cx+7,cy,gray,1);line(cx,cy-7,cx,cy+7,gray,1);text(o.id,cx+20,cy+24,wide?20:19,gray);}
    else if(t==='暖氣') {box(o,'#e3e7e9',gray,2);for(let i=1;i<4;i++)line(x+o.寬*s*i/4,y,x+o.寬*s*i/4,Y(o.y+o.深),gray,1);label(o,o.id,18);}
    else if(t==='樓梯') {box(o,'#f6f7f7',dark,2);for(let i=1;i<10;i++)line(x+o.寬*s*i/10,y,x+o.寬*s*i/10,Y(o.y+o.深),gray,1);arrow(x+15,cy,x+o.寬*s-15,cy);text('ST01 上圓頂',cx,Y(o.y+o.深)-21,18,dark,'center');}
    else if(t==='上層平台') {box(o,'#f3f5f5',gray,2,true);label(o,'上層平台',17);}
    else if(t==='踏板') {box(o,'#e0e7e9',dark,2);text(`${o.id} 踏板 1m`,x+o.寬*s+24,cy,21);}
    else if(t==='乘務員站位') {box(o,null,gray,1,true);circle(cx,cy,10);text('S01',cx,cy+23,17,dark,'center');}
    else if(t==='路線') {
      for(let i=1;i<o.點.length;i++) {const a=o.點[i-1],b=o.點[i];line(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),route,wide?4:5);const dx=b[0]-a[0],dy=b[1]-a[1];for(const f of (wide?[0.35,0.7]:[0.5,0.8])){const px=X(a[0]+dx*f),py=Y(a[1]+dy*f),l=Math.hypot(dx,dy);arrow(px-dx/l*20,py+dy/l*20,px,py,route,3);}}
    } else if(t==='巡檢點') {
      circle(x,y,23,'#ffffff',route,3);text(o.id,x,y,18,route,'center',true);
      const target=p.物件.find(a=>a.id===o.對象);line(x,y+24,x,top+D+220,gray,1,true);
      text(`${o.id} ${target.類型}`,x,top+D+242,24,dark,'center',true);
      line(x,y,X(target.x+target.寬/2),Y(target.y+target.深/2),gray,1,true);
    } else {box(o,'#f1f3f4',dark,2);label(o,o.id,18);}
  }
  current=null;
  if(v2) {
    dim(left+W+25,Y(1),left+W+25,Y(2),'走道 1.0m',true);
    dim(left-35,Y(0),left-35,Y(3),'3m',true);
    text('A01 中央走道 1m',X(10),Y(1.5),23,route,'center',true);
    const base=top+D+145;
    const notes=[
      'D01–D12 南排、D13–D24 北排｜低背旋轉躺椅朝窗外斜擺 30°；箭頭表示觀看方向。',
      'T01–T06 南排、T07–T12 北排｜每張直徑 0.5m 小圓几供相鄰兩席共用，共 12 組。',
      'LS 窗台下實線／LC 頂棚邊寬虛線：2700K 間接暖光，同平面投影、不同標高；無吊燈。',
      'WC01 迎賓服務台｜S01 台後站位｜B01 西牆行李壁櫃｜H01–H04 組間牆邊暖氣。',
      'W01–W12、E 車門、ST01 樓梯、ST02 上層平台與 DOME 圓頂投影均沿用舊版座標。',
      '椅軸角 0° 朝北、順時針為正；南排反向觀看。淡虛線座位框含斜擺與旋轉，不侵入走道。',
      '圓頂投影與上層平台為灰虛線；家具實線；牆線向車外加厚，保留 1m 通行淨寬。'
    ];
    notes.forEach((t,i)=>text(t,left,base+i*48,23,i===0?dark:gray,'left',i===0));
  } else if(file==='car1-dome') {
    dim(left+W+25,Y(1),left+W+25,Y(2),'走道 1.0m',true);
    dim(left-35,Y(0),left-35,Y(3),'3m',true);
    const base=top+D+130;
    text('可預約座位｜南側 D01–D12、北側 D13–D24；各排由西向東編號。',left,base,25,dark,'left',true);
    text('天花照明｜L01–L06（底部標高 2.5m）；壁邊暖氣｜H01–H04。',left,base+48,24);
    text('W01–W12 固定窗｜S01 乘務員站位｜B01 行李架｜ST01 樓梯、ST02 上層平台。',left,base+96,24);
    text('上下車門 4 扇、東端連通門 1 扇，淨開口皆 1m；車頭西端封閉。',left,base+144,24);
    text('圓頂只畫投影；樓梯升高 1.5m，上層平台不屬主層通行面。',left,base+192,23,gray);
    text('牆線為定位線；實際建模向車體外側加厚，維持標示的通行淨寬。',left,base+240,23,gray);
    text('家具為實線、走道為淡虛線、圓頂與上層平台為灰色虛線。',left,base+288,23,gray);
  } else if(platform) {
    const base=top+D+100;
    text('行走方向｜車內 → E01 車門 → STEP 踏板 → EXIT 出口 → RA 坡道 → 渡口街道',left,base,25,dark,'left',true);
    text('中央走道、門內支道、月台走道與踏板淨寬 1m；出口與坡道淨寬 1.5m。',left,base+48,24);
    text('車身距月台邊緣 0.5m，踏板完整跨接；安全線距月台邊緣 1m。',left,base+96,24);
    text('車內、踏板、月台標高 +0.5m；坡道長 6m、落差 0.5m；街道標高 0m。',left,base+144,24);
    text('BENCH 候車長椅｜SIGN 告示牌｜L01、L02 月台立燈｜虛線剖切處表示車廂繼續。',left,base+192,23,gray);
  } else {
    const base=top+D+335;
    text('西 ← 車頭（1 號車）     車尾（守車） → 東',left,base,29,dark,'left',true);
    text('車廂均為 20 × 3m；每節南北各兩扇 1m 上下車門；中央走道及端部門淨寬 1m。',left,base+53,25);
    text('G1–G8 為 1 × 1m 風擋；全長 188m。端門以牆上開口表示，風擋與走道連續。',left,base+102,25);
    if(file==='patrol-route') {
      const ps=p.物件.filter(o=>o.類型==='巡檢點').sort((a,b)=>a.順序-b.順序);
      for(const [i,o] of ps.entries()) {
        const col=i%5,row=Math.floor(i/5),xx=left+col*(W/5), yy=base+181+row*105;
        text(`${o.id}  順序 ${o.順序}  /  對象 ${o.對象}`,xx,yy,27,dark,'left',true);
        text(o.檢查內容,xx,yy+40,25);
      }
      text('巡檢起點 P01（守車）→ 終點 P10（1 號車）；路線長 174m，淨寬 1m。',left,base+410,26,route);
    } else {
      text('圖例｜粗實線：牆  /  細開口：滑門  /  淡虛線：中央走道  /  灰色填區：風擋',left,base+175,25,gray);
      text('每節車廂的房間用途見上方名稱；家具細節見各車內部圖，本圖保留連通與尺寸。',left,base+232,25,gray);
    }
  }
  return {width,height,font:p.製圖.字型,ops,objectIds,sourceHash:sha(JSON.stringify(p)),file};
}
export function svgFor(scene) {
  let out=`<svg xmlns="http://www.w3.org/2000/svg" width="${scene.width}" height="${scene.height}" viewBox="0 0 ${scene.width} ${scene.height}"><metadata>source-sha256:${scene.sourceHash}</metadata>`;
  let last='initial';
  for(const o of scene.ops) {
    if(o.object!==last){if(last!=='initial')out+='</g>';out+=`<g${o.object?` data-object-id="${esc(o.object)}"`:''}>`;last=o.object;}
    if(o.op==='text')out+=`<text x="${o.x}" y="${o.y}" font-family="${scene.font}" font-size="${o.size}" font-weight="${o.bold?'700':'400'}" fill="${o.c}" text-anchor="${o.align==='center'?'middle':o.align==='right'?'end':'start'}" dominant-baseline="central">${esc(o.t)}</text>`;
    else if(o.op==='line')out+=`<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="${o.c}" stroke-width="${o.w}"${o.dash?' stroke-dasharray="8 6"':''}/>`;
    else out+=`<${o.op==='rect'?'rect':'ellipse'} ${o.op==='rect'?`x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"`:`cx="${o.x+o.w/2}" cy="${o.y+o.h/2}" rx="${o.w/2}" ry="${o.h/2}"`} fill="${o.fill??'none'}" stroke="${o.c??'none'}" stroke-width="${o.lw}"${o.dash?' stroke-dasharray="8 6"':''}/>`;
  }
  return out+'</g></svg>\n';
}
function crc32(buf){let c=0xffffffff;for(const v of buf){c^=v;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function stampPNG(file,key,hash){const b=readFileSync(file),data=Buffer.from(key+'\0'+hash),type=Buffer.from('tEXt'),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([type,data])));writeFileSync(file,Buffer.concat([b.subarray(0,b.length-12),len,type,data,crc,b.subarray(b.length-12)]));}
export function renderAll(selected=files){
  const out=path.join(root,'src','rendered');mkdirSync(out,{recursive:true});
  for(const file of selected){
    const p=JSON.parse(readFileSync(path.join(root,file+'.json'),'utf8')),scene=sceneFor(p,file);
    writeFileSync(path.join(out,file+'.scene.json'),JSON.stringify(scene));
    writeFileSync(path.join(out,file+'.svg'),svgFor(scene));
    const r=spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(root,'src','raster.ps1'),'-Scene',path.join(out,file+'.scene.json'),'-Output',path.join(root,file+'.png')],{encoding:'utf8',maxBuffer:2e6});
    if(r.status!==0)throw new Error(r.stderr||r.stdout);
    stampPNG(path.join(root,file+'.png'),'source-sha256',scene.sourceHash);
    stampPNG(path.join(root,file+'.png'),'scene-sha256',sha(JSON.stringify(scene)));
    console.log(`${file}.png：${scene.width} × ${scene.height}，${p.物件.length} 個物件`);
  }
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))renderAll(process.argv.includes('--v2')?['car1-dome-v2']:process.argv.includes('--new')?newFiles:files);
