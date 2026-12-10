from h2 import *
log=[]; n=[0]
def dump(pg,k=''):
    print('  TEXT:',pg.inner_text('body')[:250].replace('\n',' | ')); 
    print('  ACT:',[a for a in els(pg) if not a.startswith(('toast','chtab','tab|'))][:22])
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log)
    tap(pg,'[data-act=search]',n,'Поиск'); pg.wait_for_timeout(400)
    pg.type('#sq','Ин 4',delay=40); pg.wait_for_timeout(400)
    tap(pg,'[data-act=goverse]',n,'Глава 4',wait=1200); snap(pg,'u0'); dump(pg)
    # cover collapse? scroll text
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=500}"); pg.wait_for_timeout(500); snap(pg,'u1')
    print(pg.evaluate("()=>[...document.querySelectorAll('.e')].map(e=>e.className+'|'+e.dataset.id+'|'+e.innerText).slice(0,15)"))
    c.storage_state(path='st_ch4.json'); print(log)
