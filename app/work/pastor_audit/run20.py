from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.click('[data-act=tab][data-id=workshop]'); pg.wait_for_timeout(1000)
    pg.locator('.frow').filter(has_text='Карта').first.click(); pg.wait_for_timeout(1800)
    pg.screenshot(path=S+'27_format_map.png')
    print('--fmt'); dump(pg,n=40)
    print(summarize(pg.evaluate(AUDIT_JS)))
    pg.mouse.move(200,500); pg.mouse.wheel(0,700); pg.wait_for_timeout(600)
    pg.screenshot(path=S+'28_format_map_scrolled.png')
    print(pg.evaluate("document.querySelector('.scroll').innerText.slice(0,1800)"))
    print(pg.logs)
    b.close()
