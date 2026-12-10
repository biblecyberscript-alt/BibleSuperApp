from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    pg.mouse.move(200,500)
    last=None
    for i in range(200):
        pg.mouse.wheel(0,150); pg.wait_for_timeout(80)
        st=pg.evaluate(r"JSON.stringify([!!document.querySelector('.gmo'),BSA.state.readChapters, (document.querySelector('.gmo')||{}).innerText?.replace(/\n+/g,'|').slice(0,200)])")
        if st!=last:
            print(i,st); last=st
            if 'true' in st[:8]:
                pg.screenshot(path=S+'p1c_%d.png'%i)
                # close it
                pg.evaluate("(document.querySelector('.gmo button.glink')||document.querySelector('.gmo button')).click()")
                pg.wait_for_timeout(400)
                print('after close', pg.evaluate("document.querySelector('.gmo')?.innerText.slice(0,50)"))
    b.close()
