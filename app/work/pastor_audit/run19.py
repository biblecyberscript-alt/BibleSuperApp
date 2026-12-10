from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.click('[data-act=tab][data-id=workshop]'); pg.wait_for_timeout(1500)
    pg.screenshot(path=S+'25_workshop.png')
    print('--ws'); dump(pg,n=60)
    print(summarize(pg.evaluate(AUDIT_JS)))
    print(pg.evaluate("document.querySelector('.scroll, .screen').innerText.slice(0,1500)"))
    pg.mouse.move(200,500); pg.mouse.wheel(0,900); pg.wait_for_timeout(500)
    pg.screenshot(path=S+'26_workshop_scrolled.png')
    print(pg.logs)
    b.close()
