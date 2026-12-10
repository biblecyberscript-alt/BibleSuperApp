from h import *
with sync_playwright() as p:
    b,c,pg=setup(p)
    tap(pg,'[data-act=tab][data-id=home]','Главная')
    tap(pg,'[data-act=fmtlib][data-id="bsa.research"]','Путеводитель'); tap(pg,'[data-act=page][data-id=research]','Мой план')
    snap(pg,'w0'); print(els(pg))
    b.close()
