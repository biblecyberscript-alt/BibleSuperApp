from h2 import *
log=[]; n=[0]
def dump(pg):
    print('  TEXT:',pg.inner_text('body')[:300].replace('\n',' | ')); 
    print('  ACT:',[a for a in els(pg) if not a.startswith(('toast','chtab','tab|'))][:22])
def go4(pg):
    tap(pg,'[data-act=search]',n,'Поиск'); pg.wait_for_timeout(400)
    pg.type('#sq','Ин 4',delay=40); pg.wait_for_timeout(400)
    tap(pg,'[data-act=goverse]',n,'Глава 4',wait=1200)
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    pg.evaluate("()=>{const e=document.querySelector('.e.person[data-id=\"person:samaritan-woman\"]');e.scrollIntoView({block:'center'})}"); pg.wait_for_timeout(500)
    snap(pg,'v0')
    t=time.time(); tap(pg,'.e.person[data-id="person:samaritan-woman"]',n,'Имя: женщина',wait=700); snap(pg,'v1'); dump(pg)
    c.storage_state(path='st_v1.json'); print(log)
