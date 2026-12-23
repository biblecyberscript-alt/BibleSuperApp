# Листы маленьких обложек глав (3:4) для мозаики финала, библиотеки и списка стилей:
# assets/ill/thumbs-<стиль>.webp — кадры 240×320, по 7 в ряд (глава n — кадр n-1).
# У «Динотопии» картинка только у Ин 4 — листа нет, приложение берёт саму картинку.
# Один файл на стиль вместо 85 отдельных: у артефакта лимит 512 файлов.
# Кадр берётся вокруг «безопасной зоны» из formats/illustrations/index.js, чтобы лица не резались.
# Запуск из папки app/:  python work/make_ill_thumbs.py
import json, pathlib, re
from PIL import Image

APP = pathlib.Path(__file__).resolve().parent.parent
W, H, COLS = 240, 320, 7
src = (APP / 'formats/illustrations/index.js').read_text(encoding='utf-8')
# рамки сюжета по стилям: «все фигуры x0 y0 x1 y1  лица tx0 ty0 tx1 ty1», главы через «|»
BOXES = {k: v.split('|') for k, v in re.findall(r"(anime|cube|lowpoly|cyber|dino): '([^']+)'", src)}

def frame(path, n, style):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    ch = round(w * H / W)
    b = [float(v) / 100 * h for v in BOXES[style][n - 1].split()]
    y0, y1, t0, t1 = b[1], b[3], b[5], b[7]
    # все фигуры по центру кадра, но лица — выше нижней пятой части (там номер главы) и не под самым краем
    top = (y0 + y1) / 2 - ch * 0.46
    top = max(min(top, t0 - ch * 0.09), t1 - ch * 0.76)
    top = max(0, min(h - ch, round(top)))
    return im.crop((0, top, w, top + ch)).resize((W, H), Image.LANCZOS)

styles = {}
for f in sorted((APP / 'assets/ill').glob('jhn*.webp')):
    m = re.match(r'jhn(\d+)-([a-z]+)\.webp', f.name)
    styles.setdefault(m.group(2), {})[int(m.group(1))] = f
for style, files in styles.items():
    if len(files) == 1:
        continue
    sheet = Image.new('RGB', (W * COLS, H * 3), (13, 23, 27))
    for n, f in files.items():
        i = n - 1
        sheet.paste(frame(f, n, style), ((i % COLS) * W, (i // COLS) * H))
    out = APP / 'assets/ill' / f'thumbs-{style}.webp'
    sheet.save(out, 'WEBP', quality=78, method=6)
    print(out.name, len(files), 'кадров,', out.stat().st_size // 1024, 'КБ')
