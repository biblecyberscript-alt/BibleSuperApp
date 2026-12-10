# Заглушки иллюстраций: Аниме и Minecraft (→ Кубический мир) по главам, Шторм для Ин 6. Ин 4 не трогаем.
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'assets', 'ill')
SRC = r'C:\Users\Samuil843\Documents\ChatGPT\Прототип BSA\outputs\Иоанн — Аниме и Minecraft'
STORM = r'C:\Users\Samuil843\Desktop\Проттотип BCS\Иллюстрации\Обновленные стили'

def save(src, name):
    Image.open(src).convert('RGB').resize((720, 1600), Image.LANCZOS).save(os.path.join(OUT, name), 'WEBP', quality=80, method=6)

for n in range(1, 22):
    if n in (4, 6): continue
    save(os.path.join(SRC, '01-Аниме', '%02d.png' % n), 'jhn%d-anime.webp' % n)
    save(os.path.join(SRC, '02-Minecraft', '%02d.png' % n), 'jhn%d-cube.webp' % n)
save(os.path.join(STORM, 'Шторм - Кибердревность.png'), 'jhn6-cyber.webp')
save(os.path.join(STORM, 'Шторм - Кубический мир.png'), 'jhn6-cube.webp')
print('ok')
