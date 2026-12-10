# Финальная серия: Аниме и Minecraft (→ Кубический мир), все 21 глава. Кибердревность/Динотопия Ин 4 и шторм Кибердревности Ин 6 не трогаем.
import os
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'ill')
SRC = r'C:\Users\Samuil843\Documents\ChatGPT\Прототип BSA\outputs\Иоанн — Финальная серия'
for n in range(1, 22):
    for d, st in (('01-Аниме', 'anime'), ('02-Minecraft', 'cube')):
        Image.open(os.path.join(SRC, d, '%02d.png' % n)).convert('RGB').resize((720, 1600), Image.LANCZOS) \
            .save(os.path.join(OUT, 'jhn%d-%s.webp' % (n, st)), 'WEBP', quality=80, method=6)
print('ok')
# Лоу-поли: 03-Low poly, тот же код — см. work/ill_import_lowpoly.py
