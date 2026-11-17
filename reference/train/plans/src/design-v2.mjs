// v2 設計先寫 JSON；render.mjs 只讀 JSON，不在繪圖時補家具。
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root=new URL('../',import.meta.url);
export function designV2() {
  const p=JSON.parse(readFileSync(new URL('car1-dome.json',root),'utf8'));
  p.名稱='1 號觀景圓頂車（v2・夜空畫廊）';
  p.製圖.說明='24 席低背旋轉躺椅｜南北各 6 組雙席圓几｜間接暖光｜中央走道淨寬 1m';
  p.角度約定='朝向角為椅軸角（度），0＝朝北，順時針為正；朝向反轉=true 時，觀看箭頭沿椅軸反向。南排因此朝南窗，北排朝北窗；兩排均與窗外法向斜 30°。';
  p.建模約定+=' 座位矩形為對齊 0.5m 格的外接保留範圍，包含斜擺與旋轉；椅身、椅背和方向箭頭均畫在範圍內。光帶是零厚度線，線寬只是符號；窗台與頂棚分層投影，不占主層走道。';
  p.物件=p.物件.filter(o=>!['座位','燈','暖氣','乘務員站位','行李架'].includes(o.類型));
  p.物件.find(o=>o.id==='C1').名稱=p.名稱;
  const add=(id,類型,x,y,寬,深,備註,extra={})=>p.物件.push({id,類型,x,y,寬,深,備註,...extra});
  const id=(prefix,n)=>prefix+String(n).padStart(2,'0');
  for(const [row,side,y] of [[0,'南',0],[1,'北',2]])for(let g=0;g<6;g++) {
    const x=2.5+2*g,table=id('T',row*6+g+1),seats=[id('D',row*12+2*g+1),id('D',row*12+2*g+2)];
    for(let j=0;j<2;j++)add(seats[j],'座位',x+j,y,0.5,1,
      `低背旋轉躺椅；朝向${side}側窗外斜擺 30°；與 ${seats[1-j]} 共用 ${table}；矩形為含旋轉的外接保留範圍`,
      {高:0.5,可預約:true,款式:'低背旋轉躺椅',側:side,朝向角:j===0?30:-30,朝向反轉:row===0,共用圓几:table});
    add(table,'圓几',x+0.5,y+(row===0?0.5:0),0.5,0.5,'雙席共用小圓几；圓形直徑 0.5m，矩形為其精確外接框',
      {高:0.5,形狀:'圓',側:side,座位:seats});
  }
  for(const [n,x,y] of [[1,4,0],[2,10,0],[3,4,2.5],[4,10,2.5]])add(id('H',n),'暖氣',x,y,0.5,0.5,'座位組之間的牆邊暖氣；不侵入走道',{高:0.5});
  add('WC01','服務台',0.5,0,0.5,1,'迎賓角乘務員小服務台；朝東面客，S01 在西側台後',{高:1,朝向:'東',站位:'S01'});
  add('S01','乘務員站位',0,0,0.5,1,'迎賓服務台 WC01 西側台後；北緣直接接中央走道',{服務台:'WC01'});
  add('B01','行李壁櫃',0,2,0.5,1,'迎賓角西牆行李壁櫃；朝東開口，鄰接北側門前支道',{高:2,朝向:'東'});
  for(const [row,side,y] of [[0,'南',0],[1,'北',3]]) {
    add(id('LS',row+1),'光帶',2.5,y,12,0,'窗台下遮光槽內間接暖光；不遮窗、不跨門',{位置:'窗台下',側:side,標高:0.5,色溫K:2700,間接:true});
    add(id('LC',row+1),'光帶',2.5,y,15,0,'頂棚側緣遮光槽內間接暖光；圓頂中央無吊燈，保留夜空視線',{位置:'頂棚邊',側:side,標高:3,色溫K:2700,間接:true});
  }
  writeFileSync(new URL('car1-dome-v2.json',root),JSON.stringify(p,null,2)+'\n');
  console.log(`car1-dome-v2.json：${p.物件.length} 個物件`);
}
if(process.argv[1]===fileURLToPath(import.meta.url))designV2();
