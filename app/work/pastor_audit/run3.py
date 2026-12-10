from common import *
with sync_playwright() as p:
    b,pg=newpage(p)
    pg.goto(URL); pg.wait_for_timeout(2000)
    for i in range(5):
        pg.screenshot(path=S+f'0{i+1}_onb{i+1}.png'); 
        a=pg.evaluate(AUDIT_JS); print('onb',i+1,summarize(a))
        if i<4: pg.click('.onb button[data-id=next]'); pg.wait_for_timeout(500)
    b.close()
