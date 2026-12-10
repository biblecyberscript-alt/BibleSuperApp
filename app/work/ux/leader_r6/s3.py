from h import *
with sync_playwright() as p:
    b,c,pg=start(p,'st0.json')
    ch6(pg)
    pg.click('[data-act=chtab][data-id=plan]'); pg.wait_for_timeout(700); snap(pg,'c_plan'); print('PLAN',pg.inner_text('body')[:900].replace('\n',' | '))
    print([a for a in els(pg) if not a.startswith(('toast','tab|'))])
    pg.click('[data-act=ws][data-id=shop]'); pg.wait_for_timeout(1000); snap(pg,'c_shop'); print('SHOP',pg.inner_text('body')[:1500].replace('\n',' | '))
    print(els(pg))
