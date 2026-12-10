from h import *
import difflib
def guide(pg,tag):
    tap(pg,'[data-act=tab][data-id=home]','Главная')
    tap(pg,'[data-act=fmtlib][data-id="bsa.research"]','формат Путеводитель')
    t=pg.inner_text('body'); snap(pg,tag); print(tag, '|', t[:1200].replace('\n',' | ')); print(els(pg)[:25]); return t
with sync_playwright() as p:
    b,c,pg=setup(p)
    t0=guide(pg,'u0')
    tap(pg,'[data-act=back]' if pg.locator('[data-act=back]').count() else '[data-act=tab][data-id=bible]','назад/в чтение')
    tap(pg,'[data-act=tab][data-id=home]','Главная')
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.querySelector('[data-act=g][data-id=\"q:13-8\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=g][data-id="q:13-8"]','?')
    pg.locator('[data-act=g][data-id="q:13-8"]', has_text='Позволил').click(); N[0]+=1; pg.wait_for_timeout(1200)
    tapxy(pg,390,250,'закрыть')
    pg.evaluate("document.getElementById('rscroll').scrollBy(0,-30)")
    t1=guide(pg,'u1')
    print('DIFF:'); print('\n'.join(l for l in difflib.unified_diff(t0.split('\n'),t1.split('\n'),lineterm='',n=0)))
    b.close()
