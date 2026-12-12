# Маскот Путеводителя: PNG от Codex (design/guide-mascot/<версия>/) -> лёгкие webp в assets/guide/.
# Запуск: python work/guide_mascot.py [v3]
# w*-позы (по пояс) обрезаются по силуэту, нижний срез остаётся ровным; f*-позы (в рост) - по силуэту;
# icon-head - квадрат по лицу и плечам для круглой иконки.
import os, sys
from PIL import Image
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ver = sys.argv[1] if len(sys.argv) > 1 else 'v3'
SRC = os.path.join(APP, '..', 'design', 'guide-mascot', ver)
OUT = os.path.join(APP, 'assets', 'guide')
os.makedirs(OUT, exist_ok=True)
def trim(im):
    bb = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    return im.crop(bb)
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.png') or f.startswith('00-'): continue
    n = f[:-4]; im = Image.open(os.path.join(SRC, f)).convert('RGBA')
    if n.startswith('icon'):
        im = trim(im); w, h = im.size; s = min(w, h); x = (w - s) // 2
        im = im.crop((x, 0, x + s, s)).resize((160, 160), Image.LANCZOS)
    else:
        im = trim(im); H = 360 if n.startswith('w') else 300
        im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
    p = os.path.join(OUT, n + '.webp'); im.save(p, 'WEBP', quality=84, method=6)
    print(n, im.size, os.path.getsize(p))
