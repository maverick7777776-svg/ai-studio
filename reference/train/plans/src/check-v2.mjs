import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const original=JSON.parse(readFileSync(new URL('../car1-dome.json',import.meta.url),'utf8'));
const code=(prefix,n)=>prefix+String(n).padStart(2,'0');
export function validateV2(p) {
  const must=(c,m)=>assert.ok(c,`car1-dome-v2: ${m}`),get=id=>p.物件.find(o=>o.id===id);
  must(p.名稱==='1 號觀景圓頂車（v2・夜空畫廊）','圖名不符');
  assert.deepEqual(p.範圍,{寬:20,深:3},'v2 車體範圍');
  const seats=p.物件.filter(o=>o.類型==='座位'),tables=p.物件.filter(o=>o.類型==='圓几');
  must(seats.length===24&&tables.length===12,'須有 24 席、12 張圓几');
  for(let i=1;i<=24;i++)must(get(code('D',i))?.類型==='座位',`缺少 ${code('D',i)}`);
  for(const [row,side,y] of [[0,'南',0],[1,'北',2]]) {
    must(seats.filter(o=>o.側===side).length===12&&tables.filter(o=>o.側===side).length===6,`${side}排須為 6 組 12 席`);
    for(let g=0;g<6;g++) {
      const t=get(code('T',row*6+g+1)),pair=[code('D',row*12+2*g+1),code('D',row*12+2*g+2)];
      must(t?.類型==='圓几'&&t.側===side&&t.形狀==='圓'&&t.寬===0.5&&t.深===0.5,`圓几編號／圓形尺寸 ${t?.id}`);
      assert.deepEqual(t.座位,pair,`${t.id} 雙席清單`);
      must(seats.filter(s=>s.共用圓几===t.id).length===2,`${t.id} 必須且只能供兩席共用`);
      const [a,b]=pair.map(get);
      must(a.x+a.寬===t.x&&t.x+t.寬===b.x&&a.y===y&&b.y===y&&t.y>=y&&t.y+t.深<=y+a.深,`${t.id} 必須實際位於同組兩席之間`);
      for(const s of [a,b]) {
        must(s.側===side&&s.可預約===true&&s.共用圓几===t.id,`${s.id} 配對／預約錯誤`);
        must(s.款式==='低背旋轉躺椅'&&s.高===0.5&&s.備註.includes('窗外'),`${s.id} 須是朝窗外的低背旋轉躺椅`);
        must([30,-30].includes(s.朝向角)&&s.朝向反轉===(row===0),`${s.id} 椅軸角或觀看方向錯誤`);
        const dy=Math.cos(s.朝向角*Math.PI/180)*(s.朝向反轉?-1:1);
        must(side==='北'?dy>0:dy<0,`${s.id} 沒有朝窗外`);
        must(s.寬===0.5&&s.深===1,`${s.id} 外接保留框應為 0.5×1m`);
        // 與繪圖的椅身尺寸相同；旋轉後四角仍須落在 JSON 保留框內。
        const angle=s.朝向角*Math.PI/180;
        const w=0.24*Math.abs(Math.cos(angle))+0.55*Math.abs(Math.sin(angle));
        const d=0.24*Math.abs(Math.sin(angle))+0.55*Math.abs(Math.cos(angle));
        must(w<=s.寬&&d<=s.深,`${s.id} 斜椅超出外接框`);
      }
    }
  }
  const fixed=original.物件.filter(o=>o.id.startsWith('E-')||['ST01','ST02','DOME'].includes(o.id)||o.類型==='窗');
  must(p.物件.filter(o=>['車門','連通門'].includes(o.類型)).length===5,'車門／端門數量須和舊版一致');
  must(p.物件.filter(o=>o.類型==='窗').length===12,'須保留 12 扇窗');
  for(const o of fixed)assert.deepEqual(get(o.id),o,`${o.id} 須與舊版完全相同`);
  for(const a of p.物件.filter(o=>o.類型==='走道'))must(a.淨寬>=1&&Math.min(a.寬,a.深)>=1,`${a.id} 淨寬小於 1m`);
  assert.deepEqual(get('A01'),original.物件.find(o=>o.id==='A01'),'中央走道位置／淨寬');
  must(!p.物件.some(o=>/^L0[1-6]$/.test(o.id)||o.類型==='燈'),'不得保留吊燈');
  const strips=p.物件.filter(o=>o.類型==='光帶');
  must(strips.length>=4,'缺少窗台下或頂棚邊光帶');
  for(const [prefix,position,z] of [['LS','窗台下',0.5],['LC','頂棚邊',3]])for(const [side,y] of [['南',0],['北',3]]) {
    must(strips.some(o=>o.id.startsWith(prefix)&&o.位置===position&&o.側===side&&o.y===y&&o.標高===z),`缺少${side}側${position}光帶`);
  }
  for(const o of strips)must(/^(LS|LC)\d+$/.test(o.id)&&o.深===0&&o.寬>0&&o.間接===true&&o.色溫K===2700&&[0,3].includes(o.y),`${o.id} 須是牆邊間接暖光帶`);
  const heaters=p.物件.filter(o=>o.類型==='暖氣');
  must(heaters.length===4,'須有四組暖氣');
  for(let i=1;i<=4;i++)must(get(code('H',i))?.類型==='暖氣',`缺少 ${code('H',i)}`);
  for(const h of heaters)must(h.y===0||h.y+h.深===3,`${h.id} 須靠牆`);
  const desk=get('WC01'),staff=get('S01'),bag=get('B01');
  must(desk?.類型==='服務台'&&staff?.類型==='乘務員站位'&&bag?.類型==='行李壁櫃','迎賓角設備缺漏');
  must(desk.x+desk.寬<=1&&bag.x===0&&bag.x+bag.寬<=1,'迎賓角須在西端且行李櫃靠西牆');
  must(staff.x+staff.寬===desk.x&&staff.y===desk.y&&staff.深===desk.深&&staff.服務台===desk.id&&desk.站位===staff.id,'S01 須在 WC01 西側台後');
}

export function selfTestV2(plan,validate) {
  let count=0;
  const reject=(name,mutate)=>{const p=structuredClone(plan);mutate(p);assert.throws(()=>validate(p,'car1-dome-v2'),undefined,`v2 ${name} 應拒絕`);count++;};
  const change=(id,values)=>p=>Object.assign(p.物件.find(o=>o.id===id),values);
  reject('缺席',p=>p.物件=p.物件.filter(o=>o.id!=='D24'));
  reject('重複座號',change('D24',{id:'D23'}));
  reject('缺圓几',p=>p.物件=p.物件.filter(o=>o.id!=='T01'));
  reject('三席共用',change('D03',{共用圓几:'T01'}));
  reject('圓几反向配對錯誤',change('T01',{座位:['D01','D03']}));
  reject('圓几不在兩席間',change('T01',{x:18}));
  reject('圓几不是圓',change('T01',{形狀:'方'}));
  reject('座位偏格',change('D01',{x:2.6}));
  reject('座位侵道',change('D01',{y:0.5}));
  reject('窄走道',change('A01',{深:0.5,淨寬:0.5}));
  reject('門移位',change('E-南1',{x:1.5}));
  reject('樓梯移位',change('ST01',{x:15.5}));
  reject('平台移位',change('ST02',{x:17}));
  reject('窗移位',change('W01',{x:3.5}));
  reject('重加吊燈',p=>p.物件.push(structuredClone(original.物件.find(o=>o.id==='L01'))));
  reject('無光帶',p=>p.物件=p.物件.filter(o=>o.類型!=='光帶'));
  reject('無頂棚光帶',p=>p.物件=p.物件.filter(o=>!o.id.startsWith('LC')));
  reject('無北窗台光帶',p=>p.物件=p.物件.filter(o=>o.id!=='LS02'));
  reject('非間接光',change('LS01',{間接:false}));
  reject('暖氣缺漏',p=>p.物件=p.物件.filter(o=>o.id!=='H04'));
  reject('暖氣堵走道',change('H01',{y:1}));
  reject('錯斜角',change('D01',{朝向角:0}));
  reject('南排朝內',change('D01',{朝向反轉:false}));
  reject('北排朝內',change('D13',{朝向反轉:true}));
  reject('高背椅',change('D01',{高:1}));
  reject('服務台堵道',change('WC01',{y:1}));
  reject('台後站位錯誤',change('S01',{服務台:'B01'}));
  reject('行李櫃離牆',change('B01',{x:0.5}));
  return count;
}
