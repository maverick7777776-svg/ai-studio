"""Exercise the links between the room menu, the original modules and storage."""
import sys
import json
from pathlib import Path
from capture import load, launch, sync_playwright, serve, goto, AUDIT

INIT = """() => {
 window.clickEl=k=>{const e=document.querySelector(k);if(!e)throw Error('Missing '+k);e.click()};
 window.press=k=>{
  const a=[...document.querySelectorAll('#owSheet .buttons button')];
  const b=a.find(b=>b.firstChild.textContent===k);
  if(!b)throw Error(k+' missing. Options: '+a.map(b=>b.firstChild.textContent));
  b.click();
 };
 window.value=(q,v)=>{const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event('input'))};
 window.counts=()=>{
  const a=AI_SERVER.S.state,b=STUDIO_OPS.S.state;
  const life=JSON.parse(localStorage.getItem('yuyuLifeDistrict')||'{}');
  return {episodes:a.visited.length,power:a.pvisited.length,evidence:a.evidence.length,
    tasks:a.tasks.length,meetings:a.meetings.length,stages:a.meetings[0]?.stages.length,
    inbox:b.inbox.length,works:b.creations.length,gov:b.log.length,
    checks:Yard.checks().length,life:['rest','food','event','laps'].map(k=>life[k]?.length||0)}
 };
}"""

def workflow(browser,url,dest):
    dest.mkdir(parents=True,exist_ok=True)
    errors=[]
    p=load(browser,url,'phone',errors)
    ev=p.evaluate
    ev(INIT)
    results={}
    def shot(name):
        assert not errors, errors
        rect=ev("""()=>{const a=document.querySelector('#owSheet'),b=a.getBoundingClientRect();
        return [b.width,b.height,a.scrollWidth-a.clientWidth,a.querySelector('header b')?.innerText]}""")
        print(name,rect,flush=True)
        assert rect[0]>0 and rect[2]<3,rect
        results[name]=rect
        p.screenshot(path=dest/(name+'.jpg'),quality=92)
    def check():
        assert not errors, errors
        print(ev('counts()'),flush=True)
    goto(p,'ai')
    ev("clickEl('#act')")
    assert ev("document.querySelectorAll('[data-ep]').length")==14
    assert ev("document.querySelectorAll('[data-pw]').length")==4
    shot('hub')
    for i in range(1,15):
        ev("""i=>{ if(i===1)clickEl('[data-ep="1"]');else {clickEl('#next');clickEl('#act')}
        if(Yard.info().models!=='ep'+i)throw Error('Model mismatch '+Yard.info().models);
        if(document.querySelector('#aisEx'))value('#aisEx','84');
        press('送證據桌');if(i===1)press('開派工單');
        advance()}""", i)
        assert ev('counts().evidence')==i,ev('counts()')
        if i==1 or i==14:
            shot('episode-'+str(i))
    check()
    ev("""()=>{press('回總台');clickEl('[data-pw="gen"]')}""")
    for i,key in enumerate(['gen','grid','storage','fuelcell']):
        if i:
            ev("()=>{clickEl('#next');clickEl('#act')}")
        assert ev('Yard.info().models')=='p-'+key
        ev("()=>{value('#aisEx','76');press('送證據桌');advance()}")
        assert ev('counts().evidence')==15+i,ev('counts()')
    shot('fuelcell')
    ev("""()=>{press('回總台');clickEl('[data-work="meet"]');press('開會');press('H 暫緩');press('會後開派工單')}""")
    shot('meeting')
    check()
    assert ev('counts().stages')==4
    goto(p,'gov')
    ev("()=>{clickEl('#act');press('跑治理檢查')}")
    shot('gov')
    ev("""()=>{clickEl('#next');clickEl('#act');value('#opsIn','請研究電力燃料電池');clickEl('#opsSend')}""")
    shot('dispatch')
    ev("""clickEl('[data-act="go"]')""")
    assert ev("Yard.info().models")=='p-fuelcell',ev('Yard.info()')
    goto(p,'create')
    ev("""()=>{clickEl('#act');value('#artT','屋頂的風');press('生成');press('存作品');clickEl('#next');clickEl('#act')}""")
    assert ev("document.querySelectorAll('#owSheet canvas').length")==1
    shot('gallery')
    goto(p,'life')
    for i,label in enumerate(['休息打卡','送出點餐','報名活動','完成一圈']):
        ev("""([i,l])=>{if(i)clickEl('#next');clickEl('#act');press(l)}""",[i,label])
    shot('life')
    goto(p,'B2')
    ev("""()=>{clickEl('#act');value('#owSheet input','泵浦接點待複核');press('保存巡檢紀錄')}""")
    check()
    goto(p,'finance')
    ev("""()=>{clickEl('#act');value('#nwPos','470');press('播放');advance()}""")
    assert ev('NEWSWALL.S.playing')
    ev("press('暫停')")
    shot('replay')
    ev("press('去量化證據桌')")
    assert ev("Yard.info().id")=='3F'
    shot('evidence')
    goto(p,'finance')
    ev("()=>{clickEl('#prev');clickEl('#act');press('失業率')}")
    assert ev("document.querySelector('#owSheet h4').textContent.includes('失業率')")
    shot('macro')
    a=ev('counts()')
    assert a['episodes']==14 and a['power']==4 and a['evidence']==18 and a['inbox']==1
    assert a['works']==1 and a['tasks']>=1 and a['meetings']==1 and a['checks']==1
    assert a['gov']>=1 and a['life']==[1,1,1,1]
    p.reload()
    p.wait_for_function("window.Yard?.info && AI_SERVER.S.loaded && AI_SERVER.power",polling=100)
    ev(INIT)
    b=ev('counts()')
    assert a==b,(a,b)
    for w,h in [(320,640),(360,800),(844,390),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        ev("advance()")
        audit=ev(AUDIT)
        assert audit['fits'],audit
    goto(p,'3F')
    ev("clickEl('#act')")
    assert ev("document.querySelectorAll('#owSheet .buttons button').length")>=2
    ev("clickEl('#owSheet .buttons button')")
    p.wait_for_function("document.querySelector('.lib-book') && document.querySelector('.lib-flow').innerText.length>10",polling=150,timeout=12000)
    assert not errors,errors
    print('PASS. Reload matched',b,flush=True)
    (dest/'audit.json').write_text(json.dumps({'panels':results,'before':a,'after':b,'errors':errors},ensure_ascii=False,indent=2))
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=launch(pw)
        workflow(browser,sys.argv[2] if len(sys.argv)>2 else serve(),
                 Path(sys.argv[1]) if len(sys.argv)>1 else Path('captures/workflow'))
        browser.close()
