# Снимки панорамы «Пути»: py -3.11 work/shots_pano.py [ширина]   (сервер из корня приложения на 8771)
import sys, pathlib
from playwright.sync_api import sync_playwright
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
BASE = 'http://localhost:8771/formats/research/journey/panorama/index.html?'
SHOTS = {
    'hero_4': 'read=1-4', 'start': '', 'gap_10': 'read=1-4,10', 'final': 'read=all',
    'end_4_t0': 'view=end&ch=4&read=1-4&t=0', 'end_4_t3': 'view=end&ch=4&read=1-4&t=3', 'end_4_t6': 'view=end&ch=4&read=1-4&t=6',
    'end_4_last': 'view=end&ch=4&read=1-4&t=99', 'night_18': 'read=1-18', 'cover': 'view=cover&node=harmony:38&read=1-4', 'chrono': 'read=1-4', 'drag': 'read=1-4',
}
out = pathlib.Path(__file__).parent / 'shots_pano'; out.mkdir(exist_ok=True)
errs = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, q in SHOTS.items():
        pg = b.new_page(viewport={'width': W, 'height': 844 if name != 'cover' else 240}, device_scale_factor=2)
        log = []
        pg.on('console', lambda m: log.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: log.append(str(e)))
        pg.goto(BASE + q); pg.wait_for_timeout(1400)
        if name == 'chrono': pg.click('#line'); pg.wait_for_timeout(700)
        if name == 'drag': pg.mouse.move(300, 400); pg.mouse.down(); pg.mouse.move(60, 400, steps=8); pg.mouse.up(); pg.wait_for_timeout(1200)
        pg.screenshot(path=str(out / f'{name}_{W}.png'))
        print(name, 'OK' if not log else 'ERR ' + ' | '.join(log)); errs += bool(log)
        pg.close()
    b.close()
print('errors in', errs, 'of', len(SHOTS))
