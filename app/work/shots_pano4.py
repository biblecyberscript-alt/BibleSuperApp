# Снимки панорамы v4 (Ин 1–5): py -3.11 work/shots_pano4.py [ширина] [набор]   (сервер из корня приложения на 8771)
# Наборы: walk — проход по сценам с шагом; ui — экраны интерфейса (упор, «Кино», обложка, компактный блок). Ошибки консоли — в конце.
import sys, pathlib, json
from playwright.sync_api import sync_playwright
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
SET = sys.argv[2] if len(sys.argv) > 2 else 'walk'
H = {390: 844, 375: 812}.get(W, 844)
BASE = 'http://localhost:8771/formats/research/journey/panorama4/index.html?'
out = pathlib.Path(__file__).parent / 'shots_pano4'; out.mkdir(exist_ok=True)
errs = []
def page(b, q, w=W, h=H):
    pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); log = []
    pg.on('console', lambda m: log.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: log.append(str(e)))
    pg.goto(BASE + q); pg.wait_for_function('window.BSAPano && BSAPano.nodes().length > 0', timeout=15000); pg.wait_for_timeout(900)
    return pg, log
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu'])
    if SET == 'walk':
        pg, log = page(b, 'read=1-5')
        locs = pg.evaluate('PanoScene.locations()'); print(json.dumps(locs, ensure_ascii=False))
        step = float(sys.argv[3]) if len(sys.argv) > 3 else 260
        x, k = locs[0]['x0'] - 700, 0
        end = locs[-1]['x1'] + 700
        while x <= end:
            pg.evaluate(f'BSAPano.setCam(PanoScene.nodeOf({x}))'); pg.wait_for_timeout(120)
            pg.screenshot(path=str(out / f'w{W}_{k:03d}.png')); k += 1; x += step
        errs += log; pg.close()
    else:
        for name, q, act in [('edge_right', 'read=1-5', 'BSAPano.setCam(BSAPano.nodes().length - 1)'), ('edge_left', 'read=1-5', 'BSAPano.setCam(0)'),
                             ('beyond', 'read=1-8', ''), ('end_ch2', 'view=end&ch=2&read=1-2&t=99', ''), ('end_ch7', 'view=end&ch=7&read=1-7', ''),
                             ('cover', 'view=cover&node=event:jhn-2-cana&read=1-2', ''), ('cover_out', 'view=cover&node=event:jhn-6-feeding&read=1-6', ''),
                             ('start', '', ''), ('chrono', 'read=1-3', 'document.querySelector("#line").click()')]:
            pg, log = page(b, q, h=240 if name.startswith('cover') else H)
            if act: pg.evaluate(act); pg.wait_for_timeout(700)
            pg.screenshot(path=str(out / f'{name}_{W}.png')); print(name, 'OK' if not log else 'ERR ' + ' | '.join(log)); errs += log; pg.close()
        pg, log = page(b, 'view=end&ch=2&read=1-2', h=340); pg.wait_for_timeout(2500); pg.screenshot(path=str(out / f'compact_{W}.png')); errs += log; pg.close()
    b.close()
print('ERRORS:', len(errs), errs[:5])
