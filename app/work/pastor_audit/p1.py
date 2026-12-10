from common import *
with sync_playwright() as p:
    b,pg=start(p)
    pg.evaluate("BSA_UI.goRead(1)"); pg.wait_for_timeout(1000)
    pg.mouse.move(200,500)
    for i in range(400):
        if pg.evaluate("!!document.querySelector('.gmo')"): break
        pg.mouse.wheel(0,200); pg.wait_for_timeout(60)
    print(i, pg.evaluate("document.querySelector('.gmo')?.innerText"))
    pg.screenshot(path=S+'p1_a.png')
    print(pg.evaluate("(()=>{const s=document.getElementById('rscroll');const vs=[...s.querySelectorAll('.v')];const t=s.getBoundingClientRect().top;return vs.filter(v=>v.getBoundingClientRect().top>t-5&&v.getBoundingClientRect().top<t+600).map(v=>v.dataset.vid).slice(0,4)})()"))
    print(pg.evaluate("BSA.formats?JSON.stringify(Object.keys(BSA)):''")[:300])
    b.close()
