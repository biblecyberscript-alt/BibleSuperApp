from h2 import *
with sync_playwright() as p:
    b,c,pg=start(p,'st_clean_skip.json'); watch(pg,log); go4(pg)
    tap(pg,'[data-act=chtab][data-id=ill]',n,'Вкладка Иллюстрации',wait=800); 
    t=time.time(); tap(pg,'[data-act=nextstyle][data-id=cyber]',n,'Стиль Кибердревность',wait=100); 
    for ms in (200,500,1000): pg.wait_for_timeout(ms if ms==200 else (300 if ms==500 else 500)); pg.screenshot(path=f'g_{ms}.png')
    print('scroll',scr(pg)); dump(pg)
    # swipe back to top
    pg.evaluate("()=>{document.getElementById('rscroll').scrollTop=0}"); pg.wait_for_timeout(600); snap(pg,'g_top'); print(pg.inner_text('body')[:200].replace('\n','|'))
    print(log)
