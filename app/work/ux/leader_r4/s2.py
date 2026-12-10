from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    show(pg,400)
    # search for chapter 4 from home
    pg.click('[data-act=search]'); pg.wait_for_timeout(500)
    pg.fill('#sq','Ин 4'); pg.wait_for_timeout(600); snap(pg,'b0'); show(pg,600)
    pg.fill('#sq','самарянка'); pg.wait_for_timeout(600); snap(pg,'b1'); show(pg,500)
