from h2 import *
log=[]
with sync_playwright() as p:
    b,c,pg=start(p); watch(pg,log)
    show(pg,700); snap(pg,'a0')
    print(log)
