from start import *
import base64
ev=ROOT/'evidence'/'poses'
os.environ.update(STILL='1',SUNBAY_MODE='?cpu')
with sync_playwright() as p:
 b=browser(p);pg=page(b,310,358)
 for i in range(1,27):
  data=pg.evaluate("""i=>{
    lab.enter(i);let s=lab.snap(),a=s.player,p=['站立','行走','坐下','工作','交談','揮手','微笑']
    let e=document.createElement('canvas'),W=310,H=358;e.width=W*7;e.height=H+100;let c=e.getContext('2d')
    c.fillStyle='#133742';c.fillRect(0,0,e.width,e.height)
    c.font='bold 30px sans-serif';c.fillStyle='#f7f5e6';c.fillText(s.z.no+'   '+s.z.name+'     /     S'+s.z.s+'    •    晴灣旅人',22,39)
    lab.setClock(3.47);a.yaw=.17;lab.setFocus(a,2.89)
    for(let [j,pose] of p.entries()){
     a.override=pose;if(j===1||j===2||j===3)a.yaw=.92;else a.yaw=.17
     lab.redraw();if(a.pose!==pose)throw Error(pose)
     c.fillStyle='#dcece4';c.fillRect(W*j,55,W,H);c.drawImage(document.getElementById('canvas'),W*j,55,W,H)
     c.fillStyle='#f5eecf';c.font='bold 25px sans-serif';c.fillText(pose,j*W+130,H+86)
    }
    return e.toDataURL('image/jpeg',.91).split(',')[1]
  }""",i)
  (ev/('Room-%02d.jpg'%i)).write_bytes(base64.b64decode(data))
  print(i,flush=True)
 b.close()
