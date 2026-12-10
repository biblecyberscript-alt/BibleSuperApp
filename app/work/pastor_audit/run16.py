from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.click('[data-act=continue] >> nth=0'); pg.wait_for_timeout(1500)
    bb=scroll_to(pg,'.gm[data-id="jacobs-well"]',300); print('i',bb)
    pg.screenshot(path=S+'17_fact_icon_ch4.png')
    pg.mouse.click(*bb); pg.wait_for_timeout(1300)
    pg.screenshot(path=S+'18_fact_open_ch4.png')
    dump(pg,'.gcl button, .gcl [data-act]',20)
    print(summarize(pg.evaluate(AUDIT_JS)))
    print(pg.evaluate("document.querySelector('.gcl')&&document.querySelector('.gcl').innerText"))
    pg.mouse.click(bb[0],bb[1]); pg.wait_for_timeout(600)
    # end of chapter
    pg.mouse.move(200,500)
    for i in range(80):
        pg.mouse.wheel(0,300); pg.wait_for_timeout(60)
    pg.wait_for_timeout(600)
    pg.screenshot(path=S+'19_ch4_end.png')
    print('--end'); dump(pg,n=30)
    print(summarize(pg.evaluate(AUDIT_JS)))
    print(pg.logs)
    b.close()
