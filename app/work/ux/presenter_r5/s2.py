from h2 import *
log=[]; n=[0]
with sync_playwright() as p:
    b,c,pg=start(p); watch(pg,log)
    for i in range(8):
        txt=pg.inner_text('body')[:260].replace('\n',' | ')
        print('SCREEN',i,txt); snap(pg,f'onb{i}')
        a=[x for x in els(pg) if x.startswith(('onb','coach','size','scale'))]; print('  ',a)
        nxt=pg.query_selector('[data-act=onb][data-id=next]')
        if not nxt or not nxt.is_visible(): break
        clk(pg,'[data-act=onb][data-id=next]',n,'Дальше')
        pg.wait_for_timeout(700)
    show(pg,500); snap(pg,'after_onb')
    print(log)
    c.storage_state(path='st_after_onb.json')
