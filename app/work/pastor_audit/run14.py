from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    bb=scroll_to(pg,'.gm[data-id^="q:"]'); pg.mouse.click(*bb); pg.wait_for_timeout(1000)
    pg.mouse.click(368,bb[1]); pg.wait_for_timeout(800)
    for i in range(12):
        pg.mouse.wheel(0,150); pg.wait_for_timeout(120)
    print(pg.evaluate("[...document.querySelectorAll('.gm')].map(e=>e.dataset.id+':'+Math.round(e.getBoundingClientRect().top))"))
    print(pg.evaluate("[...document.querySelectorAll('#rscroll,.scroll')].map(e=>e.id+e.className+e.scrollTop+'/'+e.scrollHeight)"))
    bb=scroll_to(pg,'.gm[data-id="lamb"]'); print('lamb',bb)
    pg.screenshot(path=S+'17_fact_icon.png')
    pg.mouse.click(*bb); pg.wait_for_timeout(1200)
    pg.screenshot(path=S+'18_fact_open.png')
    dump(pg,'.gcl button, .gcl [data-act]',20)
    print(summarize(pg.evaluate(AUDIT_JS)))
    print(pg.evaluate("document.querySelector('.gcl')&&document.querySelector('.gcl').innerText"))
    print(pg.logs)
    b.close()
