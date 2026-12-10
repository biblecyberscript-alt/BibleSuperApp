# Ассеты нового UI (v3): иллюстрации Ин 4, логотип, портреты персонажей, плитки местностей.
# Запуск: py -3.11 work/prep_assets_v3.py
import os, shutil
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_UI = r'C:\Users\Samuil843\Documents\Obsidian\BSAproject\.bsa-ui'
AV = r'C:\Users\Samuil843\Desktop\Проттотип BCS\Персонажи карточек BSA\Обрезанные аватары'
IMG = r'C:\Users\SAMUIL~1\AppData\Local\Temp\claude\54766a2df078ccb2\8ad704f1-8249-4c78-808a-8c820144c2f9\images'
OUT = os.path.join(ROOT, 'assets')
for d in ('ill', 'people', 'places', 'brand'):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)

for s in ('cyber', 'anime', 'dino', 'cube'):
    shutil.copy(os.path.join(SRC_UI, f'well-{s}.webp'), os.path.join(OUT, 'ill', f'jhn4-{s}.webp'))
shutil.copy(os.path.join(SRC_UI, 'logo.webp'), os.path.join(OUT, 'brand', 'logo.webp'))
shutil.copy(os.path.join(SRC_UI, 'logo-mark.webp'), os.path.join(OUT, 'brand', 'logo-mark.webp'))
for k in ('judea', 'galilee'):
    shutil.copy(os.path.join(SRC_UI, f'loc-{k}-0.webp'), os.path.join(OUT, 'places', f'{k}.webp'))
shutil.copy(os.path.join(SRC_UI, 'loc-samaria.webp'), os.path.join(OUT, 'places', 'samaria.webp'))

def save_pair(im, key):
    im = im.convert('RGBA')
    x0, y0, x1, y1 = im.getbbox()
    bust = im.crop((x0, y0, x1, y1))
    bust.save(os.path.join(OUT, 'people', f'{key}.webp'), quality=90)
    s = min(x1 - x0, y1 - y0); cx = (x0 + x1) // 2; top = max(0, y0 - int(s * 0.08))
    av = im.crop((cx - s // 2, top, cx + s // 2, top + s)).resize((240, 240), Image.LANCZOS)
    av.save(os.path.join(OUT, 'people', f'{key}-av.webp'), quality=88)

save_pair(Image.open(os.path.join(IMG, '5.webp')), 'jesus-christ')
save_pair(Image.open(os.path.join(IMG, '4.webp')), 'samaritan-woman')
for fn, key in [('Мария аватар.png', 'mary-mother-jesus'), ('Петр аватар.png', 'peter'),
                ('Иуда Искариот аватар.png', 'judas-iscariot'), ('Андрей Апостол аватар.png', 'andrew'),
                ('Филипп аватар.png', 'philip-apostle'), ('Иоанн Креститель аватар.png', 'john-baptist'),
                ('Моисей аватар.png', 'moses')]:
    save_pair(Image.open(os.path.join(AV, fn)), key)
print(sorted(os.listdir(os.path.join(OUT, 'people'))))
