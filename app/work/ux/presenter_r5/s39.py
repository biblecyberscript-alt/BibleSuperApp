from s32 import *
def vswipe(pg,dy,x=200,y0=700,steps=8):
    pg.mouse.move(x,y0); pg.mouse.down()
    for i in range(1,steps+1): pg.mouse.move(x,y0+dy*i/steps)
    pg.mouse.up(); pg.wait_for_timeout(500)
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    go4(pg)
    for k in range(4):
        vis=pg.evaluate(r"()=>{const e=document.querySelector('.e.person[data-id=\"person:samaritan-woman\"]');const r=e.getBoundingClientRect();return [r.top|0,r.bottom|0]}")
        print('swipe',k,'scroll',scr(pg),'name at',vis)
        if 60<vis[0]<700: break
        vswipe(pg,-450); n[0]+=1
    ok=tap(pg,'.e.person[data-id="person:samaritan-woman"]',n,'имя «женщина»',wait=600)
    # time map: tap place then map
    tap(pg,'[data-act=sclose]',n,'закрыть',wait=400)
    tap(pg,'.e.place',n,'место (первое видимое)',wait=700); 
    t=time.time(); tap(pg,'[data-act=page][data-id=map]',n,'На карте',wait=10)
    for i in range(40):
        pg.wait_for_timeout(100)
        if 'СТРОИМ' not in body(pg).upper() and i>1: break
    print('map ready ~',int((time.time()-t)*1000),'ms; text:',body(pg)[:80].replace('\n',' | '))
    snap(pg,'mp'); print(log)
