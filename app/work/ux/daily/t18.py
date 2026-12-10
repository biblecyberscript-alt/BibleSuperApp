from h import *
import difflib
def snapshot(pg,tag):
    out={}
    tap(pg,'[data-act=tab][data-id=profile]','Профиль'); t=pg.inner_text('body'); out['profile']=t[t.find('Находки'):][:200]
    tap(pg,'[data-act=tab][data-id=home]','Главная'); out['home']=pg.inner_text('body')[:400]
    tap(pg,'[data-act=fmtlib][data-id="bsa.research"]','Путеводитель'); tap(pg,'[data-act=page][data-id=research]','Мой план')
    out['plan']=pg.inner_text('body'); snap(pg,tag); return out
with sync_playwright() as p:
    b,c,pg=setup(p)
    a=snapshot(pg,'w0'); print(a['plan'][:1500].replace('\n',' | ')); print(a['profile'].replace('\n',' | '))
    tap(pg,'[data-act=tab][data-id=home]','Главная')
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.querySelector('[data-act=g][data-id=\"q:13-8\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=g][data-id="q:13-8"]','?')
    pg.locator('[data-act=g][data-id="q:13-8"]', has_text='Позволил').click(); N[0]+=1; pg.wait_for_timeout(1200)
    tapxy(pg,390,250,'закрыть'); pg.evaluate("document.getElementById('rscroll').scrollBy(0,-30)")
    z=snapshot(pg,'w1')
    for k in a:
        d=[l for l in difflib.unified_diff(a[k].split('\n'),z[k].split('\n'),lineterm='',n=0) if not l.startswith(('---','+++','@@'))]
        print(k,'DIFF:',d)
    b.close()
