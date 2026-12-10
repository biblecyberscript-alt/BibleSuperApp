from lib import *
with sync_playwright() as p:
    b,c,pg=fresh(p)
    pg.locator('[data-act=tab][data-id=profile]').tap(); pg.wait_for_timeout(600)
    t='О приложении'
    pg.get_by_text(t,exact=True).first.scroll_into_view_if_needed(); pg.get_by_text(t,exact=True).first.tap(); pg.wait_for_timeout(700)
    print('==',t, pg.evaluate("()=>[...document.querySelectorAll('.sheet,[role=dialog]')].map(e=>e.innerText).join('##')").replace('\n',' | ')[:1800]); snap(pg,'21_about')
    if pg.locator('[data-act=sclose]').count(): pg.locator('[data-act=sclose]').last.tap()
    pg.wait_for_timeout(500)
    pg.get_by_text('Мария').first.scroll_into_view_if_needed(); pg.get_by_text('Мария').first.tap(); pg.wait_for_timeout(700)
    print('== author Maria:', text(pg,1500).replace('\n',' | ')[:700]); snap(pg,'21_author'); show(pg,8)
    # author chip on format detail
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1000)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(500); ws(pg,'shop')
    pg.locator('[data-act=fmtopen][data-id="bsa.map"]').tap(); pg.wait_for_timeout(600)
    pg.get_by_text('Команда BSA').first.tap(); pg.wait_for_timeout(600); print('after author chip tap:', text(pg,300).replace('\n',' | '))
    pg.get_by_text('Все ›').first.tap(); pg.wait_for_timeout(600); print('after Все ›:', tt(pg)[:150], text(pg,100).replace('\n',' | '))
    pg.get_by_text('Пример').first.tap(); pg.wait_for_timeout(500); print('after Пример:', tt(pg)[:200])
