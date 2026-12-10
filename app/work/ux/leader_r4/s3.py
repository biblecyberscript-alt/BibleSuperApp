from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    pg.click('[data-act=search]'); pg.wait_for_timeout(500)
    for q in ['Ин 4','Ин 4:14','4:14','глава 4','Ин.4','Иоанн 4','4','колодец','Иаков','живая вода']:
        pg.fill('#sq',q); pg.wait_for_timeout(500)
        print('Q',q,'=>',pg.inner_text('body')[:160].replace('\n',' | '))
