from h2 import *
exec(open('s8.py').read().split('with sync')[0].split('from h2 import *')[1])
def sh(pg,name,ms=[300,800,1500,2500]):
    last=0
    for m in ms:
        pg.wait_for_timeout(m-last); last=m; pg.screenshot(path=f'{name}_{m}.png')
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    pg.evaluate("()=>{document.querySelector('.e.place[data-id=\"place:jacobs-well\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'.e.place[data-id="place:jacobs-well"]',n,'Место: колодезь',wait=800)
    t=time.time(); tap(pg,'[data-act=page][data-id=map]',n,'На карте',wait=10); sh(pg,'y_map'); dump(pg)
    t0=time.time()
    pg.wait_for_function("()=>document.querySelector('canvas, .maplibregl-canvas, svg')!=null",timeout=8000)
    print('map canvas',int((time.time()-t)*1000))
    print(pg.evaluate("()=>[...document.querySelectorAll('canvas')].length"))
    print(log)
