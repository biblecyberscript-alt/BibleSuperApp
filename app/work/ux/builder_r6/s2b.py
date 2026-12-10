from lib import *
with sync_playwright() as p:
    b,c,pg=start(p)
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1200)
    for i in range(6):
        t=pg.locator('[data-act=onb]')
        txt=pg.evaluate("()=>{const e=document.querySelector('[data-act=onb]');let n=e;while(n&&n.parentElement&&n.parentElement!==document.body&&!/onb/i.test(n.className))n=n.parentElement;return (n.closest('[class*=onb]')||n).innerText}")
        print('--- onb',i,repr(txt[:300]))
        n=pg.locator('[data-act=onb][data-id=next]')
        if not n.count(): break
        n.first.tap(); pg.wait_for_timeout(500)
