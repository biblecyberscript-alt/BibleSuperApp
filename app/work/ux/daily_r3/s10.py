from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    pg.click('[data-act=layers]'); pg.wait_for_timeout(900); snap(pg,'g0')
    pg.click('[data-act=aa]'); pg.wait_for_timeout(900); snap(pg,'g1')
    print([a for a in els(pg) if not a.startswith(('ent','route','tab','chtab','toast'))])
    print(pg.inner_text('body')[-700:])
