from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    pg.mouse.move(200,500)
    for i in range(80):
        pg.mouse.wheel(0,300); pg.wait_for_timeout(40)
    pg.click('[data-act=door]'); pg.wait_for_timeout(1500)
    pg.screenshot(path=S+'20_ch5_top.png')
    # Aa
    pg.mouse.wheel(0,700); pg.wait_for_timeout(500)
    pg.click('[data-act=aa] >> visible=true >> nth=0'); pg.wait_for_timeout(1000)
    pg.screenshot(path=S+'21_aa_sheet.png')
    print('--aa'); dump(pg,'.sheet button, .sheet [data-act], .sheet input, .sheet [role]',40)
    print(summarize(pg.evaluate(AUDIT_JS)))
    print(pg.evaluate("document.querySelector('.sheet')&&document.querySelector('.sheet').innerText"))
    print(pg.logs)
    b.close()
