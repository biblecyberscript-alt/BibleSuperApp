from lib import *
def plank(pg): return pg.evaluate(r"""()=>{const e=[...document.querySelectorAll('[data-act=open]')].find(x=>/Дальше/.test(x.innerText));return e?e.parentElement.innerText.replace(/\n+/g,' / '):null}""")
with sync_playwright() as p:
    b,c,pg=setup_n(p,3,{'ch':4,'v':1})
    tap(pg,'[data-act=continue]','Продолжить')
    for i in range(14):
        pg.mouse.move(200,500); pg.mouse.wheel(0,500); pg.wait_for_timeout(600)
        t=pg.evaluate("[document.getElementById('rscroll').scrollTop,document.getElementById('rscroll').scrollHeight]")
        print(i+1,t,plank(pg))
        if t[0]+844>=t[1]-5: break
    snap(pg,'h2_end'); show(pg)
