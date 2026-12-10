from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'state7.json')
    pg.click('[data-act=open]'); pg.wait_for_timeout(1500)   # Путеводитель "Продолжить"
    print('--after open'); show(pg,700); snap(pg,'c0'); print(ls(pg)['b'])
