from start import *
import base64
ev=ROOT/'evidence';dst=ev/'poses';dst.mkdir(exist_ok=True)
os.environ.update(STILL='yes',SUNBAY_MODE='?cpu')
with sync_playwright() as p:
 b=browser(p);pg=page(b,1430,240)
 rows=[]
 for i in range(0,57,8):
  res=pg.evaluate("""i=>{
   let poses=['站立','行走','坐下','工作','交談','揮手','微笑'],L=lab.snap(),c=lab.cast.slice(i,i+8),w=1430,h=240,r= L.renderer,world=L.world
   if(!r.software)throw Error('review needs software');L.doors.length=0;world.clear();r.setPixelRatio(1);r.setSize(w,h)
   let out=document.createElement('canvas');out.width=1690;out.height=80+c.length*h;let C=out.getContext('2d'),a=[]
   C.fillStyle='#143443';C.fillRect(0,0,out.width,80)
   C.fillStyle='#fff6dc';C.font='bold 30px sans-serif';C.fillText('SUNBAY    /    Q',32,51);C.textAlign='center';poses.forEach((s,k)=>C.fillText(s,260+w*(k+.5)/7,51))
   for(let [j,q]of c.entries()){
    world.clear();L.roster.length=0
    let y=80+j*h
    C.fillStyle=j%2?'#e5ede6':'#f7f3e8';C.fillRect(0,y,out.width,h);C.fillStyle='#163b48';C.textAlign='left';C.font='bold 31px sans-serif';C.fillText(q.name,28,y+114);C.font='24px sans-serif';C.fillText(q.role,28,y+157,220)
    C.fillStyle='#087867';C.fillText(q.id===0?'PLAYER':q.home?('S'+lab.R[q.home].s+'  •  '+lab.R[q.home].no+' '+lab.R[q.home].name):'00  /  巡行組',28,y+64,224)
    let hs=[]
    for(let [k,s]of poses.entries()){
     let a=lab.skinActor(q,[8+(k-3)*1.62,6],k===1?.97:[2,3].includes(k)?.72:.24)
     L.roster.push(a);lab.pose(a,s,3.47-a.phase)
     a.g.updateMatrixWorld(true)
     let size=t=>new THREE.Box3().setFromObject(t,true).getSize(new THREE.Vector3()).y
     let bottom=Math.min(...a.legs.map(f=>new THREE.Box3().setFromObject(f,true).min.y)),headUp=new THREE.Box3().setFromObject(a.head,true).max.y
     hs.push({pose:s,head:+size(a.head).toFixed(4),full:+(headUp-bottom).toFixed(4),ratio:+((headUp-bottom)/size(a.head)).toFixed(3)})
    }
    let ca=new THREE.OrthographicCamera(-5.67,5.67,.9516,-.9516,.1,200)
    ca.position.set(8,1.85,22);ca.lookAt(8,.76,6);ca.updateMatrixWorld()
    r.setSize(w,h);r.render(nullScene(),ca);C.drawImage(document.getElementById('canvas'),260,y)
    function nullScene(){return world}
    a.push({...q,measure:hs})
   }
   return [a,out.toDataURL('image/jpeg',.94).split(',')[1]]
  }""",i)
  rows+=res[0];(dst/('Q-%02d.jpg'%i)).write_bytes(base64.b64decode(res[1]))
  print('cast',len(rows),flush=True)
 (ev/'poses.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1));b.close()
