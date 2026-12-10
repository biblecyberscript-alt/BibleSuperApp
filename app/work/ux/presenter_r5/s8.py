from h2 import *
log=[]; n=[0]
def dump(pg):
    print('  TEXT:',pg.inner_text('body')[:350].replace('\n',' | ')); 
    print('  ACT:',[a for a in els(pg) if not a.startswith(('toast','chtab','tab|'))][:25])
def go4(pg):
    tap(pg,'[data-act=search]',n,'Поиск'); pg.wait_for_timeout(400)
    pg.type('#sq','Ин 4',delay=40); pg.wait_for_timeout(400)
    tap(pg,'[data-act=goverse]',n,'Глава 4',wait=1200)
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    pg.evaluate("()=>{document.querySelector('.e.person[data-id=\"person:samaritan-woman\"]').scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
    tap(pg,'.e.person[data-id="person:samaritan-woman"]',n,'Имя: женщина',wait=700)
    tap(pg,'[data-act]',n,'Подробнее',txt='Подробнее',wait=900); snap(pg,'w0'); dump(pg)
    print(log)
