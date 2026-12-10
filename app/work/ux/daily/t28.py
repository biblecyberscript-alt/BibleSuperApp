from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    def prof():
        gohome(pg); tap(pg,'[data-act=tab][data-id=profile]','Профиль'); t=pg.inner_text('body'); return t[t.find('Находки'):t.find('Настройки')].replace('\n',' | ')
    print('before:',prof()); gohome(pg)
    tap(pg,'[data-act=continue]','Продолжить')
    pg.evaluate("document.querySelector('[data-act=g][data-id=\"q:13-8\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
    tap(pg,'[data-act=g][data-id="q:13-8"]','?')
    pg.locator('[data-act=g][data-id="q:13-8"]', has_text='Позволил').click(); N[0]+=1; pg.wait_for_timeout(1200)
    tapxy(pg,390,250,'закрыть')
    # reopen
    tap(pg,'[data-act=g][data-id="q:13-8"]','повторно открыть ответ'); snap(pg,'re1'); print(pg.inner_text('body')[-420:].replace('\n',' | ')); print(els(pg)[-6:])
    tapxy(pg,390,250,'закрыть')
    print('after:',prof())
    b.close()
