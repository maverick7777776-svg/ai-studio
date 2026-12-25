const {rooms:R,nodes:N,catalog,market,ai}=DATA, $=id=>document.getElementById(id),T=THREE,pi=Math.PI,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),fmt=i=>String(i).padStart(2,'0'),safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),hash=v=>Array.from(String(v)).reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,13),byId=Object.fromEntries(N.map(t=>[t.id,t])),keys=new Set(),now=()=>performance.now(),mobile=()=>innerWidth<740;
const DB='sunbay.s1.d01.1',blank=()=>({version:3,area:1,day:1,time:520,sky:0,season:1,xp:0,done:{},bonds:{},visits:{},ops:{},loans:{},favs:{},progress:{},tasks:[],locks:{},fault:{},log:[],lots:{},tickets:[],active:'GD-01',mode:'',trip:'',extra:{},pref:{size:16,density:1,contrast:false,motion:false,quality:1,muted:false,freeze:false}});
function valid(v){return v&&v.version===3&&dValid(v.d01)&&R[v.area]&&v.pref&&v.done&&v.bonds&&v.visits&&v.progress&&v.locks&&v.fault&&v.extra&&v.ops&&v.lots&&Array.isArray(v.tickets)&&Array.isArray(v.log)&&Array.isArray(v.tasks)&&[1,2].includes(v.season)&&Number.isFinite(v.time)&&v.time>=0&&v.time<1440&&[16,18,20].includes(v.pref.size)&&[0,1,2].includes(v.pref.quality)&&[0,1,2].includes(v.pref.density)}
function restore(k){try{let a=JSON.parse(localStorage.getItem(k));if(valid(a))return a}catch{}return null}
let S=restore(DB)||blank();for(let k of Object.keys(S.visits))if(!R[k]||k==='0'||!(S.visits[k]>0))delete S.visits[k]
let z=R[S.area],sel=null,current=null,loaded=false,timer=0,clock=.55,walk=null,dest=null,mode='view',roster=[],player,focusKey='',doorHold=0,travelDelay=0,renderStage=0,seatKey='',popTime=0;
function save(k=DB){try{localStorage.setItem(k,JSON.stringify(S));return true}catch{return false}}
function log(t){S.log.unshift('D'+S.day+' '+timeString()+'　'+t);S.log.length=Math.min(60,S.log.length);save()}
function note(msg){$('toast').textContent=msg;$('toast').classList.add('up');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('up'),3150)}
function timeString(){return fmt(Math.floor(S.time/60))+':'+fmt(Math.floor(S.time%60))}
function count(s){return N.filter(x=>(!s||x.season===s)&&completedP1(x.id)).length}
function unlock(){if(S.season===1&&(Object.keys(S.done).length||done1())&&S.extra.talked){S.season=2;note('已開放第二季生產任務與電力研究');log('第二季解鎖')}}
function reason(n){return n.season>S.season?'完成任一第一季節點，再和同事交談一次':n.prev&&!completedP1(n.prev)?'需先交件 '+n.prev:''}
function issue(n,reading,choice){if(reason(n)||z.id!==n.area||S.done[n.id]||reading!==n.metric||choice!==n.program||inter(findItem(n.spot))||S.fault[z.id])return false;
 S.done[n.id]={day:S.day,at:n.area,from:n.prev||n.input,lot:n.output,step:n.program,metric:n.metric,operator:n.role};S.lots[n.id]=n.output;S.active=n.next||N.find(m=>!completedP1(m.id)&&!reason(m))?.id||'';S.xp+=n.partner?8:5;S.progress[n.code]=(S.progress[n.code]||0)+1;unlock();log(n.id+' · '+n.output);return true}
const findItem=(id,r=z)=>r.items.find(x=>x.k===id),tag=t=>z.no+'-'+t.k;
function inter(t){return [t.k,...(t.over||[])].find(k=>S.locks[z.no+'-'+k])}
function mem(t){return S.ops[tag(t)]||0}
function tick(t){S.ops[tag(t)]=1+mem(t);S.extra[t.field]=mem(t);if(t.k==='01')S.extra['d'+S.day+'-'+z.id]=true;if(mem(t)==1)S.xp++;log(tag(t)+' '+t.n+' · '+t.act)}
// 全園工位進度真計數：分母=各區可操作工位總數，分子=實際操作/記錄過的不重複工位數（S.ops 持久化）
const stationKeys=new Set(R.slice(1).flatMap(r=>r.items.filter(t=>t.op).map(t=>r.no+'-'+t.k))),stationTotal=stationKeys.size
function operatedStations(){let n=0;for(let k of stationKeys)if(S.ops[k]>0)n++;return n}
function flag(t){return t&&S.locks[tag(t)]}
function cycleTime(minutes){S.time+=minutes;while(S.time>=1440){S.time-=1440;S.day++;S.sky=(S.sky+1)%3}}
function infoFor(t){return t.act+'　'+(t.op?'操作面 '+t.side+' · '+t.port:t.parent?'依附 '+t.parent:'高度 '+t.level+' m')}
const num=x=>Number(x.toFixed(3)),rand=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);

