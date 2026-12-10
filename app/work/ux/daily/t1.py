from h import *
with sync_playwright() as p:
    b,c,pg=setup(p); snap(pg,'h1'); show(pg); b.close()
