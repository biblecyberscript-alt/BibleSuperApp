from h import *
exec(open('s6.py').read().split('with sync')[0].split('from h import *')[1])
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    pg.click('[data-act=search]'); pg.fill('#sq','колодец'); pg.wait_for_timeout(500)
    pg.click('[data-act=goverse] >> nth=0'); pg.wait_for_timeout(1500)
    pg.click('[data-act=chtab][data-id=people]'); pg.wait_for_timeout(700)
    pg.click('[data-act=ent][data-id="person:jacob-patriarch"]'); pg.wait_for_timeout(1000)
    pg.click('[data-act=page][data-id=person]'); pg.wait_for_timeout(1500)
    pg.click('[data-act=page][data-id=pfamily]'); pg.wait_for_timeout(2500); snap(pg,'h0'); show(pg,500)
    print(pg.inner_text('body')[:800].replace('\n',' | '))
    # chronology toast
    pg.go_back(); pg.wait_for_timeout(500)
