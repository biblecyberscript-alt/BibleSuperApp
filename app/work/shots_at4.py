# Кадры v4 в заданных точках мира: py -3.11 work/shots_at4.py <ширина> <имя:x> ...  (x — мировая координата или сцена+доля: cana@0.36)
import sys, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
W = int(sys.argv[1]); out = pathlib.Path(__file__).parent / 'shots_pano4'; fr = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11']); pg = b.new_page(viewport={'width': W, 'height': {375: 812}.get(W, 844)}, device_scale_factor=2)
    log = []; pg.on('pageerror', lambda e: log.append(str(e)))
    pg.goto('http://localhost:8771/formats/research/journey/panorama4/index.html?read=1-5'); pg.wait_for_function('window.BSAPano && BSAPano.nodes().length > 0'); pg.wait_for_timeout(900)
    locs = {l['id']: l for l in pg.evaluate('PanoScene.locations()') if l['id'] != 'stop'}
    for a in sys.argv[2:]:
        name, x = a.split(':')
        if '@' in x: sc, u = x.split('@'); L = locs[sc]; x = L['x0'] + float(u) * (L['x1'] - L['x0'])
        pg.evaluate(f'BSAPano.setCam(PanoScene.nodeOf({float(x)}))'); pg.wait_for_timeout(200)
        f = out / f'at_{name}_{W}.png'; pg.screenshot(path=str(f)); fr.append(f)
    b.close()
ims = [Image.open(f).convert('RGB').resize((W, {375: 812}.get(W, 844))) for f in fr]; S = Image.new('RGB', (len(ims) * (W + 6), ims[0].height), (25, 37, 42))
for i, im in enumerate(ims): S.paste(im, (i * (W + 6), 0))
S.save(out / f'at_sheet_{W}.png'); print('ok', log)
