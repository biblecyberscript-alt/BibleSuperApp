from h import *
import time
with sync_playwright() as p:
    b,c,pg=setup(p)
    t=time.time(); tap(pg,'[data-act=continue]','Продолжить'); 
    print(pg.evaluate("(()=>{const e=[...document.querySelectorAll('*')].find(x=>x.children.length==0&&/Что Иисус делает/.test(x.textContent));if(!e)return 'none';let a=e;const r=[];for(let i=0;i<4&&a;i++){r.push(a.tagName+'.'+a.className+'|'+(a.dataset&&a.dataset.act));a=a.parentElement}return r.join(' > ')})()"))
    # does the bubble show on every visit? scroll a bit
    pg.evaluate("document.getElementById('rscroll').scrollBy(0,300)"); pg.wait_for_timeout(600); snap(pg,'bb1')
    pg.evaluate("document.getElementById('rscroll').scrollTo(0,0)"); pg.wait_for_timeout(600)
    # tap on bubble
    tapxy(pg,195,640,'тап по пузырю с вопросом')
    snap(pg,'bb2'); print(pg.inner_text('body')[-400:].replace('\n',' | '))
    b.close()
