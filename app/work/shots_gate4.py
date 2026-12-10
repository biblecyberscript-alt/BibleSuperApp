# Раскадровка входа в ворота Каны (v4): py -3.11 work/shots_gate4.py [ширина]
import sys, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
out = pathlib.Path(__file__).parent / 'shots_pano4'; out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11']); pg = b.new_page(viewport={'width': W, 'height': 844}, device_scale_factor=2)
    pg.goto('http://localhost:8771/formats/research/journey/panorama4/index.html?read=1-2'); pg.wait_for_function('window.BSAPano && BSAPano.nodes().length > 0'); pg.wait_for_timeout(900)
    loc = [l for l in pg.evaluate('PanoScene.locations()') if l['id'] == 'cana'][0]; w = loc['x1'] - loc['x0']; gi = (loc['x0'] + loc['x1']) / 2 - 0.4 * w / 0.92
    fr = []
    for k, d in enumerate([-420, -200, -60, 40, 120, 220, 420]):
        pg.evaluate(f'BSAPano.setCam(PanoScene.nodeOf({gi + d}))'); pg.wait_for_timeout(150); f = out / f'gate_{k}.png'; pg.screenshot(path=str(f), clip={'x': 0, 'y': 150, 'width': W, 'height': 420}); fr.append(f)
    b.close()
ims = [Image.open(f).convert('RGB').resize((W, 420)) for f in fr]; S = Image.new('RGB', (len(ims) * (W + 6), 420), (25, 37, 42))
for i, im in enumerate(ims): S.paste(im, (i * (W + 6), 0))
S.save(out / 'gate_strip.png'); print('ok', gi)
