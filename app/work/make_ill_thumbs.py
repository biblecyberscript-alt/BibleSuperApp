# Маленькие обложки глав (3:4) для мозаики финала, библиотеки и списка стилей: assets/ill/thumb/<имя>.webp
# Кадр берётся вокруг «безопасной зоны» из formats/illustrations/index.js, чтобы лица не резались.
# Запуск из папки app/:  python work/make_ill_thumbs.py
import json, pathlib, re
from PIL import Image

APP = pathlib.Path(__file__).resolve().parent.parent
src = (APP / 'formats/illustrations/index.js').read_text(encoding='utf-8')
SAFE = json.loads('[' + re.search(r'const SAFE = \[(.*?)\];', src, re.S).group(1).replace('.', '0.') + ']')
out = APP / 'assets/ill/thumb'
out.mkdir(exist_ok=True)
for f in sorted((APP / 'assets/ill').glob('jhn*.webp')):
    n = int(re.match(r'jhn(\d+)-', f.name).group(1))
    im = Image.open(f).convert('RGB')
    w, h = im.size
    ch = round(w * 4 / 3)
    top = max(0, min(h - ch, round(SAFE[n - 1][0] * h - ch * 0.16)))
    im.crop((0, top, w, top + ch)).resize((240, 320), Image.LANCZOS).save(out / f.name, 'WEBP', quality=80, method=6)
print(len(list(out.glob('*.webp'))), 'файлов')
