from h import *
import difflib
def planpage(pg,tag,first=False):
    if pg.locator('[data-act=tab][data-id=home]').count() and pg.locator('[data-act=tab][data-id=home]').first.is_visible(): tap(pg,'[data-act=tab][data-id=home]','Главная')
    tap(pg,'[data-act=fmtlib][data-id="bsa.research"]','Путеводитель'); tap(pg,'[data-act=page][data-id=research]','Мой план')
    if first:
        tap(pg,'[data-act=g][data-id=who]','интерес'); tap(pg,'text=Начнём','Начнём')
    pg.wait_for_timeout(600); snap(pg,tag); return pg.inner_text('body')
with sync_playwright() as p:
    b,c,pg=setup(p)
    t0=planpage(pg,'x0',True)
    tap(pg,'[data-act=back]','назад'); tap(pg,'[data-act=back]','назад'); 
    tap(pg,'[data-act=tab][data-id=home]','Главная')
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.querySelector('[data-act=g][data-id=\"q:13-8\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=g][data-id="q:13-8"]','?')
    pg.locator('[data-act=g][data-id="q:13-8"]', has_text='Позволил').click(); N[0]+=1; pg.wait_for_timeout(1200)
    tapxy(pg,390,250,'закрыть'); pg.evaluate("document.getElementById('rscroll').scrollBy(0,-30)")
    t1=planpage(pg,'x1')
    print('DIFF:'); print('\n'.join(l for l in difflib.unified_diff(t0.split('\n'),t1.split('\n'),lineterm='',n=0) if not l.startswith(('---','+++'))))
    print(t1[-300:].replace('\n',' | '))
    b.close()
