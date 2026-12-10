from h import *
with sync_playwright() as p:
    b,c,pg=start(p)
    show(pg,500); snap(pg,'a0')
    pg.click('text=Пропустить'); pg.wait_for_timeout(800)
    show(pg,500); snap(pg,'a1')
    try: pg.click('[data-act=coach][data-id=skip]'); pg.wait_for_timeout(500)
    except Exception as e: print('nocoach')
    show(pg,700); snap(pg,'a2')
    c.storage_state(path='st0.json')
    # attempt 1: search
    pg.click('[data-act=search]'); pg.wait_for_timeout(500)
    for q in ['материал к встрече','встреча','Ин 6','группа']:
        pg.fill('#sq',q); pg.wait_for_timeout(600); print('Q',q,'=>',pg.inner_text('body')[:300].replace('\n',' | ')); snap(pg,'q_'+q[:4])
