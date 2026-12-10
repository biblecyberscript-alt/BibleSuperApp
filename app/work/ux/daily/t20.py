from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=tab][data-id=home]','Главная')
    tap(pg,'[data-act=fmtlib][data-id="bsa.research"]','Путеводитель'); tap(pg,'[data-act=page][data-id=research]','Мой план')
    tap(pg,'[data-act=g][data-id=who]','интерес: Кто Христос')
    tap(pg,'text=Начнём','Начнём')
    snap(pg,'w2'); print(pg.inner_text('body')[:900].replace('\n',' | ')); print(els(pg))
    b.close()
