from h import *
exec(open('s6.py').read().split('with sync')[0].split('from h import *')[1])
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    pg.click('[data-act=search]'); pg.fill('#sq','колодец'); pg.wait_for_timeout(500)
    pg.click('[data-act=goverse] >> nth=0'); pg.wait_for_timeout(1500)
    pg.mouse.move(200,500)
    for i in range(2): pg.mouse.wheel(0,500); pg.wait_for_timeout(300)
    pg.wait_for_timeout(1500); print('mid',sc(pg),topv(pg))
    pg.click('[data-act=chtab][data-id=people]'); pg.wait_for_timeout(700)
    pg.click('[data-act=ent][data-id="person:samaritan-woman"]'); pg.wait_for_timeout(1000)
    pg.click('[data-act=page][data-id=plinks]'); pg.wait_for_timeout(1000); snap(pg,'f0'); print('LINKS',pg.inner_text('body')[-700:].replace('\n',' | '))
    print([a for a in els(pg) if not a.startswith(('toast','chtab','tab|'))][-15:])
    pg.go_back(); pg.wait_for_timeout(800); print('after back',pg.inner_text('body')[-200:].replace('\n',' | ')); snap(pg,'f1')
