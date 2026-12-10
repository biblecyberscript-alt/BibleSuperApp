from lib import *
with sync_playwright() as p:
    b,c,pg=setup_n(p,3,{'ch':4,'v':1})
    print(pg.inner_text('body')[:500].replace('\n',' | '))
    tap(pg,'[data-act=open]','Путеводитель Продолжить (главная)'); 
    print(pg.inner_text('body')[:1200].replace('\n',' | ')); snap(pg,'h6_a'); print(els(pg)[:25])
