from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    # jump to end fast
    pg.evaluate("(()=>{const s=document.getElementById('rscroll');s.scrollTop=s.scrollHeight})()"); pg.wait_for_timeout(800)
    print('A', pg.evaluate("document.querySelector('.gmo')?.innerText"))
    pg.screenshot(path=S+'p1_b.png')
    print(pg.evaluate("JSON.stringify(BSA.state.readChapters)"))
    pg.evaluate("(()=>{const s=document.getElementById('rscroll');s.scrollTop=300})()"); pg.wait_for_timeout(500)
    pg.evaluate("(()=>{const s=document.getElementById('rscroll');s.scrollTop=1300})()"); pg.wait_for_timeout(500)
    print('B', pg.evaluate("document.querySelector('.gmo')?.innerText"))
    b.close()
