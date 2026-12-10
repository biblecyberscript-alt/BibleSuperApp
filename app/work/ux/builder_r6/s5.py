from lib import *
def where(pg): return pg.evaluate("()=>JSON.stringify(window.BSA_UI&&BSA_UI.ui&&{tab:BSA_UI.ui.tab,stack:BSA_UI.ui.stack})")
with sync_playwright() as p:
    b,c,pg=fresh(p)
    pg.locator('[data-act=tab][data-id=workshop]').tap(); pg.wait_for_timeout(600)
    ws(pg,'shop')
    for t in ['Хронология','Ключевые стихи','Стили иллюстраций']:
        pg.get_by_text(t,exact=True).first.tap(); pg.wait_for_timeout(600); print(t,'->',where(pg), 'toast:',pg.evaluate("()=>(document.querySelector('.toast,[role=status]')||{}).innerText"))
    # Стать автором
    pg.get_by_text('Стать автором').first.scroll_into_view_if_needed(); snap(pg,'05_author_card')
    pg.get_by_text('Стать автором').first.tap(); pg.wait_for_timeout(800); snap(pg,'05_author'); print(where(pg)); print(text(pg,2500)); show(pg,25)
