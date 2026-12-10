# Снимки схемы v5: py -3.11 work/shots_blockout.py <ширина> x1 x2 ...  (x — метры пути)
import sys, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
W = int(sys.argv[1]); H = {375: 812}.get(W, 844); out = pathlib.Path(__file__).parent / 'shots_blockout'; out.mkdir(exist_ok=True); fr = []; log = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11']); pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
    pg.on('pageerror', lambda e: log.append(str(e))); pg.on('console', lambda m: log.append(m.text) if m.type == 'error' else None)
    pg.goto('http://localhost:8771/formats/research/journey/panorama4/blockout.html'); pg.wait_for_function('window.P5Page && P5World.artReady()'); pg.wait_for_timeout(400)
    for x in sys.argv[2:]:
        pg.evaluate(f'P5Page.set({x})'); pg.wait_for_timeout(120); f = out / f'b{W}_{x}.png'; pg.screenshot(path=str(f)); fr.append(f)
    b.close()
ims = [Image.open(f).convert('RGB').resize((W, H)) for f in fr]; cols = min(6, len(ims)); rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * (W + 6), rows * (H + 6)), (25, 37, 42))
for i, im in enumerate(ims): S.paste(im, ((i % cols) * (W + 6), (i // cols) * (H + 6)))
S.save(out / f'sheet_{W}.png'); print('errors:', log)
