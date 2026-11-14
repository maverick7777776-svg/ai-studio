// 原創空間設計的來源。只寫入本腳本上一層的 plans/。
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { designMore } from './design-more.mjs';
if(process.argv.includes('--new')){designMore();process.exit(0);}
const root = fileURLToPath(new URL('../', import.meta.url));
const names = ['1 號觀景圓頂車', '2 號圖書車', '3 號餐車', '4 號工作車', '5 號郵務車', '6 號臥鋪車', '7 號唱片車', '8 號檢修車', '守車'];
const pad = n => String(n).padStart(2, '0');
function plan(名稱, 寬, 深, 比例, 說明) {
  return { 名稱, 單位:'公尺', 原點:'圖左下', 北:'上', 格:0.5, 範圍:{寬,深},
    排版:'單一連續平面；不分排、不壓縮、不重排世界座標。圖框外為圖名、尺寸與設備表。',
    製圖:{每公尺像素:比例, 字型:'Microsoft JhengHei', 說明},
    建模約定:'牆、窗、門與護欄以零厚度定位線表示；線寬僅供製圖。門是淨開口，滑門不占走道。高為物件高度；標高為底部高度。尺寸均為設計值。', 物件:[] };
}
function add(p,id,類型,x,y,寬,深,備註='',extra={}) {
  const o={id,類型,x,y,寬,深,備註,...extra}; p.物件.push(o); return o;
}
function walls(p,prefix,x,y,w,d,openings) {
  for(const side of ['南','北','西','東']) {
    const horizontal = side==='南'||side==='北', len=horizontal?w:d;
    const cuts = openings.filter(o=>o.側===side).map(o=>horizontal?[o.x-x,o.x-x+o.寬]:[o.y-y,o.y-y+o.深]).sort((a,b)=>a[0]-b[0]);
    let cursor=0, n=0;
    for(const [a,b] of [...cuts,[len,len]]) {
      if(a>cursor) add(p,`${prefix}-${side}${++n}`,'牆',horizontal?x+cursor:(side==='西'?x:x+w),horizontal?(side==='南'?y:y+d):y+cursor,horizontal?a-cursor:0,horizontal?0:a-cursor,'定位線；門窗處留空');
      cursor=b;
    }
  }
}
function train(title) {
  const p=plan(title,188,3,64,'九節一字排開；西端為車頭。中央走道與風擋淨寬均為 1 公尺。');
  names.forEach((n,i)=>{
    const x=i*21, prefix=`C${i+1}`, openings=[];
    add(p,prefix,'車廂',x,0,20,3,n,{名稱:n,車序:i+1,高:4.5});
    add(p,`${prefix}-A`,'走道',x,1,20,1,'中央走道；淨寬 1 公尺',{淨寬:1});
    for(const side of ['南','北']) for(const [j,dx] of [1,18].entries()) {
      openings.push(add(p,`${prefix}-${side}門${j+1}`,'車門',x+dx,side==='南'?0:3,1,0,'兩側上下車滑門；淨開口 1 公尺',{側:side,淨寬:1,車廂:prefix}));
      add(p,`${prefix}-${side}支道${j+1}`,'走道',x+dx,side==='南'?0:2,1,1,'上下車門前支道，與中央走道連通',{淨寬:1});
    }
    for(const side of ['西','東']) if((side==='西'&&i>0)||(side==='東'&&i<8)) {
      openings.push(add(p,`${prefix}-${side}門`,'連通門',side==='西'?x:x+20,1,0,1,'端部滑門；淨開口 1 公尺',{側:side,淨寬:1,車廂:prefix}));
    }
    walls(p,`${prefix}-牆`,x,0,20,3,openings);
    if(i<8) add(p,`G${i+1}`,'風擋',x+20,1,1,1,'相鄰車廂之間；長 1 公尺、淨寬 1 公尺',{淨寬:1});
  });
  return p;
}
const overview=train('夜航列車｜九節編組總平面');
const dome=plan('夜航列車｜1 號觀景圓頂車',20,3,128,'主層平面；圓頂為上層投影。24 席可預約，中央走道淨寬 1 公尺。');
add(dome,'C1','車廂',0,0,20,3,names[0],{名稱:names[0],高:4.5});
add(dome,'A01','走道',0,1,20,1,'中央走道 1 公尺；端部連通門與上下車門支道連接',{淨寬:1});
const openings=[];
for(const side of ['南','北']) for(const [j,x] of [1,18.5].entries()) {
  openings.push(add(dome,`E-${side}${j+1}`,'車門',x,side==='南'?0:3,1,0,'上下車滑門；淨開口 1 公尺',{側:side,淨寬:1}));
  add(dome,`A-${side}${j+1}`,'走道',x,side==='南'?0:2,1,1,'門前支道，與中央走道接通',{淨寬:1});
}
// 車頭端封閉，東端接 2 號車；與總平面端部一致。
openings.push(add(dome,'E-東','連通門',20,1,0,1,'往 2 號圖書車；淨開口 1 公尺',{側:'東',淨寬:1}));
for(let side=0;side<2;side++) for(let i=0;i<6;i++) {
  openings.push(add(dome,`W${pad(side*6+i+1)}`,'窗',3+i*2,side===0?0:3,1,0,'固定窗；不作通行開口',{側:side===0?'南':'北',高:1.5,標高:1}));
}
walls(dome,'牆',0,0,20,3,openings);
for(let side=0;side<2;side++) for(let i=0;i<12;i++)
  add(dome,`D${pad(side*12+i+1)}`,'座位',3+i,side===0?0.5:2,0.5,0.5,'可預約單席；面向中央走道',{高:1,可預約:true,朝向:side===0?'北':'南'});
for(let i=0;i<6;i++) add(dome,`L${pad(i+1)}`,'燈',3.5+i*2.5,1.5,0,0,'天花燈；不占地面淨空',{高:0.5,標高:2.5,層:'天花'});
for(let side=0;side<2;side++) for(let i=0;i<2;i++) add(dome,`H${pad(side*2+i+1)}`,'暖氣',4.5+i*7,side===0?0:2.5,1,0.5,'壁邊暖氣；前方為座位間隙',{高:0.5});
add(dome,'S01','乘務員站位',0.5,0.5,0.5,0.5,'車頭端乘務員值勤點');
add(dome,'B01','行李架',0,2,1,0.5,'入口行李架；不侵入門前支道',{高:1.5});
add(dome,'ST01','樓梯',15,2,2.5,1,'沿東向上圓頂；入口在西端，側向接中央走道',{高:1.5,淨寬:1,上行:'東',起點標高:0,終點標高:1.5});
add(dome,'ST02','上層平台',17.5,2,1,1,'圓頂樓梯上端平台；東側止於北側門前支道之前',{高:0,標高:1.5,淨寬:1});
add(dome,'DOME','圓頂投影',2.5,0.5,15,2,'虛線為上層圓頂投影，非主層隔牆',{高:1.5,標高:3,層:'上層'});

const platform=plan('夜航列車｜燈籠渡口月台與車門',28,18,104,'局部車廂長 10 公尺，兩端省略；月台標高 0.5，街道標高 0。坡道長 6、寬 1.5 公尺。');
add(platform,'CAR','車廂',8,14,10,3,'車廂局部；東西兩端為剖切線，並非端牆',{名稱:'車廂局部（兩端省略）',高:4.5,局部:true});
add(platform,'CA','走道',8,15,10,1,'車內中央走道',{淨寬:1});
add(platform,'DA','走道',12,14,1,1,'車門內支道',{淨寬:1});
const po=[add(platform,'E01','車門',12,14,1,0,'對準踏板的滑門；淨開口 1 公尺',{側:'南',淨寬:1})];
for(const [i,x] of [9,11,14,16].entries()) po.push(add(platform,`W${pad(i+1)}`,'窗',x,17,1,0,'北側固定窗',{側:'北',高:1.5,標高:1}));
// 僅南北側牆，兩端以剖切線另外表示。
const dummy=plan('',28,18,104,''); walls(dummy,'CAR-牆',8,14,10,3,po);
platform.物件.push(...dummy.物件.filter(o=>o.寬>0));
add(platform,'CUT-W','剖切線',8,14,0,3,'車廂往西延續'); add(platform,'CUT-E','剖切線',18,14,0,3,'車廂往東延續');
add(platform,'PL','月台',0,8,28,5.5,'燈籠渡口月台；標高 0.5 公尺',{標高:0.5});
add(platform,'EDGE','月台邊緣',0,13.5,28,0,'距車身 0.5 公尺；僅踏板處跨越');
add(platform,'SAFE','安全線',0,12.5,28,0,'距月台邊緣 1 公尺；上下車走道垂直穿越');
add(platform,'STEP','踏板',12,13.5,1,0.5,'跨越車身與月台間隙，與車內及月台平接',{淨寬:1,通行方向:'南北',標高:0.5});
add(platform,'PA','走道',12,8,1,5.5,'由月台出口直達踏板；全段淨寬 1 公尺',{淨寬:1});
add(platform,'EXIT','出口',12,8,1.5,0,'月台往渡口街道；淨開口 1.5 公尺',{側:'南',淨寬:1.5});
add(platform,'RA','坡道',12,2,1.5,6,'往南下降至街道；落差 0.5 公尺，坡度 1:12',{淨寬:1.5,高:0.5,起點標高:0,終點標高:0.5});
add(platform,'RW','護欄',12,2,0,6,'坡道西側護欄',{高:1}); add(platform,'RE','護欄',13.5,2,0,6,'坡道東側護欄',{高:1});
add(platform,'PW','護欄',0,8,12,0,'月台南側護欄；出口留空',{高:1}); add(platform,'PE','護欄',13.5,8,14.5,0,'月台南側護欄；出口留空',{高:1});
add(platform,'ROAD','街道',0,0,28,2,'渡口街道步行段；與坡道下端平接',{標高:0});
add(platform,'SA','走道',12,0.5,13,1,'街道向東步行帶，接坡道下端',{淨寬:1});
add(platform,'BENCH','長椅',3,9,3,0.5,'候車長椅',{高:0.5});
add(platform,'SIGN','告示牌',19,9,2,0.5,'燈籠渡口出口指引',{高:2});
for(const [i,x] of [4,24].entries()) add(platform,`L${pad(i+1)}`,'燈',x,11,0.5,0.5,'月台燈籠立燈',{高:3});
add(platform,'R01','路線',12.5,1,0,0,'車門 → 踏板 → 月台出口 → 坡道 → 渡口街道',{點:[[12.5,15.5],[12.5,1],[24,1]],淨寬:1});

const patrol=train('夜航列車｜車長夜間巡檢路線');
patrol.製圖.說明='與總平面完全相同的世界座標。從守車往西，依 P01 至 P10 巡檢；箭頭朝車頭。';
const checks=[
  [177.5,'連通門','C9-西門','確認守車西側門鎖與滑門動作'],
  [157.5,'暖氣',null,'確認檢修車暖氣無異味、表面溫度正常'],
  [136.5,'燈',null,'確認唱片車夜燈亮度穩定'],
  [115.5,'行李架',null,'確認臥鋪車行李架固定、無物品滑落'],
  [94.5,'車門','C5-南門1','確認郵務車南側上下車門鎖閉'],
  [73.5,'暖氣',null,'確認工作車暖氣運轉與周邊淨空'],
  [52.5,'燈',null,'確認餐車照明無閃爍'],
  [31.5,'行李架',null,'確認圖書車行李架與書箱固定'],
  [14.5,'車門','C1-北門2','確認觀景車北側上下車門鎖閉'],
  [3.5,'燈',null,'確認觀景車前端夜燈；巡檢結束']
];
checks.forEach(([x,type,target,content],i)=>{
  if(!target) {
    target=`F${pad(i+1)}`;
    add(patrol,target,type,x, type==='暖氣'?0:2.5,type==='燈'?0:1,type==='燈'?0:0.5,'巡檢對象',{高:type==='行李架'?1.5:0.5,...(type==='燈'?{標高:2.5,層:'天花'}:{})});
  }
  add(patrol,`P${pad(i+1)}`,'巡檢點',x,1.5,0,0,content,{順序:i+1,檢查內容:content,對象:target});
});
add(patrol,'R01','路線',3.5,1.5,0,0,'起點：守車 P01；終點：1 號車 P10；全程 174 公尺',{點:checks.map(c=>[c[0],1.5]),淨寬:1,巡檢順序:checks.map((_,i)=>`P${pad(i+1)}`)});
// 放大圖側門採同一位置，以免建模時兩份圖發生矛盾。
for(const p of [overview,patrol]) {
  // 第一節的東側上下車門與放大圖一致；重新建立其側牆。
  for(const o of p.物件) if(['C1-南門2','C1-北門2','C1-南支道2','C1-北支道2'].includes(o.id)) o.x=18.5;
  p.物件=p.物件.filter(o=>!o.id.startsWith('C1-牆'));
  walls(p,'C1-牆',0,0,20,3,p.物件.filter(o=>o.id.startsWith('C1-')&&['車門','連通門'].includes(o.類型)));
}
for(const [file,p] of [['train-overview',overview],['car1-dome',dome],['platform-door',platform],['patrol-route',patrol]]) {
  writeFileSync(path.join(root,`${file}.json`),JSON.stringify(p,null,2)+'\n','utf8');
  console.log(`${file}.json：已設計 ${p.物件.length} 個物件`);
}
