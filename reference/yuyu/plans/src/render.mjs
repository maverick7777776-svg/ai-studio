import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { root, files } from './design.mjs';
import { sha, svgFor } from '../../../train/plans/src/render.mjs';
export { sha, svgFor };
const ink='#30373b', gray='#737d83', grid='#e9edef', route='#455e66';
export function sceneFor(p,file){
 const s=p.製圖.每公尺像素,L=160,T=320,W=p.範圍.寬*s,D=p.範圍.深*s;
 const site=p.建築==='園區',tableRows=p.物件.filter(o=>['房間','樓梯','電梯','建築','車庫棚','月台'].includes(o.類型));
 const cols=site?4:3,cellW=W/cols,rows=Math.ceil(tableRows.length/cols),legendTop=T+D+160;
 const width=Math.ceil(L*2+W),height=Math.ceil(legendTop+rows*78+240),ops=[],objectIds=[];let current=null;
 const push=o=>ops.push({...o,object:current});
 const line=(x1,y1,x2,y2,c=ink,w=2,dash=false)=>push({op:'line',x1,y1,x2,y2,c,w,dash});
 const rect=(x,y,w,h,fill=null,c=ink,lw=2,dash=false)=>push({op:'rect',x,y,w,h,fill,c,lw,dash});
 const text=(t,x,y,size=22,c=ink,align='left',bold=false)=>push({op:'text',t,x,y,size,c,align,bold});
 const X=x=>L+x*s,Y=y=>T+D-y*s;
 const box=(o,fill,c=ink,lw=2,dash=false)=>rect(X(o.x),Y(o.y+o.深),o.寬*s,o.深*s,fill,c,lw,dash);
 const fit=(str,max,sz)=>Math.min(sz,Math.max(13,max/(String(str).length*0.95)));
 const label=(o,t,dy=0,size=22,c=ink)=>text(t,X(o.x+o.寬/2),Y(o.y+o.深/2)+dy,fit(t,o.寬*s-14,size),c,'center');
 function arrow(a,b,c=route,w=4){line(...a,...b,c,w);const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);for(const k of [-0.45,0.45])line(b[0],b[1],b[0]-14*Math.cos(angle+k),b[1]-14*Math.sin(angle+k),c,w);}
 function dim(x1,y1,x2,y2,t,vertical=false){line(x1,y1,x2,y2,gray,1.4);for(const [x,y] of [[x1,y1],[x2,y2]])line(x-6,y+6,x+6,y-6,gray,1.4);text(t,vertical?x1-15:(x1+x2)/2,vertical?(y1+y2)/2:y1-22,24,gray,vertical?'right':'center');}
 rect(0,0,width,height,'#fff',null,0);text(p.名稱,L,64,48,ink,'left',true);text('原創遊戲場景建模參考 / 純 2D 建築平面',L,116,24,gray);text(`公尺座標・原點圖框左下・北向上・格 ${p.格}m・樓層 ${p.樓層}`,L,157,23,gray);text(p.製圖.說明,L,203,fit(p.製圖.說明,W-100,23));
 arrow([width-80,177],[width-80,90],ink,3);text('北',width-80,64,25,ink,'center',true);
 for(let x=0;x<=p.範圍.寬;x+=p.格)line(X(x),Y(0),X(x),Y(p.範圍.深),grid,0.7);
 for(let y=0;y<=p.範圍.深;y+=p.格)line(X(0),Y(y),X(p.範圍.寬),Y(y),grid,0.7);
 rect(L,T,W,D,null,'#b8c0c4',1);dim(L,T-50,L+W,T-50,`${p.範圍.寬}m`);dim(L-35,T,L-35,T+D,`${p.範圍.深}m`,true);
 if(p.建築輪廓)for(const part of p.建築輪廓)box(part,null,gray,3);
 const rank={庭院:0,建築:1,車庫棚:1,月台:1,軌道:2,車道:2,大廳投影:3,走道:4,房間:5,樓梯:5,電梯:5,停靠定位:6,連通定位:6,門:20,出入口:20,路線:30};
 const layer=o=>o.類型==='走道'&&o.所屬?7:(rank[o.類型]??10);
 for(const o of [...p.物件].sort((a,b)=>layer(a)-layer(b))){current=o.id;objectIds.push(o.id);const t=o.類型,cx=X(o.x+o.寬/2),cy=Y(o.y+o.深/2);
  if(t==='路線'){
   for(let i=1;i<o.點.length;i++){const a=o.點[i-1],b=o.點[i];line(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),'#fff',9);arrow([X(a[0]),Y(a[1])],[X(b[0]),Y(b[1])],route,4);}
   const start=o.點[0],end=o.點.at(-1);for(const [x,y] of [start,end])push({op:'ellipse',x:X(x)-7,y:Y(y)-7,w:14,h:14,fill:'#fff',c:route,lw:3});
  }else if(t==='門'||t==='出入口'){
   line(X(o.x),Y(o.y),X(o.x+o.寬),Y(o.y+o.深),'#fff',9);line(X(o.x),Y(o.y),X(o.x+o.寬),Y(o.y+o.深),route,2,true);
   for(const [x,y] of [[o.x,o.y],[o.x+o.寬,o.y+o.深]]){const a=o.寬?0:5,b=o.寬?5:0;line(X(x)-a,Y(y)-b,X(x)+a,Y(y)+b,ink,2);}
   if(t==='出入口')text(o.名稱,cx+(o.寬?0:25),cy+(o.寬?24:0),site?20:18,ink,o.寬?'center':'left');
  }else if(t==='房間'){
   box(o,'#fafbfb',ink,3);const small=p.建築==='飯店'&&o.房號;
   text(o.名稱,cx,Y(o.y+o.深)+(small?30:42),fit(o.名稱,o.寬*s-18,small?24:25),ink,'center',true);
   text(`${o.面積} m²`,cx,Y(o.y+o.深)+(small?61:77),21,gray,'center');
  }else if(t==='建築'){
   if(o.輪廓)for(const r of o.輪廓)box({...r,x:o.x+r.x,y:o.y+r.y},'#f2f4f5',ink,3);else box(o,'#f2f4f5',ink,3);
   const yy=o.輪廓?Y(o.y+8):cy;text(o.名稱,cx,yy-12,fit(o.名稱,o.寬*s-14,24),ink,'center');if(site)text(`${o.面積} m²`,cx,yy+24,19,gray,'center');
  }else if(t==='走道'){
   box(o,'#eef2f3','#acbbc0',1,true);
   if(o.通行方向==='東西'&&o.寬>24)label(o,o.名稱,0,site?19:24,gray);
  }else if(t==='庭院'){
   box(o,'#f2f5f3','#acb9b2',1.5,true);label(o,o.名稱,-15,site?20:23,gray);if(o.面積)label(o,`${o.面積} m²`,18,19,gray);
  }else if(t==='樓梯'){
   box(o,'#f1f3f4',ink,2);for(let i=1;i<12;i++)line(X(o.x),Y(o.y+o.深*i/12),X(o.x+o.寬),Y(o.y+o.深*i/12),gray,1);arrow([X(o.x+o.寬/2),Y(o.y+1)],[X(o.x+o.寬/2),Y(o.y+o.深-1)],ink,2);label(o,o.名稱,0,20);label(o,`${o.面積} m²`,26,17,gray);
  }else if(t==='電梯'){
   box(o,'#edf0f1',ink,3);line(X(o.x),Y(o.y),X(o.x+o.寬),Y(o.y+o.深),gray,1);line(X(o.x),Y(o.y+o.深),X(o.x+o.寬),Y(o.y),gray,1);label(o,o.名稱,-12,18);label(o,`${o.面積} m²`,14,17);
  }else if(t==='軌道'){
   if(o.點){for(let i=1;i<o.點.length;i++)line(X(o.點[i-1][0]),Y(o.點[i-1][1]),X(o.點[i][0]),Y(o.點[i][1]),gray,3);text(o.名稱,X(246),Y(161),20,gray,'center');}
   else {for(const dy of [0.75,2.25])line(X(o.x),Y(o.y+dy),X(o.x+o.寬),Y(o.y+dy),gray,2);for(let xx=o.x;xx<o.x+o.寬;xx+=2)line(X(xx),Y(o.y),X(xx),Y(o.y+3),gray,1);if(o.id==='SITE-TRACK-MAIN')text(o.名稱,cx,Y(o.y+o.深+4),21,gray,'center');}
  }else if(t==='安全線'){line(X(o.x),Y(o.y),X(o.x+o.寬),Y(o.y+o.深),gray,2,true);
  }else if(t==='員工座位'){
   box(o,'#dce3e5',ink,2);label(o,o.編號,0,18);
  }else if(t==='觀眾座位'){
   box(o,'#dce3e5',ink,1);label(o,o.編號,0,12);
  }else if(t==='停靠定位'||t==='連通定位'){
   box(o,null,gray,1.5,true);label(o,o.名稱,0,18,gray);
  }else if(t==='大廳投影'){
   box(o,null,gray,1,true);label(o,o.名稱,10,18,gray);
  }else{
   box(o,['太陽能','機電設備'].includes(t)?'#dfe5e8':'#f1f3f4',gray,t==='車庫棚'?3:1.8,t==='展示');
   if(t==='太陽能')for(let i=1;i<6;i++)line(X(o.x+o.寬*i/6),Y(o.y),X(o.x+o.寬*i/6),Y(o.y+o.深),gray,1);
   const tiny=['床','衛浴','工作桌','流理台'].includes(t)&&p.建築==='飯店';label(o,tiny?t:o.名稱,t==='車庫棚'?-60:0,t==='車庫棚'?25:18);
  }
 }
 current=null;text('(0, 0)',L-8,T+D+42,20,gray);text(`(${p.範圍.寬}, ${p.範圍.深})`,L+W,T-18,20,gray,'right');
 text('空間索引 / 名稱・面積（面積皆由 JSON 幾何計算）',L,legendTop-52,25,ink,'left',true);
 tableRows.forEach((o,i)=>{const x=L+(i%cols)*cellW,y=legendTop+Math.floor(i/cols)*78;text(o.名稱,x,y,fit(o.名稱,cellW-24,22),ink,'left',true);text(`${o.id}  /  ${o.面積} m²`,x,y+30,fit(o.id,cellW-170,18),gray);});
 const by=height-145,len=site?20:5;for(let i=0;i<5;i++)rect(L+i*len*s/5,by,len*s/5,12,i%2===0?ink:'#fff',ink,1);text('0',L,by+32,19,gray,'center');text(`${len} 公尺`,L+len*s,by+32,19,gray,'center');
 text('實線：空間邊界／設備　虛線：通行／定位　所有物件直接讀取 JSON',L+len*s+95,by+5,22,gray);
 if(site){text('訪客：月台 → 公司大門 → 接待大廳（2m）',L,legendTop+rows*78+15,22,route);text('住宿：月台 → 西側花園步道 → 飯店大廳（2m）',L+W/2,legendTop+rows*78+15,22,route);}
 return {width,height,font:p.製圖.字型,ops,objectIds,sourceHash:sha(JSON.stringify(p)),file};
}
function crc32(buf){let c=0xffffffff;for(const v of buf){c^=v;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
function stamp(file,key,hash){const b=readFileSync(file),data=Buffer.from(key+'\0'+hash),type=Buffer.from('tEXt'),len=Buffer.alloc(4),crc=Buffer.alloc(4);len.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([type,data])));writeFileSync(file,Buffer.concat([b.subarray(0,b.length-12),len,type,data,crc,b.subarray(b.length-12)]));}
export function renderAll(selected=files){for(const file of selected)if(!files.includes(file))throw Error('未知圖名：'+file);const out=path.join(root,'src/rendered');mkdirSync(out,{recursive:true});for(const file of selected){const p=JSON.parse(readFileSync(path.join(root,file+'.json'),'utf8')),scene=sceneFor(p,file);writeFileSync(path.join(out,file+'.scene.json'),JSON.stringify(scene));writeFileSync(path.join(out,file+'.svg'),svgFor(scene));const r=spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',fileURLToPath(new URL('../../../train/plans/src/raster.ps1',import.meta.url)),'-Scene',path.join(out,file+'.scene.json'),'-Output',path.join(root,file+'.png')],{encoding:'utf8',maxBuffer:2e6});if(r.status!==0)throw Error(r.stderr||r.stdout);stamp(path.join(root,file+'.png'),'source-sha256',scene.sourceHash);stamp(path.join(root,file+'.png'),'scene-sha256',sha(JSON.stringify(scene)));console.log(`${file}.png | ${scene.width} × ${scene.height} | 物件數 ${p.物件.length}`);}}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))renderAll(process.argv.length>2?process.argv.slice(2):files);
