# Меряет портреты по альфе: рамка фигуры и круг лица (доли картинки) → data/portrait-frames-v1.js
# Запуск: py -3.11 work/measure_portraits.py [--sheet]
import json, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw
ROOT = pathlib.Path(__file__).resolve().parent.parent
D = ROOT / 'assets' / 'chars'
out = {}
# Портреты из нескольких фигур (найдены по ширине силуэта на уровне голов ≥ 0,40 ширины картинки)
GROUPS = {'angels-tomb', 'blind-parents', 'greeks', 'jesus-brothers', 'others-crucified', 'unnamed-disciples'}
for f in sorted(D.glob('*.webp')):
    im = Image.open(f).convert('RGBA'); W, H = im.size
    a = np.array(im)[:, :, 3] > 60
    ys, xs = np.where(a)
    if not len(ys): continue
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    fh = y1 - y0
    # голова: верхние 38% фигуры; центр по x — середина строк (медиана), устойчиво к плечам и накидкам
    rows = range(y0, int(y0 + 0.38 * fh))
    mids = [ (np.where(a[y])[0].min() + np.where(a[y])[0].max()) / 2 for y in rows if a[y].any() ]
    cx = float(np.median(mids)); cy = y0 + 0.30 * fh; d = 0.66 * fh
    if f.stem in GROUPS:  # группа: общий кадр — круг по ширине фигур, верх чуть над головами
        d = 0.95 * (x1 - x0); cx = (x0 + x1) / 2; cy = y0 - 0.04 * d + d / 2
    out[f.stem] = [round(x, 4) for x in (x0 / W, y0 / H, x1 / W, y1 / H, cx / W, cy / H, d / H, W / H)]
js = '/* Рамки портретов (доли картинки): x0,y0,x1,y1 фигуры; cx,cy,d — круг лица; asp — ширина/высота. Генерирует work/measure_portraits.py */\nwindow.BSA_FRAMES = ' + json.dumps(out, separators=(',', ':')) + ';\n'
(ROOT / 'data' / 'portrait-frames-v1.js').write_text(js, encoding='utf-8')
print(len(out))
if '--sheet' in sys.argv:
    keys = sys.argv[sys.argv.index('--sheet') + 1:] or list(out)[:40]
    S = 96; sh = Image.new('RGB', (10 * (S + 6), ((len(keys) + 9) // 10) * (S + 6)), (40, 52, 58))
    for i, k in enumerate(keys):
        im = Image.open(D / (k + '.webp')).convert('RGBA'); W, H = im.size
        x0, y0, x1, y1, cx, cy, d, asp = out[k]
        r = d * H / 2; box = (int(cx * W - r), int(cy * H - r), int(cx * W + r), int(cy * H + r))
        c = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (58, 74, 81, 255)); c.alpha_composite(im.crop(box))
        c = c.resize((S, S)); m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).ellipse((0, 0, S - 1, S - 1), fill=255)
        sh.paste(c.convert('RGB'), ((i % 10) * (S + 6), (i // 10) * (S + 6)), m)
    sh.save(ROOT / 'work' / 'shots_v3' / 'avatars.png')
