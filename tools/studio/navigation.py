"""Movement vectors, reset, touch, camera and active-scene memory checks."""
import json
import sys
from pathlib import Path
from capture import sync_playwright, launch, serve, load, goto, mode, AUDIT

def test(browser,url):
    errors=[]
    p=load(browser,url,'phone',errors,size=(360,760))
    ev=p.evaluate
    # The intro shows the whole context. On input the follow camera faces the door.
    vectors={}
    for key,axis,sign in [('w',2,-1),('s',2,1),('a',0,-1),('d',0,1)]:
        p.keyboard.press('r')
        before=ev('Yard.info().pos')
        p.keyboard.down(key)
        ev('advance()')
        p.keyboard.up(key)
        after=ev('Yard.info().pos')
        delta=[round(y-x,4) for x,y in zip(before,after)]
        vectors[key]=delta
        assert delta[axis]*sign>.38 and abs(delta[2-axis])<.001,delta
    print('initial vectors',vectors,flush=True)
    p.keyboard.press('r')
    # Check both drag directions against the camera's forward vector.
    rotated={}
    for start,end,sign in [(313,51,-1),(51,313,1)]:
        p.keyboard.press('r')
        p.mouse.move(start,250)
        p.mouse.down()
        p.mouse.move(end,250)
        p.mouse.up()
        p.keyboard.down('w')
        ev('advance()')
        p.keyboard.up('w')
        x,y,z=ev('Yard.info().pos')
        assert x*sign>.38 and abs(z-3.29)<.003,(x,y,z)
        rotated['left' if sign<0 else 'right']=[x,y,z]
    pos=ev('Yard.info().pos')
    for k in ['cut','bird','walk']*2:
        mode(p,k)
        assert ev('Yard.info().pos')==pos
    p.keyboard.press('r')
    assert ev('Yard.info().pos')==[0,0,3.29]
    p.touchscreen.tap(51,32)
    assert ev("document.querySelectorAll('[data-area]').length")==18
    ev('document.querySelector("#owSheet header button").click()')
    # Repeat the same cycle twice to check for live GPU buffers piling up.
    memory=[]
    for i in range(2):
        run=[]
        for key in ['ai','9F','finance','B2','1F']:
            goto(p,key)
            info=ev(AUDIT)
            run.append([key,info['areas'],info['meshes'],info['textures']])
            assert info['fits'] and info['areas']==1
            initial=ev('Yard.info().hands')
            now=ev('()=>{advance();return Yard.info().hands}')
            assert all(a!=b for a,b in zip(initial,now)),key
        memory.append(run)
        print('renderer resources',run,flush=True)
    assert memory[0]==memory[1],memory
    # Test HUD bounds at the narrowest portrait width with every station title.
    p.set_viewport_size(dict(width=320,height=640))
    labels=0
    for key in ['gov','life','ai','power','create','finance']:
        goto(p,key)
        for _ in range(ev("Yard.getStops(Yard.info().id).length")):
            r=ev(AUDIT)
            assert r['fits'],r
            labels+=1
            ev("document.querySelector('#next').click()")
    assert not errors,errors
    p.close()
    return dict(initialVectors=vectors,rotated=rotated,memory=memory,hudLabels=labels,errors=errors)

if __name__=='__main__':
    with sync_playwright() as pw:
        b=launch(pw)
        results=test(b,serve())
        print('PASS',results,flush=True)
        if len(sys.argv)>1:
            Path(sys.argv[1]).write_text(json.dumps(results,indent=2))
        b.close()
