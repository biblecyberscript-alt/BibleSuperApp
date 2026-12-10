import sys, os
from PIL import Image, ImageFilter
# key.py <key>... — убирает сплошной лаймовый фон (цвет берётся из углов), сохраняет PNG с альфой и webp 600 px для холста.
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = r'C:\Users\Samuil843\Desktop\Проттотип BCS\Персонажи карточек BSA\Игровые карточки\new'
os.makedirs(OUT, exist_ok=True)
for k in sys.argv[1:]:
    im = Image.open(os.path.join(HERE, k + '.png')).convert('RGB')
    w, h = im.size
    cs = [im.getpixel(p) for p in [(4, 4), (w - 5, 4), (4, h // 2), (w - 5, h // 2)]]
    bg = tuple(sum(c[i] for c in cs) // len(cs) for i in range(3))
    px = im.load()
    a = Image.new('L', im.size, 255); ap = a.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            d = ((r - bg[0]) ** 2 + (g - bg[1]) ** 2 + (b - bg[2]) ** 2) ** .5
            ap[x, y] = 0 if d < 60 else (255 if d > 110 else int((d - 60) * 255 / 50))
    a = a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6))
    rgba = im.convert('RGBA'); rgba.putalpha(a)
    rgba.save(os.path.join(OUT, k + '.png'))
    t = rgba.copy(); t.thumbnail((600, 600)); t.save(os.path.join(HERE, k + '.webp'), quality=88); t.save(os.path.join(OUT, k + '.webp'), quality=88)
    print('ok', k, bg)
