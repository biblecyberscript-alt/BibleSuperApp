from h import *
exec(open('s6.py').read().split('with sync')[0].split('from h import *')[1])
with sync_playwright() as p:
    b,c,pg=start(p,'st.json')
    pg.click('[data-act=search]'); pg.fill('#sq','Ин 4:9'); pg.wait_for_timeout(500)
    pg.click('[data-act=goverse] >> nth=0'); pg.wait_for_timeout(1500)
    pg.click('[data-act=g][data-id="q:4-9"]'); pg.wait_for_timeout(800)
    pg.click('[data-act=g][data-id="q:4-9"]:has-text("Есть такие")'); pg.wait_for_timeout(1000); snap(pg,'j0'); print('ANS',pg.inner_text('body')[-500:].replace('\n',' | '))
    print([a for a in els(pg) if a.startswith(('g|','sclose','ask','page'))])
    try: pg.click('[data-act=sclose] >> nth=0',timeout=1500)
    except Exception as e: pass
    pg.wait_for_timeout(500)
    # plan tab -> my answers
    pg.click('[data-act=chtab][data-id=plan]'); pg.wait_for_timeout(700); print('PLAN','ответ' in pg.inner_text('body').lower(), [l for l in pg.inner_text('body').split('\n') if 'твет' in l])
    # Chronology toast
    pg.click('[data-act=toast]:has-text("Хронология")'); pg.wait_for_timeout(500); snap(pg,'j1'); print('CHRON',pg.inner_text('body')[-300:].replace('\n',' | '))
    pg.click('[data-act=chtab][data-id=text]'); pg.wait_for_timeout(600)
    # verse long press / tap
    pg.click('.v[data-vid="JHN.4.14"]'); pg.wait_for_timeout(800); snap(pg,'j2'); print('TAP',pg.inner_text('body')[-300:].replace('\n',' | ')); print([a for a in els(pg) if not a.startswith(('toast','chtab','tab|','ent','route'))])
    box=pg.locator('.v[data-vid="JHN.4.14"]').bounding_box(); print(box)
    pg.mouse.move(box['x']+100,box['y']+10); pg.mouse.down(); pg.wait_for_timeout(1200); pg.mouse.up(); pg.wait_for_timeout(800); snap(pg,'j3'); print('LONG',pg.inner_text('body')[-400:].replace('\n',' | ')); print([a for a in els(pg) if not a.startswith(('toast','chtab','tab|','ent','route'))])
