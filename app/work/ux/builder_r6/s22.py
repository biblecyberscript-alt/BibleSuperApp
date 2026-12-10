from lib import *
with sync_playwright() as p:
    b,c,pg=fresh(p)
    # kv NOT installed: meeting material
    pg.evaluate("BSA_UI.goRead(3)"); pg.wait_for_timeout(800)
    pg.locator('[data-act=layers]').first.tap(); pg.wait_for_timeout(600)
    pg.get_by_text('Материал к встрече').first.tap(); pg.wait_for_timeout(800); snap(pg,'22_meeting_nokv')
    print('MEETING (kv not installed):', pg.evaluate("()=>[...document.querySelectorAll('.sheet,[role=dialog],.page')].map(e=>e.innerText).join('##')").replace('\n',' | ')[:1300])
    pg.keyboard.press('Escape')
    # search
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1000)
    pg.locator('[data-act=search]').first.tap(); pg.wait_for_timeout(500)
    inp=pg.locator('input').first; inp.fill('ключевые стихи'); pg.wait_for_timeout(800)
    print('SEARCH:', text(pg,500).replace('\n',' | ')[:400]); snap(pg,'22_search')
