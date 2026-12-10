from lib import *
with sync_playwright() as p:
    b,c,pg=start(p)
    pg.goto('http://localhost:8769/'); pg.wait_for_timeout(1500)
    snap(pg,'01_first'); print(text(pg)); show(pg)
    c.storage_state(path=str(OUT/'state0.json'))
