from h import *
def reach(pg):
    for _ in range(12):
        y=pg.evaluate("()=>document.querySelector('[aria-label^=\"Вопрос к стиху 9\"]').getBoundingClientRect().top")
        if 150<y<600: return
        pg.mouse.move(200,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(500)
